import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Share2,
  Users,
  MapPin,
  Clock,
  Phone,
  Copy,
  Check,
  Eye,
  EyeOff,
  QrCode,
  MessageSquare,
  Mail
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface TripSharingProps {
  rideId?: number;
  isActive?: boolean;
}

interface SharedContact {
  id: number;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  isTracking: boolean;
}

interface TripShareData {
  shareId: string;
  trackingUrl: string;
  estimatedArrival: string;
  pickupLocation: string;
  dropoffLocation: string;
  driverName: string;
  vehicleInfo: string;
  sharedWith: SharedContact[];
}

export function TripSharing({ rideId, isActive = false }: TripSharingProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: 'family'
  });
  const [shareMethod, setShareMethod] = useState<'link' | 'sms' | 'email'>('link');

  // Fetch current trip sharing data
  const { data: shareData, isLoading } = useQuery<TripShareData>({
    queryKey: ['/api/trips/share', rideId],
    enabled: !!rideId && isActive,
  });

  // Fetch emergency contacts
  const { data: emergencyContacts = [] } = useQuery<SharedContact[]>({
    queryKey: ['/api/emergency-contacts', user?.id],
    enabled: !!user?.id,
  });

  // Share trip mutation
  const shareTripMutation = useMutation({
    mutationFn: async (shareData: any) => {
      return apiRequest('/api/trips/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shareData)
      });
    },
    onSuccess: () => {
      toast({
        title: "Trip Shared Successfully",
        description: "Your contacts can now track your journey.",
      });
    }
  });

  // Add emergency contact mutation
  const addContactMutation = useMutation({
    mutationFn: async (contactData: any) => {
      return apiRequest('/api/emergency-contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          ...contactData
        })
      });
    },
    onSuccess: () => {
      setNewContact({ name: '', phone: '', email: '', relationship: 'family' });
      setShowAddContact(false);
      toast({
        title: "Contact Added",
        description: "Emergency contact has been saved.",
      });
    }
  });

  // Stop sharing mutation
  const stopSharingMutation = useMutation({
    mutationFn: async (contactId: number) => {
      return apiRequest(`/api/trips/share/${contactId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      toast({
        title: "Sharing Stopped",
        description: "Contact is no longer tracking your trip.",
      });
    }
  });

  const handleShareTrip = (contactIds: number[]) => {
    if (!rideId) return;

    shareTripMutation.mutate({
      rideId,
      contactIds,
      method: shareMethod
    });
  };

  const handleQuickShare = () => {
    const shareUrl = `https://afriride.app/track/${shareData?.shareId}`;
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Link Copied",
      description: "Share this link with anyone to track your trip.",
    });
  };

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast({
        title: "Missing Information",
        description: "Please provide at least name and phone number.",
        variant: "destructive"
      });
      return;
    }

    addContactMutation.mutate(newContact);
  };

  const formatPhoneNumber = (phone: string) => {
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
  };

  const mockShareData: TripShareData = {
    shareId: 'track_abc123',
    trackingUrl: 'https://afriride.app/track/abc123',
    estimatedArrival: '7:45 PM',
    pickupLocation: 'Union Buildings, Pretoria',
    dropoffLocation: 'Hatfield Plaza, Pretoria',
    driverName: 'Sipho Mthembu',
    vehicleInfo: 'White Toyota Corolla (GP 123 ABC)',
    sharedWith: shareData?.sharedWith || []
  };

  const data = shareData || mockShareData;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Active Trip Sharing */}
      {isActive && rideId && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Eye className="w-5 h-5 mr-2 text-blue-600" />
              Trip Being Tracked
            </CardTitle>
            <CardDescription>
              Your trip is currently being shared with {data.sharedWith.length} contact(s)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Pickup</p>
                <p className="font-medium">{data.pickupLocation}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Destination</p>
                <p className="font-medium">{data.dropoffLocation}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Driver</p>
                <p className="font-medium">{data.driverName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">ETA</p>
                <p className="font-medium">{data.estimatedArrival}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Input
                value={data.trackingUrl}
                readOnly
                className="flex-1"
              />
              <Button size="sm" onClick={handleQuickShare}>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Currently tracking:</p>
              {data.sharedWith.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div>
                      <p className="font-medium text-blue-800">{contact.name}</p>
                      <p className="text-sm text-blue-600">{formatPhoneNumber(contact.phone)}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => stopSharingMutation.mutate(contact.id)}
                  >
                    <EyeOff className="w-4 h-4 mr-1" />
                    Stop
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Emergency Contacts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" />
            Emergency Contacts
          </CardTitle>
          <CardDescription>
            Quick share your trip with trusted contacts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {emergencyContacts.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No emergency contacts added yet</p>
              <p className="text-sm">Add contacts to quickly share your trips</p>
            </div>
          ) : (
            <div className="space-y-3">
              {emergencyContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{contact.name}</p>
                      <p className="text-sm text-gray-600">{formatPhoneNumber(contact.phone)}</p>
                      <Badge variant="secondary" className="text-xs">
                        {contact.relationship}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {contact.isTracking && (
                      <Badge className="bg-green-100 text-green-800">
                        <Eye className="w-3 h-3 mr-1" />
                        Tracking
                      </Badge>
                    )}
                    <Button
                      size="sm"
                      onClick={() => handleShareTrip([contact.id])}
                      disabled={!isActive || !rideId}
                    >
                      <Share2 className="w-4 h-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Button
            variant="outline"
            onClick={() => setShowAddContact(true)}
            className="w-full"
          >
            <Users className="w-4 h-4 mr-2" />
            Add Emergency Contact
          </Button>
        </CardContent>
      </Card>

      {/* Add Contact Form */}
      {showAddContact && (
        <Card>
          <CardHeader>
            <CardTitle>Add Emergency Contact</CardTitle>
            <CardDescription>
              This person can receive your trip details in emergencies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contact-name">Full Name</Label>
                <Input
                  id="contact-name"
                  value={newContact.name}
                  onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <Label htmlFor="contact-phone">Phone Number</Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  value={newContact.phone}
                  onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+27 11 555 0123"
                />
              </div>
              <div>
                <Label htmlFor="contact-email">Email (Optional)</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={newContact.email}
                  onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="email@example.com"
                />
              </div>
              <div>
                <Label htmlFor="contact-relationship">Relationship</Label>
                <select
                  id="contact-relationship"
                  value={newContact.relationship}
                  onChange={(e) => setNewContact(prev => ({ ...prev, relationship: e.target.value }))}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="family">Family</option>
                  <option value="friend">Friend</option>
                  <option value="colleague">Colleague</option>
                  <option value="partner">Partner</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={handleAddContact}
                disabled={addContactMutation.isPending}
              >
                {addContactMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Add Contact
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAddContact(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Share Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="w-5 h-5 mr-2 text-orange-600" />
            Quick Share
          </CardTitle>
          <CardDescription>
            Share your trip with anyone via link, SMS, or email
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant={shareMethod === 'link' ? 'default' : 'outline'}
              onClick={() => setShareMethod('link')}
              className="flex-1"
            >
              <QrCode className="w-4 h-4 mr-1" />
              Link
            </Button>
            <Button
              size="sm"
              variant={shareMethod === 'sms' ? 'default' : 'outline'}
              onClick={() => setShareMethod('sms')}
              className="flex-1"
            >
              <MessageSquare className="w-4 h-4 mr-1" />
              SMS
            </Button>
            <Button
              size="sm"
              variant={shareMethod === 'email' ? 'default' : 'outline'}
              onClick={() => setShareMethod('email')}
              className="flex-1"
            >
              <Mail className="w-4 h-4 mr-1" />
              Email
            </Button>
          </div>

          {shareMethod === 'link' && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Input
                  value={data.trackingUrl}
                  readOnly
                  className="flex-1"
                />
                <Button onClick={handleQuickShare}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
              </div>
              <p className="text-sm text-gray-600">
                Anyone with this link can track your current trip
              </p>
            </div>
          )}

          {shareMethod !== 'link' && (
            <div className="space-y-3">
              <Input
                placeholder={shareMethod === 'sms' ? 'Enter phone number' : 'Enter email address'}
              />
              <Button className="w-full" disabled={!isActive}>
                Send Trip Details via {shareMethod.toUpperCase()}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety Notice */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 mb-2">Your Safety Matters</p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Your real-time location is shared during active trips</li>
                <li>• Emergency contacts are notified if panic button is pressed</li>
                <li>• Trip details include driver info and vehicle details</li>
                <li>• Sharing stops automatically when trip ends</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}