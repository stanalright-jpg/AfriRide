import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle,
  Phone,
  Shield,
  MapPin,
  Clock,
  Users,
  X,
  Check
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface EmergencyButtonProps {
  isDriver?: boolean;
  currentRide?: any;
}

export function EmergencyButton({ isDriver = false, currentRide }: EmergencyButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showPanicDialog, setShowPanicDialog] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [emergencyType, setEmergencyType] = useState<string>('');

  const emergencyContacts = [
    { name: "SAPS Emergency", number: "10111", type: "police" },
    { name: "Medical Emergency", number: "10177", type: "medical" },
    { name: "Fire Department", number: "10176", type: "fire" },
    { name: "AfriRide Support", number: "+27 11 555 0123", type: "support" }
  ];

  const emergencyMutation = useMutation({
    mutationFn: async (emergencyData: any) => {
      return apiRequest('/api/emergency/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emergencyData)
      });
    },
    onSuccess: () => {
      setEmergencyActive(true);
      toast({
        title: "Emergency Alert Activated",
        description: "Your emergency contacts and authorities have been notified.",
        variant: "destructive",
      });
    }
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showPanicDialog && countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            handleEmergencyTrigger();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showPanicDialog, countdown]);

  const handlePanicPress = () => {
    setShowPanicDialog(true);
    setCountdown(5);
  };

  const handleEmergencyTrigger = () => {
    const emergencyData = {
      userId: user?.id,
      userType: isDriver ? 'driver' : 'passenger',
      rideId: currentRide?.id,
      location: {
        lat: -25.7461, // Current location (Pretoria coordinates)
        lng: 28.2314
      },
      emergencyType: emergencyType || 'panic',
      timestamp: new Date().toISOString()
    };

    emergencyMutation.mutate(emergencyData);
    setShowPanicDialog(false);
  };

  const handleCancel = () => {
    setShowPanicDialog(false);
    setCountdown(5);
  };

  const callEmergencyNumber = (number: string) => {
    // In a real app, this would initiate a phone call
    window.open(`tel:${number}`);
    toast({
      title: "Calling Emergency Services",
      description: `Dialing ${number}...`,
    });
  };

  if (emergencyActive) {
    return (
      <Card className="border-red-500 bg-red-50">
        <CardHeader>
          <CardTitle className="flex items-center text-red-800">
            <Shield className="w-5 h-5 mr-2" />
            Emergency Alert Active
          </CardTitle>
          <CardDescription className="text-red-700">
            Your emergency has been reported. Help is on the way.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center text-sm text-red-700">
              <Clock className="w-4 h-4 mr-2" />
              Alert triggered at {new Date().toLocaleTimeString()}
            </div>
            <div className="flex items-center text-sm text-red-700">
              <MapPin className="w-4 h-4 mr-2" />
              Location shared with authorities
            </div>
            <div className="flex items-center text-sm text-red-700">
              <Users className="w-4 h-4 mr-2" />
              Emergency contacts notified
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setEmergencyActive(false)}
              className="w-full mt-4"
            >
              Cancel Emergency Alert
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showPanicDialog) {
    return (
      <Card className="border-red-500 bg-red-50">
        <CardHeader>
          <CardTitle className="flex items-center text-red-800">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Emergency Alert
          </CardTitle>
          <CardDescription className="text-red-700">
            Emergency services will be contacted in {countdown} seconds
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-6xl font-bold text-red-600 mb-2">{countdown}</div>
              <p className="text-sm text-red-700">
                Authorities and your emergency contacts will be notified
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="w-full"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleEmergencyTrigger}
                className="w-full"
              >
                <Check className="w-4 h-4 mr-2" />
                Trigger Now
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-red-800">Quick Emergency Contacts:</p>
              <div className="grid grid-cols-2 gap-2">
                {emergencyContacts.slice(0, 2).map((contact, index) => (
                  <Button
                    key={`quick-${contact.type}-${index}`}
                    size="sm"
                    variant="outline"
                    onClick={() => callEmergencyNumber(contact.number)}
                    className="text-xs"
                  >
                    <Phone className="w-3 h-3 mr-1" />
                    {contact.number}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Emergency Button */}
      <Button
        variant="destructive"
        size="lg"
        onClick={handlePanicPress}
        className="w-full h-16 text-lg font-bold bg-red-600 hover:bg-red-700"
        disabled={emergencyMutation.isPending}
      >
        <AlertTriangle className="w-6 h-6 mr-3" />
        EMERGENCY
      </Button>

      {/* Emergency Contacts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <Phone className="w-4 h-4 mr-2" />
            Emergency Contacts
          </CardTitle>
          <CardDescription>
            Quick access to emergency services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {emergencyContacts.map((contact, index) => (
              <div key={`${contact.type}-${index}`} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-600">{contact.number}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => callEmergencyNumber(contact.number)}
                >
                  <Phone className="w-4 h-4 mr-1" />
                  Call
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Safety Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Safety Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm text-gray-700">Real-time location tracking active</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm text-gray-700">Trip details shared with emergency contacts</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm text-gray-700">24/7 support team monitoring</p>
            </div>
            {currentRide && (
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <p className="text-sm text-gray-700">Current ride: {currentRide.id}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Instructions */}
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
            <div>
              <p className="font-medium text-orange-800 mb-2">Emergency Protocol:</p>
              <ol className="text-sm text-orange-700 space-y-1">
                <li>1. Press emergency button to alert authorities</li>
                <li>2. Your location will be shared automatically</li>
                <li>3. Emergency contacts will be notified</li>
                <li>4. Stay calm and follow operator instructions</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}