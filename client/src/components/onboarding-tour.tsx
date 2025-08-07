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
      description: "Your all-in-one African super app for rides, food, groceries, and deliveries. Let's explore the key features that make AfriRide special.",
      icon: <Car className="w-8 h-8 text-orange-500" />,
      position: "center"
    },
    {
      id: "ride-booking",
      title: "Book Your Ride",
      description: "Get rides across South Africa with multiple vehicle types. From budget-friendly shared rides to premium comfort - we've got you covered.",
      icon: <MapPin className="w-8 h-8 text-blue-500" />,
      position: "center"
    },
    {
      id: "food-delivery",
      title: "Food Delivery",
      description: "Order from your favorite restaurants and get fresh meals delivered to your door. Browse cuisines from traditional African to international favorites.",
      icon: <ShoppingCart className="w-8 h-8 text-green-500" />,
      position: "center"
    },
    {
      id: "grocery-delivery",
      title: "Grocery Shopping",
      description: "Shop from major South African supermarkets including Pick n Pay, Checkers, Woolworths Food, and SPAR - all in one app.",
      icon: <Package className="w-8 h-8 text-purple-500" />,
      position: "center"
    },
    {
      id: "local-payments",
      title: "Local Payment Options",
      description: "Pay your way with Ozow, SnapScan, PayFast, M-Pesa, or cash. We support the payment methods South Africans trust.",
      icon: <CreditCard className="w-8 h-8 text-yellow-500" />,
      position: "center"
    },
    {
      id: "ai-support",
      title: "AI-Powered Support",
      description: "Get instant help with our intelligent chat assistant. Available 24/7 to answer questions and resolve issues quickly.",
      icon: <MessageCircle className="w-8 h-8 text-pink-500" />,
      position: "center"
    },
    {
      id: "heat-map",
      title: "Live City Heat Map",
      description: "See real-time demand across your city. Perfect for drivers to find the busiest areas and passengers to understand wait times.",
      icon: <BarChart3 className="w-8 h-8 text-red-500" />,
      position: "center"
    },
    {
      id: "loyalty-rewards",
      title: "Loyalty & Rewards",
      description: "Earn points with every ride and order. Get streak bonuses, tier benefits, and exclusive discounts as a loyal AfriRide user.",
      icon: <Gift className="w-8 h-8 text-indigo-500" />,
      position: "center"
    },
    {
      id: "quick-widgets",
      title: "One-Tap Quick Services",
      description: "Access your most-used services instantly with our quick action widgets. No need to navigate through menus - just tap and go!",
      icon: <Smartphone className="w-8 h-8 text-cyan-500" />,
      position: "center"
    },
    {
      id: "complete",
      title: "You're All Set!",
      description: "Welcome to the AfriRide family! Start exploring and enjoy the convenience of having all your transport and delivery needs in one app.",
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

            {/* Special content for specific steps */}
            {currentStep === 3 && (
              <div className="mb-6">
                <div className="text-sm font-medium mb-3 text-gray-700">Featured Stores:</div>
                <div className="grid grid-cols-2 gap-2">
                  <Badge variant="outline" className="justify-center py-2">Pick n Pay</Badge>
                  <Badge variant="outline" className="justify-center py-2">Checkers</Badge>
                  <Badge variant="outline" className="justify-center py-2">Woolworths</Badge>
                  <Badge variant="outline" className="justify-center py-2">SPAR</Badge>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="mb-6">
                <div className="text-sm font-medium mb-3 text-gray-700">Supported Payments:</div>
                <div className="grid grid-cols-2 gap-2">
                  <Badge variant="outline" className="justify-center py-2">Ozow</Badge>
                  <Badge variant="outline" className="justify-center py-2">SnapScan</Badge>
                  <Badge variant="outline" className="justify-center py-2">PayFast</Badge>
                  <Badge variant="outline" className="justify-center py-2">Cash</Badge>
                </div>
              </div>
            )}

            {currentStep === 7 && (
              <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">Loyalty Benefits</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Ride streak bonuses</li>
                  <li>• Tier-based discounts</li>
                  <li>• Exclusive promotions</li>
                  <li>• Priority support</li>
                </ul>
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