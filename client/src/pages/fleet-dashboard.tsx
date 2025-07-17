import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Truck,
  Users,
  DollarSign,
  TrendingUp,
  Car,
  Plus,
  Eye,
  Calendar,
  BarChart3,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FleetStats {
  totalVehicles: number;
  activeVehicles: number;
  totalDrivers: number;
  activeDrivers: number;
  monthlyRevenue: number;
  dailyRevenue: number;
  totalRides: number;
  averageUtilization: number;
}

interface FleetVehicle {
  id: number;
  registration: string;
  make: string;
  model: string;
  year: number;
  color: string;
  driverName?: string;
  status: 'available' | 'assigned' | 'maintenance' | 'offline';
  dailyRevenue: number;
  totalRides: number;
  lastActive: string;
}

export default function FleetDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("overview");

  // Fetch fleet statistics
  const { data: fleetStats, isLoading: statsLoading } = useQuery<FleetStats>({
    queryKey: ['/api/fleet/stats', user?.id],
    enabled: !!user?.id,
  });

  // Fetch fleet vehicles
  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery<FleetVehicle[]>({
    queryKey: ['/api/fleet/vehicles', user?.id],
    enabled: !!user?.id,
  });

  const getStatusBadge = (status: string) => {
    const colors = {
      'available': 'bg-green-100 text-green-800',
      'assigned': 'bg-blue-100 text-blue-800',
      'maintenance': 'bg-yellow-100 text-yellow-800',
      'offline': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="w-4 h-4" />;
      case 'assigned': return <Car className="w-4 h-4" />;
      case 'maintenance': return <AlertCircle className="w-4 h-4" />;
      case 'offline': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (statsLoading || vehiclesLoading) {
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
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Fleet Management</h1>
              <p className="text-orange-100">Manage your vehicle fleet and drivers</p>
            </div>
            <div className="text-right">
              <p className="text-orange-100 text-sm">Monthly Revenue</p>
              <p className="text-3xl font-bold">R{fleetStats?.monthlyRevenue?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Vehicles</p>
                  <p className="text-2xl font-bold">{fleetStats?.totalVehicles || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Car className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Vehicles</p>
                  <p className="text-2xl font-bold">{fleetStats?.activeVehicles || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Drivers</p>
                  <p className="text-2xl font-bold">{fleetStats?.activeDrivers || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Utilization</p>
                  <p className="text-2xl font-bold">{fleetStats?.averageUtilization || 0}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="drivers">Drivers</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Revenue Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                    Today's Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">
                    R{fleetStats?.dailyRevenue?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    From {fleetStats?.totalRides || 0} rides completed today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Fleet Utilization</span>
                      <span className="font-semibold">{fleetStats?.averageUtilization || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Average Revenue/Vehicle</span>
                      <span className="font-semibold">
                        R{fleetStats?.totalVehicles ? (fleetStats.dailyRevenue / fleetStats.totalVehicles).toFixed(2) : '0.00'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Driver Assignment Rate</span>
                      <span className="font-semibold">
                        {fleetStats?.totalVehicles ? Math.round((fleetStats.activeDrivers / fleetStats.totalVehicles) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your fleet efficiently</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button className="h-auto py-4 flex-col space-y-2">
                    <Plus className="w-6 h-6" />
                    <span>Add Vehicle</span>
                  </Button>
                  <Button variant="outline" className="h-auto py-4 flex-col space-y-2">
                    <Users className="w-6 h-6" />
                    <span>Manage Drivers</span>
                  </Button>
                  <Button variant="outline" className="h-auto py-4 flex-col space-y-2">
                    <Calendar className="w-6 h-6" />
                    <span>Schedule Maintenance</span>
                  </Button>
                  <Button variant="outline" className="h-auto py-4 flex-col space-y-2">
                    <BarChart3 className="w-6 h-6" />
                    <span>View Reports</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vehicles" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Fleet Vehicles</CardTitle>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Vehicle
                  </Button>
                </div>
                <CardDescription>
                  Manage your vehicle inventory and assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vehicles.map((vehicle) => (
                    <div key={vehicle.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-medium text-gray-900">
                              {vehicle.make} {vehicle.model} ({vehicle.year})
                            </h4>
                            <Badge className={getStatusBadge(vehicle.status)}>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(vehicle.status)}
                                <span>{vehicle.status}</span>
                              </div>
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Registration</p>
                              <p className="font-semibold">{vehicle.registration}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Driver</p>
                              <p className="font-semibold">{vehicle.driverName || 'Unassigned'}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Daily Revenue</p>
                              <p className="font-semibold text-green-600">R{vehicle.dailyRevenue.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Total Rides</p>
                              <p className="font-semibold">{vehicle.totalRides}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                          <Button size="sm" variant="outline">
                            <Settings className="w-4 h-4 mr-1" />
                            Manage
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drivers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Driver Management</CardTitle>
                <CardDescription>
                  Monitor driver performance and assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Driver management features coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Fleet Analytics</CardTitle>
                <CardDescription>
                  Detailed insights into your fleet performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Advanced analytics dashboard coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}