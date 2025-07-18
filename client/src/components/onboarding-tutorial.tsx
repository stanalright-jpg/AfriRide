import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ChevronRight, 
  ChevronLeft, 
  X, 
  MapPin, 
  Car, 
  CreditCard, 
  Shield,
  Star,
  Users,
  Smartphone
} from "lucide-react";
import { useLocation } from "wouter";

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  animation: string;
  mascotAction: string;
  highlight?: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 1,
    title: "Welcome to AfriRide!",
    description: "Hi there! I'm Zuri, your friendly ride companion. Let me show you around our amazing app!",
    icon: Users,
    animation: "bounce",
    mascotAction: "wave",
    highlight: "Welcome to the future of African mobility!"
  },
  {
    id: 2,
    title: "Request Your Ride",
    description: "Simply tap where you want to go, choose your ride type, and we'll match you with the perfect driver nearby.",
    icon: MapPin,
    animation: "pulse",
    mascotAction: "point",
    highlight: "Tap, choose, and you're on your way!"
  },
  {
    id: 3,
    title: "Safe & Secure",
    description: "Your safety is our priority! Track your ride in real-time, share your trip with family, and use our ladies-only option for extra security.",
    icon: Shield,
    animation: "spin",
    mascotAction: "protect",
    highlight: "Ladies-only rides available for enhanced safety!"
  },
  {
    id: 4,
    title: "Multiple Ride Options",
    description: "Choose from Standard, Share (budget-friendly), Premium (luxury), or Ladies-Only rides to match your needs perfectly.",
    icon: Car,
    animation: "bounce",
    mascotAction: "drive",
    highlight: "Standard • Share • Premium • Ladies-Only"
  },
  {
    id: 5,
    title: "Easy Payments",
    description: "Pay with cash, M-Pesa, or card. No hassle, no worries - just smooth transactions every time.",
    icon: CreditCard,
    animation: "pulse",
    mascotAction: "pay",
    highlight: "Cash • M-Pesa • Card payments accepted"
  },
  {
    id: 6,
    title: "Rate Your Experience",
    description: "Help us improve by rating your driver and trip. Your feedback makes AfriRide better for everyone!",
    icon: Star,
    animation: "spin",
    mascotAction: "celebrate",
    highlight: "Your feedback matters to us!"
  }
];

interface OnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  userType?: "passenger" | "driver";
}

export function OnboardingTutorial({ isOpen, onClose, userType = "passenger" }: OnboardingTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [, setLocation] = useLocation();

  if (!isOpen) return null;

  const step = tutorialSteps[currentStep];
  const isLastStep = currentStep === tutorialSteps.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (isLastStep) {
      onClose();
      // Navigate to appropriate dashboard after tutorial
      if (userType === "driver") {
        setLocation("/driver-dashboard");
      } else {
        setLocation("/passenger-dashboard");
      }
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onClose();
    if (userType === "driver") {
      setLocation("/driver-dashboard");
    } else {
      setLocation("/passenger-dashboard");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl border-0">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-amber-600 p-6 text-white relative overflow-hidden">
            <button
              onClick={handleSkip}
              className="absolute top-4 right-4 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Animated Mascot */}
            <div className="flex items-center justify-center mb-4">
              <div className={`w-16 h-16 bg-white/20 rounded-full flex items-center justify-center animate-${step.animation}`}>
                <Car className={`w-8 h-8 text-white ${step.mascotAction === 'wave' ? 'animate-bounce' : 
                  step.mascotAction === 'point' ? 'animate-pulse' :
                  step.mascotAction === 'protect' ? 'animate-spin' :
                  step.mascotAction === 'drive' ? 'animate-bounce' :
                  step.mascotAction === 'pay' ? 'animate-pulse' :
                  step.mascotAction === 'celebrate' ? 'animate-bounce' : ''}`} />
              </div>
            </div>
            
            <div className="text-center">
              <h2 className="text-xl font-bold mb-2">{step.title}</h2>
              <div className="flex justify-center space-x-2">
                {tutorialSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentStep ? "bg-white" : "bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <step.icon className="w-6 h-6 text-orange-600" />
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-700 text-center mb-4 leading-relaxed">
              {step.description}
            </p>

            {/* Highlight Box */}
            {step.highlight && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-6">
                <p className="text-orange-800 text-sm font-medium text-center">
                  {step.highlight}
                </p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isFirstStep}
                className="flex items-center"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>

              <span className="text-sm text-gray-500">
                {currentStep + 1} of {tutorialSteps.length}
              </span>

              <Button
                onClick={handleNext}
                className="bg-orange-500 hover:bg-orange-600 text-white flex items-center"
              >
                {isLastStep ? "Get Started" : "Next"}
                {!isLastStep && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>

            {/* Skip Button */}
            <div className="text-center mt-4">
              <button
                onClick={handleSkip}
                className="text-gray-500 text-sm hover:text-gray-700"
              >
                Skip tutorial
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Hook for managing tutorial state
export function useOnboardingTutorial() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(false);

  useEffect(() => {
    // Check if user has completed tutorial
    const completed = localStorage.getItem('afriride_tutorial_completed');
    if (completed) {
      setHasCompletedTutorial(true);
    }
  }, []);

  const startTutorial = () => {
    setIsOpen(true);
  };

  const closeTutorial = () => {
    setIsOpen(false);
    localStorage.setItem('afriride_tutorial_completed', 'true');
    setHasCompletedTutorial(true);
  };

  const resetTutorial = () => {
    localStorage.removeItem('afriride_tutorial_completed');
    setHasCompletedTutorial(false);
  };

  return {
    isOpen,
    hasCompletedTutorial,
    startTutorial,
    closeTutorial,
    resetTutorial
  };
}