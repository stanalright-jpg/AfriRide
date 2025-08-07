import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Phone, 
  Shield, 
  AlertTriangle, 
  Hospital, 
  Car, 
  Fire,
  MapPin,
  Clock,
  User
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface EmergencyService {
  id: string;
  name: string;
  number: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  priority: 'critical' | 'high' | 'medium';
}

const SOUTH_AFRICAN_EMERGENCY_SERVICES: EmergencyService[] = [
  {
    id: 'saps',
    name: 'SAPS Emergency',
    number: '10111',
    description: 'South African Police Service - Crime, accidents, general emergencies',
    icon: Shield,
    color: 'bg-blue-600',
    priority: 'critical'
  },
  {
    id: 'medical',
    name: 'Medical Emergency',
    number: '10177',
    description: 'Ambulance and medical emergencies',
    icon: Hospital,
    color: 'bg-red-600',
    priority: 'critical'
  },
  {
    id: 'fire',
    name: 'Fire Department',
    number: '10111',
    description: 'Fire emergencies and rescue services',
    icon: Fire,
    color: 'bg-orange-600',
    priority: 'high'
  },
  {
    id: 'vodacom',
    name: 'Vodacom Emergency',
    number: '112',
    description: 'Universal emergency number (works without airtime)',
    icon: Phone,
    color: 'bg-red-700',
    priority: 'critical'
  },
  {
    id: 'mtn',
    name: 'MTN Emergency',
    number: '112',
    description: 'MTN emergency services (works without airtime)',
    icon: Phone,
    color: 'bg-yellow-600',
    priority: 'critical'
  },
  {
    id: 'telkom',
    name: 'Telkom Emergency',
    number: '10111',
    description: 'Telkom emergency line',
    icon: Phone,
    color: 'bg-blue-700',
    priority: 'high'
  },
  {
    id: 'cell_c',
    name: 'Cell C Emergency',
    number: '112',
    description: 'Cell C emergency services',
    icon: Phone,
    color: 'bg-purple-600',
    priority: 'high'
  },
  {
    id: 'traffic',
    name: 'Traffic Emergency',
    number: '10111',
    description: 'Road accidents and traffic incidents',
    icon: Car,
    color: 'bg-green-600',
    priority: 'medium'
  }
];

export default function EmergencyPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activatingService, setActivatingService] = useState<string | null>(null);

  // SOS activation mutation
  const activateSOSMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      const location = await getCurrentLocation();
      return apiRequest('/api/emergency/activate-sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          location,
          timestamp: new Date().toISOString()
        })
      });
    },
    onSuccess: (data, serviceId) => {
      const service = SOUTH_AFRICAN_EMERGENCY_SERVICES.find(s => s.id === serviceId);
      toast({
        title: "Emergency Activated",
        description: `${service?.name} has been contacted. Help is on the way.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/emergency/status'] });
    },
    onError: (error: any, serviceId) => {
      const service = SOUTH_AFRICAN_EMERGENCY_SERVICES.find(s => s.id === serviceId);
      toast({
        title: "Emergency Call Failed",
        description: `Failed to contact ${service?.name}. Please call ${service?.number} directly.`,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setActivatingService(null);
    }
  });

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        // Default to Johannesburg coordinates
        resolve({ lat: -26.2041, lng: 28.0473 });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          // Fallback to Johannesburg if location access denied
          resolve({ lat: -26.2041, lng: 28.0473 });
        },
        { timeout: 5000 }
      );
    });
  };

  const handleEmergencyCall = async (service: EmergencyService) => {
    setActivatingService(service.id);
    
    // For critical services, make the call immediately
    if (service.priority === 'critical') {
      window.open(`tel:${service.number}`, '_self');
    }
    
    // Also activate our SOS system
    activateSOSMutation.mutate(service.id);
  };

  const formatCurrentTime = () => {
    return new Date().toLocaleString('en-ZA', {
      timeZone: 'Africa/Johannesburg',
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Emergency Header */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-red-700">
            <AlertTriangle className="w-6 h-6 mr-2" />
            Emergency Services - South Africa
          </CardTitle>
          <CardDescription className="text-red-600">
            Tap any service below for immediate assistance. Location will be shared automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm text-red-600">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span>Current Location, South Africa</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span>{formatCurrentTime()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Emergency Services */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
          <Shield className="w-5 h-5 mr-2 text-red-600" />
          Critical Emergency Services
        </h3>
        <div className="grid gap-3">
          {SOUTH_AFRICAN_EMERGENCY_SERVICES
            .filter(service => service.priority === 'critical')
            .map((service) => {
              const IconComponent = service.icon;
              const isActivating = activatingService === service.id;
              
              return (
                <Card 
                  key={service.id}
                  className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-red-200"
                  onClick={() => !isActivating && handleEmergencyCall(service)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 ${service.color} rounded-full flex items-center justify-center`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{service.name}</h4>
                          <Badge className="bg-red-100 text-red-800 text-xs">
                            {service.number}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>
                      
                      {isActivating ? (
                        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Button 
                          size="sm" 
                          className="bg-red-600 hover:bg-red-700 text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEmergencyCall(service);
                          }}
                        >
                          Call Now
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>

      {/* Other Emergency Services */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Other Emergency Services</h3>
        <div className="grid gap-3">
          {SOUTH_AFRICAN_EMERGENCY_SERVICES
            .filter(service => service.priority !== 'critical')
            .map((service) => {
              const IconComponent = service.icon;
              const isActivating = activatingService === service.id;
              
              return (
                <Card 
                  key={service.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => !isActivating && handleEmergencyCall(service)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 ${service.color} rounded-full flex items-center justify-center`}>
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-gray-900">{service.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {service.number}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>
                      
                      {isActivating ? (
                        <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEmergencyCall(service);
                          }}
                        >
                          Call
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>

      {/* Important Information */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> When calling emergency services, clearly state your location and the nature of the emergency. 
          AfriRide automatically shares your location with emergency contacts and services for faster response.
        </AlertDescription>
      </Alert>

      {/* User Info for Emergency */}
      {user && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-blue-700 flex items-center">
              <User className="w-4 h-4 mr-2" />
              Emergency Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-600">
            <div className="space-y-1">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Phone:</strong> {user.phone}</p>
              <p><strong>User Type:</strong> {user.userType}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}