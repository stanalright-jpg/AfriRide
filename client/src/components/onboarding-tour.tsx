import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  Car, 
  MapPin, 
  ShoppingCart, 
  Package, 
  CreditCard, 
  MessageCircle,
  BarChart3,
  Gift,
  Star,
  CheckCircle,
  Smartphone
} from "lucide-react";

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  targetElement?: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: () => void;
}

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export function OnboardingTour({ isOpen, onClose, onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const tourSteps: TourStep[] = [
    {
      id: "welcome",
      title: "Welcome to AfriRide!",
      description: "Your simple app for rides, food, and deliveries across Africa.",
      icon: <Car className="w-8 h-8 text-orange-500" />,
      position: "center"
    },
    {
      id: "services",
      title: "Our Services",
      description: "Book rides, order food, shop groceries, or start driving to earn money.",
      icon: <MapPin className="w-8 h-8 text-blue-500" />,
      position: "center"
    },
    {
      id: "payments",
      title: "Easy Payments",
      description: "Pay with Ozow, SnapScan, PayFast, or cash - whatever works for you.",
      icon: <CreditCard className="w-8 h-8 text-green-500" />,
      position: "center"
    },
    {
      id: "complete",
      title: "Ready to Go!",
      description: "That's it! Choose a service to get started.",
      icon: <CheckCircle className="w-8 h-8 text-green-600" />,
      position: "center"
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setCurrentStep(0);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  const nextStep = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeTour = () => {
    setIsVisible(false);
    onComplete();
    onClose();
  };

  const skipTour = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  const currentTourStep = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-2xl border-2 border-orange-200">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-t-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {currentTourStep.icon}
                <div className="text-sm font-medium">
                  Step {currentStep + 1} of {tourSteps.length}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={skipTour}
                className="text-white hover:bg-white/20 p-1"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-white/20 rounded-full h-2 mb-4">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            
            <h2 className="text-xl font-bold mb-2">{currentTourStep.title}</h2>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-600 leading-relaxed mb-6">
              {currentTourStep.description}
            </p>

            {/* Special content for payment step */}
            {currentStep === 2 && (
              <div className="mb-6">
                <div className="grid grid-cols-2 gap-2">
                  <Badge variant="outline" className="justify-center py-2">Ozow</Badge>
                  <Badge variant="outline" className="justify-center py-2">SnapScan</Badge>
                  <Badge variant="outline" className="justify-center py-2">PayFast</Badge>
                  <Badge variant="outline" className="justify-center py-2">Cash</Badge>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              <Button onClick={skipTour} variant="ghost" className="text-gray-500">
                Skip Tour
              </Button>

              <Button
                onClick={nextStep}
                className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2"
              >
                {currentStep === tourSteps.length - 1 ? (
                  <>
                    Complete
                    <CheckCircle className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Hook to manage onboarding tour state
export function useOnboardingTour() {
  const [hasSeenTour, setHasSeenTour] = useState<boolean>(false);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);

  useEffect(() => {
    // Check if user has seen the tour before
    const tourCompleted = localStorage.getItem('afriride-tour-completed');
    if (!tourCompleted) {
      // Show tour after a short delay for new users
      setTimeout(() => {
        setIsTourOpen(true);
      }, 1500);
    } else {
      setHasSeenTour(true);
    }
  }, []);

  const startTour = () => {
    setIsTourOpen(true);
  };

  const closeTour = () => {
    setIsTourOpen(false);
  };

  const completeTour = () => {
    localStorage.setItem('afriride-tour-completed', 'true');
    setHasSeenTour(true);
    setIsTourOpen(false);
  };

  const resetTour = () => {
    localStorage.removeItem('afriride-tour-completed');
    setHasSeenTour(false);
  };

  return {
    hasSeenTour,
    isTourOpen,
    startTour,
    closeTour,
    completeTour,
    resetTour
  };
}