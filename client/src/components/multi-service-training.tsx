import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
import { 
  GraduationCap, 
  Clock, 
  Award, 
  CheckCircle, 
  PlayCircle,
  Bike,
  Car,
  Utensils,
  ShoppingCart,
  Package,
  TrendingUp,
  Star
} from "lucide-react";

interface TrainingModule {
  id: number;
  service: string;
  title: string;
  duration: number;
  topics: string[];
  certification: string;
  vehicleTypes: string[];
  required: boolean;
}

interface CertificationLevel {
  level: string;
  services: string[];
  vehicleTypes: string[];
  earnings: string;
}

interface TrainingData {
  modules: TrainingModule[];
  certificationLevels: CertificationLevel[];
  scooterBenefits: string[];
  estimatedCompletion: string;
}

export function MultiServiceTraining() {
  const [selectedModules, setSelectedModules] = useState<number[]>([]);
  const [completedModules, setCompletedModules] = useState<number[]>([]);

  const { data: trainingData, isLoading } = useQuery<TrainingData>({
    queryKey: ["/api/drivers/training/multi-service"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 animate-spin" />
            <span>Loading training modules...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const serviceIcons: Record<string, any> = {
    rides: Car,
    food: Utensils,
    grocery: ShoppingCart,
    parcel: Package,
    scooter: Bike
  };

  const toggleModule = (moduleId: number) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const startModule = (moduleId: number) => {
    // Simulate starting a module
    setCompletedModules(prev => [...prev, moduleId]);
  };

  const totalDuration = selectedModules.reduce((total, moduleId) => {
    const module = trainingData?.modules.find((m: TrainingModule) => m.id === moduleId);
    return total + (module?.duration || 0);
  }, 0);

  const completionPercentage = selectedModules.length > 0 
    ? (completedModules.length / selectedModules.length) * 100 
    : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-orange-500" />
            Multi-Service Driver Training
          </CardTitle>
          <p className="text-gray-600">
            Complete training modules to unlock additional services and increase your earnings
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainingData?.modules.map((module: TrainingModule) => {
              const ServiceIcon = serviceIcons[module.service] || GraduationCap;
              const isSelected = selectedModules.includes(module.id);
              const isCompleted = completedModules.includes(module.id);
              
              return (
                <Card 
                  key={module.id}
                  className={`cursor-pointer transition-all ${
                    isSelected ? "ring-2 ring-orange-500 bg-orange-50" : "hover:bg-gray-50"
                  } ${isCompleted ? "bg-green-50 border-green-200" : ""}`}
                  onClick={() => toggleModule(module.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <ServiceIcon className="w-6 h-6 text-orange-500" />
                      {module.required && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                      {isCompleted && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    
                    <h3 className="font-medium text-sm mb-2">{module.title}</h3>
                    
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        <span>{module.duration} minutes</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Award className="w-3 h-3" />
                        <span>{module.certification}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-2">
                        {module.vehicleTypes.map((vehicle, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {vehicle}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <p className="text-xs font-medium mb-1">Topics covered:</p>
                      <div className="space-y-1">
                        {module.topics.slice(0, 3).map((topic, index) => (
                          <div key={index} className="flex items-center gap-1 text-xs text-gray-600">
                            <div className="w-1 h-1 bg-orange-500 rounded-full"></div>
                            {topic}
                          </div>
                        ))}
                        {module.topics.length > 3 && (
                          <p className="text-xs text-gray-500">+{module.topics.length - 3} more</p>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && !isCompleted && (
                      <Button 
                        size="sm" 
                        className="w-full mt-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          startModule(module.id);
                        }}
                      >
                        <PlayCircle className="w-3 h-3 mr-1" />
                        Start Training
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedModules.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Training Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Overall Progress</span>
                  <span>{Math.round(completionPercentage)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all"
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="font-medium">{totalDuration} minutes</p>
                    <p className="text-xs text-gray-600">Total duration</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <div>
                    <p className="font-medium">{completedModules.length}/{selectedModules.length}</p>
                    <p className="text-xs text-gray-600">Modules completed</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <div>
                    <p className="font-medium">{completedModules.length}</p>
                    <p className="text-xs text-gray-600">Certifications earned</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            Certification Levels & Earnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainingData?.certificationLevels.map((level: CertificationLevel, index: number) => (
              <Card key={index} className="border-2">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <Badge 
                      variant={level.level === "Master" ? "default" : "secondary"}
                      className="text-sm"
                    >
                      {level.level}
                    </Badge>
                    
                    <div>
                      <p className="font-medium text-lg text-green-600">{level.earnings}</p>
                      <p className="text-xs text-gray-600">Earnings boost</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-xs font-medium">Services:</p>
                      <div className="flex flex-wrap gap-1">
                        {level.services.map((service, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                      
                      <p className="text-xs font-medium mt-2">Vehicles:</p>
                      <div className="flex flex-wrap gap-1">
                        {level.vehicleTypes.map((vehicle, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {vehicle}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {trainingData?.scooterBenefits && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-900">
              <Bike className="w-5 h-5" />
              Scooter Delivery Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {trainingData.scooterBenefits.map((benefit: string, index: number) => (
                <div key={index} className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="w-3 h-3" />
                  {benefit}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}