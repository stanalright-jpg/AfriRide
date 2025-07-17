import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  User, 
  Check, 
  X,
  Navigation,
  Star
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface RideRequest {
  id: number;
  passengerId: number;
  passengerName: string;
  passengerRating: number;
  pickup: string;
  dropoff: string;
  distance: number;
  fare: number;
  rideType: string;
  requestedAt: string;
  estimatedDuration: number;
}

export default function RideRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [processingRequest, setProcessingRequest] = useState<number | null>(null);

  // Fetch pending ride requests for this driver
  const { data: rideRequests = [], isLoading } = useQuery<RideRequest[]>({
    queryKey: ['/api/ride-requests/pending', user?.id],
    enabled: !!user?.id && user?.isOnline,
    refetchInterval: 3000, // Poll every 3 seconds for new requests
  });

  // Accept/Reject ride mutation
  const responseToRideMutation = useMutation({
    mutationFn: async ({ requestId, action }: { requestId: number; action: 'accept' | 'reject' }) => {
      return apiRequest('/api/ride-requests/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          requestId, 
          driverId: user?.id, 
          action 
        })
      });
    },
    onSuccess: (data, variables) => {
      if (variables.action === 'accept') {
        toast({
          title: "Ride Accepted!",
          description: "Navigate to pickup location. Passenger has been notified.",
        });
      } else {
        toast({
          title: "Ride Declined",
          description: "Request declined successfully.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/ride-requests/pending'] });
      setProcessingRequest(null);
    },
    onError: () => {
      toast({
        title: "Action Failed",
        description: "Failed to respond to ride request. Please try again.",
        variant: "destructive",
      });
      setProcessingRequest(null);
    }
  });

  const handleRideResponse = (requestId: number, action: 'accept' | 'reject') => {
    setProcessingRequest(requestId);
    responseToRideMutation.mutate({ requestId, action });
  };

  const getRideTypeColor = (type: string) => {
    switch (type) {
      case 'standard':
        return 'bg-blue-100 text-blue-800';
      case 'share':
        return 'bg-green-100 text-green-800';
      case 'premium':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTimeAgo = (timestamp: string) => {
    const now = new Date();
    const requestTime = new Date(timestamp);
    const diffMinutes = Math.floor((now.getTime() - requestTime.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    return `${Math.floor(diffMinutes / 60)}h ago`;
  };

  if (!user?.isOnline) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Navigation className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">You're Offline</h3>
            <p className="text-gray-600 mb-4">
              Go online in your dashboard to start receiving ride requests.
            </p>
            <Button 
              onClick={() => window.history.back()}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Ride Requests</h1>
          <p className="text-orange-100">
            {rideRequests.length > 0 
              ? `${rideRequests.length} new request${rideRequests.length > 1 ? 's' : ''} available`
              : 'No ride requests at the moment'
            }
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {rideRequests.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Navigation className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Looking for rides...</h3>
              <p className="text-gray-600">
                You're online and ready to receive requests. New ride requests will appear here automatically.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rideRequests.map((request) => (
              <Card key={request.id} className="border-l-4 border-l-orange-500 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">New Ride Request</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge className={getRideTypeColor(request.rideType)}>
                        {request.rideType}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {calculateTimeAgo(request.requestedAt)}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Passenger Info */}
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{request.passengerName}</p>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm text-gray-600">{request.passengerRating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Trip Details */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">Pickup</p>
                        <p className="font-medium text-gray-900">{request.pickup}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">Destination</p>
                        <p className="font-medium text-gray-900">{request.dropoff}</p>
                      </div>
                    </div>
                  </div>

                  {/* Trip Metrics */}
                  <div className="grid grid-cols-3 gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <MapPin className="w-4 h-4 text-gray-500 mr-1" />
                      </div>
                      <p className="text-sm text-gray-500">Distance</p>
                      <p className="font-semibold">{request.distance.toFixed(1)} km</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Clock className="w-4 h-4 text-gray-500 mr-1" />
                      </div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="font-semibold">{request.estimatedDuration} min</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <DollarSign className="w-4 h-4 text-gray-500 mr-1" />
                      </div>
                      <p className="text-sm text-gray-500">Fare</p>
                      <p className="font-semibold text-green-600">R{request.fare.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleRideResponse(request.id, 'reject')}
                      disabled={processingRequest === request.id}
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Decline
                    </Button>
                    <Button
                      onClick={() => handleRideResponse(request.id, 'accept')}
                      disabled={processingRequest === request.id}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {processingRequest === request.id ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      ) : (
                        <Check className="w-4 h-4 mr-2" />
                      )}
                      Accept Ride
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}