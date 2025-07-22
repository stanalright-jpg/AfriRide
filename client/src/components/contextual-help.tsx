import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import { X, HelpCircle, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";

interface HelpStep {
  id: string;
  target: string;
  title: string;
  content: string;
  position: "top" | "bottom" | "left" | "right";
  page?: string;
}

interface ContextualHelpProps {
  steps: HelpStep[];
  page: string;
  onComplete?: () => void;
}

// Define help steps for different pages
export const HELP_STEPS = {
  landing: [
    {
      id: "welcome",
      target: ".afriride-logo",
      title: "Welcome to AfriRide!",
      content: "Africa's most trusted ride-sharing platform. Let's show you around!",
      position: "bottom" as const,
    },
    {
      id: "city-heat-map",
      target: "[data-help='city-heat-map']",
      title: "City Heat Map",
      content: "View real-time demand across African cities. See where rides are most needed right now.",
      position: "top" as const,
    },
    {
      id: "book-ride",
      target: "[data-help='book-ride']",
      title: "Book a Ride",
      content: "Request a ride instantly. Choose from Standard, Premium, Ladies Only, or Scholar rides.",
      position: "top" as const,
    },
    {
      id: "food-delivery",
      target: "[data-help='food-delivery']",
      title: "Food Delivery",
      content: "Order food from local restaurants. Fresh ingredients, fast delivery, competitive prices.",
      position: "top" as const,
    },
    {
      id: "earn-money",
      target: "[data-help='drive-earn']",
      title: "Drive & Earn",
      content: "Join as a driver and start earning. Flexible hours, fair commission rates, and instant payments.",
      position: "top" as const,
    },
  ],
  "city-heat-map": [
    {
      id: "heat-map-intro",
      target: ".heat-map-header",
      title: "Real-Time Analytics",
      content: "This dashboard shows live demand data across African cities. Use it to understand market trends.",
      position: "bottom" as const,
    },
    {
      id: "city-selector",
      target: "[data-help='city-selector']",
      title: "City Selection",
      content: "Switch between different African cities to view their specific demand patterns.",
      position: "bottom" as const,
    },
    {
      id: "service-filter",
      target: "[data-help='service-filter']",
      title: "Service Filter",
      content: "Filter by service type: rides, food delivery, parcel delivery, or grocery orders.",
      position: "bottom" as const,
    },
    {
      id: "time-range",
      target: "[data-help='time-range']",
      title: "Time Range",
      content: "Adjust the time window to see demand patterns over different periods.",
      position: "bottom" as const,
    },
  ],
  passenger: [
    {
      id: "ride-types",
      target: "[data-help='ride-types']",
      title: "Choose Your Ride",
      content: "Select from different ride options: Standard for everyday trips, Premium for comfort, Ladies Only for safety.",
      position: "right" as const,
    },
    {
      id: "map-selection",
      target: "[data-help='map']",
      title: "Set Your Location",
      content: "Tap on the map to set pickup and drop-off locations. The app will calculate the best route.",
      position: "top" as const,
    },
    {
      id: "payment-methods",
      target: "[data-help='payment']",
      title: "Payment Options",
      content: "Choose from Cash, M-Pesa, Ozow, SnapScan, or PayFast. All methods are secure and instant.",
      position: "left" as const,
    },
  ],
  driver: [
    {
      id: "earnings-overview",
      target: "[data-help='earnings']",
      title: "Your Earnings",
      content: "Track your daily, weekly, and monthly earnings. AfriRide offers competitive commission rates.",
      position: "bottom" as const,
    },
    {
      id: "online-status",
      target: "[data-help='status-toggle']",
      title: "Go Online/Offline",
      content: "Toggle your availability to start receiving ride requests. You control when you work.",
      position: "left" as const,
    },
    {
      id: "ride-acceptance",
      target: "[data-help='ride-requests']",
      title: "Accept Rides",
      content: "New ride requests appear here. Review the details and accept rides that work for you.",
      position: "top" as const,
    },
  ],
};

export function ContextualHelp({ steps, page, onComplete }: ContextualHelpProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [hasSeenHelp, setHasSeenHelp] = useState(false);

  // Check if user has seen help for this page
  useEffect(() => {
    const seenHelp = localStorage.getItem(`afriride-help-${page}`);
    const hasSeenHelpBefore = seenHelp === "true";
    setHasSeenHelp(hasSeenHelpBefore);
    
    // Show help automatically for first-time users after a short delay
    if (!hasSeenHelpBefore) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [page]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`afriride-help-${page}`, "true");
    setIsVisible(false);
    setHasSeenHelp(true);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem(`afriride-help-${page}`, "true");
    setIsVisible(false);
    setHasSeenHelp(true);
  };

  const showHelp = () => {
    setCurrentStep(0);
    setIsVisible(true);
  };

  const resetHelp = () => {
    localStorage.removeItem(`afriride-help-${page}`);
    setHasSeenHelp(false);
    setCurrentStep(0);
    setIsVisible(true);
  };

  if (!steps.length) return null;

  const currentStepData = steps[currentStep];

  return (
    <>
      {/* Help Toggle Button - Always visible */}
      <div className="fixed top-4 right-4 z-50">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={showHelp}
              className="bg-white/90 backdrop-blur-sm border-orange-200 hover:bg-orange-50"
            >
              <HelpCircle className="w-4 h-4 text-orange-600" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Show Help Tutorial</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Contextual Help Overlay */}
      {isVisible && (
        <div className="fixed inset-0 bg-black/30 z-40 pointer-events-auto">
          {/* Help Card */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
            <Card className="w-96 max-w-[90vw] shadow-xl border-2 border-orange-200">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-semibold text-sm">
                        {currentStep + 1}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      {currentStepData.title}
                    </h3>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleSkip}
                    className="text-gray-400 hover:text-gray-600 -mt-1 -mr-1"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <p className="text-gray-600 mb-6 leading-relaxed">
                  {currentStepData.content}
                </p>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">
                      Step {currentStep + 1} of {steps.length}
                    </span>
                    <span className="text-sm text-gray-500">
                      {Math.round(((currentStep + 1) / steps.length) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={handleSkip}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    Skip Tour
                  </Button>

                  <Button
                    onClick={handleNext}
                    className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2"
                  >
                    {currentStep === steps.length - 1 ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Complete
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Spotlight Effect - Highlight target element */}
          <div className="absolute inset-0 pointer-events-none">
            <style>{`
              .spotlight-target {
                box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.3);
                position: relative;
                z-index: 45;
                border-radius: 8px;
              }
            `}</style>
          </div>
        </div>
      )}

      {/* Development Helper - Reset Help Button (only in dev) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 z-50">
          <Button
            variant="ghost"
            size="sm"
            onClick={resetHelp}
            className="bg-red-100 text-red-600 hover:bg-red-200 text-xs"
          >
            Reset Help
          </Button>
        </div>
      )}
    </>
  );
}

// Hook to use contextual help
export function useContextualHelp(page: string) {
  const steps = HELP_STEPS[page as keyof typeof HELP_STEPS] || [];
  
  return {
    steps,
    addHelpAttribute: (id: string) => ({
      'data-help': id
    })
  };
}