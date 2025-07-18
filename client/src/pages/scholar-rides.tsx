import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  GraduationCap, 
  MapPin, 
  Clock, 
  Users, 
  Calendar,
  Star,
  Search,
  Filter,
  ChevronRight,
  School,
  Bus
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ScholarRideGroup {
  id: number;
  schoolName: string;
  schoolArea: string;
  route: string;
  pickupPoints: Array<{
    location: string;
    time: string;
    lat: number;
    lng: number;
  }>;
  capacity: number;
  currentOccupancy: number;
  scheduleType: 'morning' | 'afternoon' | 'both';
  monthlyPrice: number;
  driverName?: string;
  driverRating?: number;
}

export default function ScholarRides() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedArea, setSelectedArea] = useState("all");
  const [selectedSchedule, setSelectedSchedule] = useState("all");

  // Fetch available scholar ride groups
  const { data: scholarGroups = [], isLoading } = useQuery<ScholarRideGroup[]>({
    queryKey: ['/api/scholar-rides/groups'],
  });

  // Fetch user's current subscriptions
  const { data: userSubscriptions = [] } = useQuery({
    queryKey: ['/api/subscriptions/user', user?.id],
    enabled: !!user?.id,
  });

  // Join scholar ride group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async ({ groupId, pickupPointIndex }: { groupId: number; pickupPointIndex: number }) => {
      const response = await apiRequest('POST', '/api/scholar-rides/join', {
        groupId,
        studentId: user?.id,
        pickupPointIndex
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Joined Scholar Group!",
        description: "You've successfully joined the scholar ride group. Check your subscriptions for details.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/scholar-rides/groups'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subscriptions/user'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to join scholar group. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredGroups = scholarGroups.filter(group => {
    const matchesSearch = group.schoolName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.schoolArea.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.route.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesArea = selectedArea === "all" || group.schoolArea === selectedArea;
    const matchesSchedule = selectedSchedule === "all" || group.scheduleType === selectedSchedule || group.scheduleType === "both";
    
    return matchesSearch && matchesArea && matchesSchedule;
  });

  const availableAreas = [...new Set(scholarGroups.map(group => group.schoolArea))];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading scholar rides...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-8">
        <div className="flex items-center mb-4">
          <GraduationCap className="w-8 h-8 mr-3" />
          <h1 className="text-2xl font-bold">Scholar Rides</h1>
        </div>
        <p className="text-blue-100">
          Safe, affordable shared rides to school. Join other students from your area!
        </p>
      </div>

      {/* Search and Filters */}
      <div className="px-6 py-6 bg-white shadow-sm">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by school name, area, or route..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="area-filter">Area</Label>
              <Select value={selectedArea} onValueChange={setSelectedArea}>
                <SelectTrigger>
                  <SelectValue placeholder="Select area" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Areas</SelectItem>
                  {availableAreas.map(area => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="schedule-filter">Schedule</Label>
              <Select value={selectedSchedule} onValueChange={setSelectedSchedule}>
                <SelectTrigger>
                  <SelectValue placeholder="Select schedule" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Schedules</SelectItem>
                  <SelectItem value="morning">Morning Only</SelectItem>
                  <SelectItem value="afternoon">Afternoon Only</SelectItem>
                  <SelectItem value="both">Both Ways</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Scholar Ride Groups */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Available Groups</h2>
          <Badge variant="secondary">{filteredGroups.length} groups</Badge>
        </div>

        <div className="space-y-4">
          {filteredGroups.map((group) => (
            <Card key={group.id} className="shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <School className="w-5 h-5 text-blue-600 mr-2" />
                      <h3 className="font-semibold text-gray-800">{group.schoolName}</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{group.schoolArea}</p>
                    <p className="text-sm text-gray-700">{group.route}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">R{group.monthlyPrice}</p>
                    <p className="text-xs text-gray-500">per month</p>
                  </div>
                </div>

                {/* Schedule and Capacity */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600 capitalize">{group.scheduleType}</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">
                      {group.currentOccupancy}/{group.capacity} students
                    </span>
                  </div>
                </div>

                {/* Driver Info */}
                {group.driverName && (
                  <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-lg">
                    <Bus className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-700 mr-2">{group.driverName}</span>
                    {group.driverRating && (
                      <div className="flex items-center">
                        <Star className="w-3 h-3 text-yellow-400 mr-1" />
                        <span className="text-xs text-gray-600">{group.driverRating}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Pickup Points */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Pickup Points:</p>
                  <div className="space-y-1">
                    {group.pickupPoints.slice(0, 2).map((point, index) => (
                      <div key={index} className="flex items-center text-xs text-gray-600">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span className="mr-2">{point.location}</span>
                        <Clock className="w-3 h-3 mr-1" />
                        <span>{point.time}</span>
                      </div>
                    ))}
                    {group.pickupPoints.length > 2 && (
                      <p className="text-xs text-gray-500">
                        +{group.pickupPoints.length - 2} more stops
                      </p>
                    )}
                  </div>
                </div>

                {/* Join Button */}
                <Button
                  onClick={() => {
                    // For now, join with first pickup point. In real app, show pickup point selection
                    joinGroupMutation.mutate({ groupId: group.id, pickupPointIndex: 0 });
                  }}
                  disabled={group.currentOccupancy >= group.capacity || joinGroupMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {group.currentOccupancy >= group.capacity ? "Group Full" : "Join Group"}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredGroups.length === 0 && (
          <div className="text-center py-12">
            <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No Scholar Groups Found</h3>
            <p className="text-gray-500 mb-4">
              No scholar ride groups match your search criteria.
            </p>
            <Button 
              onClick={() => {
                setSearchTerm("");
                setSelectedArea("all");
                setSelectedSchedule("all");
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}