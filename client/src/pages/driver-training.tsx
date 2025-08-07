import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth-context';
import { Play, CheckCircle, XCircle, Clock, Award, Book } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TrainingModule {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  quizQuestions: string;
  isRequired: boolean;
  createdAt: string;
}

interface TrainingProgress {
  id: number;
  driverId: number;
  moduleId: number;
  status: string;
  videoWatched: boolean;
  quizScore: number | null;
  quizAttempts: number;
  completedAt: string | null;
  createdAt: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

export function DriverTraining() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeModule, setActiveModule] = useState<TrainingModule | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [videoWatched, setVideoWatched] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Fetch training modules
  const { data: modules = [], isLoading: modulesLoading } = useQuery({
    queryKey: ['/api/training/modules'],
    enabled: !!user
  });

  // Fetch driver progress
  const { data: progress = [], isLoading: progressLoading } = useQuery({
    queryKey: ['/api/training/progress', user?.id],
    enabled: !!user?.id && user?.userType === 'driver'
  });

  // Start training mutation
  const startTrainingMutation = useMutation({
    mutationFn: async ({ driverId, moduleId }: { driverId: number; moduleId: number }) => {
      const response = await fetch('/api/training/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId: user?.id || driverId, moduleId })
      });
      if (!response.ok) throw new Error('Failed to start training');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/training/progress'] });
      toast({
        title: "Training Started",
        description: "You can now begin the training module",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start training module",
        variant: "destructive",
      });
    }
  });

  // Complete training mutation
  const completeTrainingMutation = useMutation({
    mutationFn: async ({ progressId, quizScore, videoWatched }: { 
      progressId: number; 
      quizScore: number; 
      videoWatched: boolean 
    }) => {
      const response = await fetch('/api/training/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progressId, quizScore, videoWatched })
      });
      if (!response.ok) throw new Error('Failed to complete training');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/training/progress'] });
      if (data.status === 'completed') {
        toast({
          title: "Training Completed! 🎉",
          description: "Congratulations! You passed the training module.",
        });
      } else {
        toast({
          title: "Training Failed",
          description: "You need at least 80% to pass. Please try again.",
          variant: "destructive",
        });
      }
      setActiveModule(null);
      setShowQuiz(false);
      setCurrentQuestion(0);
      setSelectedAnswers([]);
      setVideoWatched(false);
      setVideoError(false);
    }
  });

  const getProgressForModule = (moduleId: number): TrainingProgress | undefined => {
    return progress.find((p: TrainingProgress) => p.moduleId === moduleId);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />In Progress</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
  };

  const handleStartModule = (module: TrainingModule) => {
    const moduleProgress = getProgressForModule(module.id);
    
    if (!moduleProgress) {
      // Start new training
      startTrainingMutation.mutate({
        driverId: user?.id!,
        moduleId: module.id
      });
    }
    
    setActiveModule(module);
    setShowQuiz(false);
    setVideoWatched(false);
    setVideoError(false);
  };

  const handleVideoComplete = () => {
    setVideoWatched(true);
    toast({
      title: "Video Complete",
      description: "Now proceed to the quiz to complete this module",
    });
  };

  const handleStartQuiz = () => {
    if (!videoWatched) {
      toast({
        title: "Watch the Video First",
        description: "You must watch the complete training video before taking the quiz",
        variant: "destructive",
      });
      return;
    }
    setShowQuiz(true);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < getQuizQuestions().length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitQuiz = () => {
    const questions = getQuizQuestions();
    const correctAnswers = selectedAnswers.filter((answer, index) => 
      answer === questions[index].correct
    ).length;
    
    const score = Math.round((correctAnswers / questions.length) * 100);
    const moduleProgress = getProgressForModule(activeModule!.id);
    
    if (moduleProgress) {
      completeTrainingMutation.mutate({
        progressId: moduleProgress.id,
        quizScore: score,
        videoWatched
      });
    }
  };

  const getQuizQuestions = (): QuizQuestion[] => {
    if (!activeModule?.quizQuestions) return [];
    try {
      return JSON.parse(activeModule.quizQuestions);
    } catch {
      return [];
    }
  };

  const calculateOverallProgress = () => {
    const completedModules = progress.filter((p: TrainingProgress) => p.status === 'completed').length;
    const requiredModules = modules.filter((m: TrainingModule) => m.isRequired).length;
    return requiredModules > 0 ? Math.round((completedModules / requiredModules) * 100) : 0;
  };

  if (modulesLoading || progressLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p>Loading training modules...</p>
        </div>
      </div>
    );
  }

  if (activeModule) {
    const questions = getQuizQuestions();
    const currentQuestionData = questions[currentQuestion];

    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="outline" 
              onClick={() => {
                setActiveModule(null);
                setShowQuiz(false);
                setCurrentQuestion(0);
                setSelectedAnswers([]);
                setVideoWatched(false);
              }}
            >
              ← Back to Training
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">{activeModule.title}</h1>
          </div>

          {!showQuiz ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Training Video
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {videoError ? (
                    <div className="bg-gray-100 rounded-lg p-8 text-center">
                      <div className="mb-4">
                        <Play className="w-16 h-16 mx-auto text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Training Content</h3>
                      <p className="text-gray-600 mb-4">{activeModule.description}</p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-blue-900 mb-2">Key Learning Points:</h4>
                        <ul className="text-sm text-blue-800 space-y-1 text-left">
                          {activeModule.title.includes("Safety") && (
                            <>
                              <li>• Always prioritize passenger and road safety</li>
                              <li>• Conduct pre-trip vehicle inspections</li>
                              <li>• Follow traffic rules and speed limits</li>
                              <li>• Handle difficult situations professionally</li>
                            </>
                          )}
                          {activeModule.title.includes("Service") && (
                            <>
                              <li>• Greet passengers warmly and professionally</li>
                              <li>• Confirm destination before starting trip</li>
                              <li>• Maintain clean and comfortable vehicle</li>
                              <li>• Provide excellent customer service for 5-star ratings</li>
                            </>
                          )}
                          {activeModule.title.includes("App") && (
                            <>
                              <li>• Tap 'Go Online' to start accepting rides</li>
                              <li>• Accept rides quickly to maintain high acceptance rate</li>
                              <li>• Use in-app navigation for efficient routes</li>
                              <li>• Complete trip and request payment through app</li>
                            </>
                          )}
                        </ul>
                      </div>
                      <Button 
                        onClick={handleVideoComplete}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        Mark Content as Reviewed
                      </Button>
                    </div>
                  ) : (
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <video
                        className="w-full h-64 object-cover"
                        controls
                        onEnded={handleVideoComplete}
                        onError={(e) => {
                          console.error('Video failed to load:', e);
                          setVideoError(true);
                          toast({
                            title: "Video Loading Issue", 
                            description: "Showing alternative content format for this training module.",
                          });
                        }}
                        preload="metadata"
                      >
                        <source src={activeModule.videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                      
                      {!videoWatched && (
                        <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm">
                          Watch to Continue
                        </div>
                      )}
                      
                      {videoWatched && (
                        <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                          ✓ Completed
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {videoWatched ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-gray-400" />
                      )}
                      <span className={videoWatched ? 'text-green-600 font-medium' : 'text-gray-500'}>
                        {videoWatched ? 'Video completed' : 'Watch the video to proceed'}
                      </span>
                    </div>
                    
                    <div className="space-x-2">
                      {!videoWatched && (
                        <Button 
                          onClick={handleVideoComplete}
                          variant="outline"
                          size="sm"
                        >
                          Mark as Watched
                        </Button>
                      )}
                      <Button 
                        onClick={handleStartQuiz}
                        disabled={!videoWatched}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        Start Quiz
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Book className="w-5 h-5" />
                    Quiz: Question {currentQuestion + 1} of {questions.length}
                  </span>
                  <Progress value={((currentQuestion + 1) / questions.length) * 100} className="w-32" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">{currentQuestionData?.question}</h3>
                    <div className="space-y-3">
                      {currentQuestionData?.options.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleAnswerSelect(index)}
                          className={`w-full p-4 text-left rounded-lg border-2 transition-colors ${
                            selectedAnswers[currentQuestion] === index
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button 
                      variant="outline" 
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestion === 0}
                    >
                      Previous
                    </Button>
                    
                    {currentQuestion === questions.length - 1 ? (
                      <Button 
                        onClick={handleSubmitQuiz}
                        disabled={selectedAnswers.length !== questions.length || selectedAnswers.some(a => a === undefined)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Submit Quiz
                      </Button>
                    ) : (
                      <Button 
                        onClick={handleNextQuestion}
                        disabled={selectedAnswers[currentQuestion] === undefined}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        Next
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Training</h1>
          <p className="text-gray-600">Complete all required training modules to start driving with AfriRide</p>
          
          <div className="mt-4 p-4 bg-white rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-gray-500">{calculateOverallProgress()}%</span>
            </div>
            <Progress value={calculateOverallProgress()} className="h-2" />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((module: TrainingModule) => {
            const moduleProgress = getProgressForModule(module.id);
            return (
              <Card key={module.id} className="cursor-pointer transition-shadow hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{module.title}</CardTitle>
                    {module.isRequired && (
                      <Badge variant="outline" className="text-xs">Required</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{module.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      {getStatusBadge(moduleProgress?.status || 'not_started')}
                      {moduleProgress?.quizScore && (
                        <div className="flex items-center gap-1 text-sm">
                          <Award className="w-4 h-4 text-yellow-500" />
                          <span>{moduleProgress.quizScore}%</span>
                        </div>
                      )}
                    </div>

                    {moduleProgress?.status === 'completed' ? (
                      <Button variant="outline" className="w-full" disabled>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Completed
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => handleStartModule(module)}
                        className="w-full bg-orange-500 hover:bg-orange-600"
                        disabled={startTrainingMutation.isPending}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        {moduleProgress?.status === 'in_progress' ? 'Continue' : 'Start'} Training
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {calculateOverallProgress() === 100 && (
          <Card className="mt-8 bg-green-50 border-green-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Award className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-green-800 mb-2">Training Complete!</h3>
                <p className="text-green-700">
                  Congratulations! You've completed all required training modules. 
                  You can now start accepting ride requests on AfriRide.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}