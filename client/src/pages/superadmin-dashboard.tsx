import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Car, 
  DollarSign, 
  Settings,
  TrendingUp,
  Shield,
  AlertTriangle,
  Crown
} from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeSettingId, setActiveSettingId] = useState<number | null>(null);
  const [settingValue, setSettingValue] = useState("");

  // Check if user is superadmin
  if (!user || user.userType !== "superadmin") {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)' }}
      >
        <Card className="w-96">
          <CardHeader className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle className="text-red-600">Access Denied</CardTitle>
            <CardDescription>
              You don't have superadmin privileges to access this panel.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Fetch all data for superadmin overview
  const { data: users = [] } = useQuery({
    queryKey: ['/api/superadmin/users'],
  });

  const { data: drivers = [] } = useQuery({
    queryKey: ['/api/superadmin/drivers'],
  });

  const { data: rides = [] } = useQuery({
    queryKey: ['/api/superadmin/rides'],
  });

  const { data: rideRates = [] } = useQuery({
    queryKey: ['/api/superadmin/ride-rates'],
  });

  const { data: commissionSettings = [] } = useQuery({
    queryKey: ['/api/superadmin/commission-settings'],
  });

  const { data: appSettings = [] } = useQuery({
    queryKey: ['/api/superadmin/app-settings'],
  });

  // Mutations for updating settings
  const updateRatesMutation = useMutation({
    mutationFn: (data: { rateId: number; updates: any }) =>
      apiRequest(`/api/superadmin/ride-rates/${data.rateId}`, {
        method: 'PATCH',
        body: data.updates
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/ride-rates'] });
      toast({ title: "Success", description: "Ride rates updated successfully" });
    }
  });

  const updateCommissionMutation = useMutation({
    mutationFn: (data: { settingId: number; updates: any }) =>
      apiRequest(`/api/superadmin/commission-settings/${data.settingId}`, {
        method: 'PATCH',
        body: data.updates
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/commission-settings'] });
      toast({ title: "Success", description: "Commission settings updated successfully" });
    }
  });

  const updateAppSettingMutation = useMutation({
    mutationFn: (data: { settingId: number; value: string }) =>
      apiRequest(`/api/superadmin/app-settings/${data.settingId}`, {
        method: 'PATCH',
        body: { value: data.value, updatedBy: user.id }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/app-settings'] });
      toast({ title: "Success", description: "App setting updated successfully" });
      setActiveSettingId(null);
      setSettingValue("");
    }
  });

  const suspendUserMutation = useMutation({
    mutationFn: (userId: number) =>
      apiRequest(`/api/superadmin/users/${userId}/suspend`, {
        method: 'POST'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/users'] });
      toast({ title: "Success", description: "User suspended successfully" });
    }
  });

  // Calculate statistics
  const totalRevenue = rides.reduce((sum: number, ride: any) => 
    sum + parseFloat(ride.fare || 0), 0
  );
  const activeDrivers = drivers.filter((driver: any) => driver.user?.isOnline).length;
  const totalUsers = users.length;
  const completedRides = rides.filter((ride: any) => ride.status === 'completed').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="h-8 w-8 text-orange-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              SuperAdmin Dashboard
            </h1>
            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
              {user.name}
            </Badge>
          </div>
          <p className="text-gray-600">
            Complete control over AfriRide platform settings and operations
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{totalUsers.toLocaleString()}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Drivers</p>
                  <p className="text-2xl font-bold">{activeDrivers}</p>
                </div>
                <Car className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">R{totalRevenue.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed Rides</p>
                  <p className="text-2xl font-bold">{completedRides.toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="rates" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="rates">Ride Rates</TabsTrigger>
            <TabsTrigger value="commission">Commission</TabsTrigger>
            <TabsTrigger value="settings">App Settings</TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Ride Rates Management */}
          <TabsContent value="rates">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Ride Rate Management
                </CardTitle>
                <CardDescription>
                  Control pricing for different ride types across the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rideRates.map((rate: any) => (
                    <div key={rate.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold capitalize">{rate.rideType} Ride</h3>
                        <Badge variant={rate.isActive ? "default" : "secondary"}>
                          {rate.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Base Rate:</span>
                          <p className="font-medium">R{rate.baseRate}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Per KM:</span>
                          <p className="font-medium">R{rate.perKmRate}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Per Minute:</span>
                          <p className="font-medium">R{rate.perMinuteRate}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Minimum:</span>
                          <p className="font-medium">R{rate.minimumFare}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            const baseRate = prompt("New base rate:", rate.baseRate);
                            if (baseRate) {
                              updateRatesMutation.mutate({
                                rateId: rate.id,
                                updates: { baseRate }
                              });
                            }
                          }}
                        >
                          Update Base Rate
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            const perKmRate = prompt("New per KM rate:", rate.perKmRate);
                            if (perKmRate) {
                              updateRatesMutation.mutate({
                                rateId: rate.id,
                                updates: { perKmRate }
                              });
                            }
                          }}
                        >
                          Update Per KM
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Commission Settings */}
          <TabsContent value="commission">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Commission Settings
                </CardTitle>
                <CardDescription>
                  Manage commission rates for drivers and fleet owners
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {commissionSettings.map((setting: any) => (
                    <div key={setting.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold capitalize">{setting.userType} Commission</h3>
                        <Badge variant={setting.isActive ? "default" : "secondary"}>
                          {setting.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-muted-foreground">Type:</span>
                          <p className="font-medium capitalize">{setting.commissionType}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Value:</span>
                          <p className="font-medium">
                            {setting.commissionType === 'percentage' ? `${setting.commissionValue}%` : `R${setting.commissionValue}`}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{setting.description}</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="mt-3"
                        onClick={() => {
                          const value = prompt("New commission value:", setting.commissionValue);
                          if (value) {
                            updateCommissionMutation.mutate({
                              settingId: setting.id,
                              updates: { commissionValue: value }
                            });
                          }
                        }}
                      >
                        Update Commission
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* App Settings */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Application Settings
                </CardTitle>
                <CardDescription>
                  Configure core application features and behaviors
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {appSettings.map((setting: any) => (
                    <div key={setting.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{setting.settingKey.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</h3>
                        <Badge variant="outline">{setting.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{setting.description}</p>
                      
                      {activeSettingId === setting.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={settingValue}
                            onChange={(e) => setSettingValue(e.target.value)}
                            placeholder={setting.settingValue}
                          />
                          <Button
                            size="sm"
                            onClick={() => {
                              updateAppSettingMutation.mutate({
                                settingId: setting.id,
                                value: settingValue
                              });
                            }}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setActiveSettingId(null);
                              setSettingValue("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{setting.settingValue}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setActiveSettingId(setting.id);
                              setSettingValue(setting.settingValue);
                            }}
                          >
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  User Management
                </CardTitle>
                <CardDescription>
                  Manage users, drivers, and administrators across the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.slice(0, 10).map((userData: any) => (
                    <div key={userData.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{userData.name}</h3>
                          <p className="text-sm text-muted-foreground">{userData.email}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline">{userData.userType}</Badge>
                            <Badge variant={userData.isOnline ? "default" : "secondary"}>
                              {userData.isOnline ? "Online" : "Offline"}
                            </Badge>
                            {userData.isSuperAdmin && (
                              <Badge className="bg-orange-100 text-orange-800">SuperAdmin</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => suspendUserMutation.mutate(userData.id)}
                          >
                            Suspend
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Platform Analytics</CardTitle>
                <CardDescription>
                  Key performance metrics and insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">Revenue Breakdown</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Gross Revenue:</span>
                        <span className="font-medium">R{totalRevenue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Commission (15%):</span>
                        <span className="font-medium">R{(totalRevenue * 0.15).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-green-600">
                        <span>Net Platform Revenue:</span>
                        <span className="font-medium">R{(totalRevenue * 0.15).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">User Statistics</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Passengers:</span>
                        <span className="font-medium">{users.filter((u: any) => u.userType === 'passenger').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Drivers:</span>
                        <span className="font-medium">{users.filter((u: any) => u.userType === 'driver').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Now:</span>
                        <span className="font-medium">{users.filter((u: any) => u.isOnline).length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}