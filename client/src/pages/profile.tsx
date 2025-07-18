import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, User, Phone, Mail, MapPin, Car, Shield, Settings, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className={`${user?.role === "driver" ? "bg-amber-800" : "bg-orange-500"} text-white px-6 py-4 shadow-lg`}>
        <div className="flex items-center justify-between">
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setLocation(user?.role === "driver" ? "/driver" : "/passenger")}
            className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30"
          >
            <ArrowLeft className="text-white w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">{t("profile")}</h1>
          <div className="w-10 h-10"></div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="px-6 py-6">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                <User className="text-orange-500 w-8 h-8" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-800">{user?.name || "John Doe"}</h2>
                <p className="text-gray-500 capitalize">{user?.role || "passenger"}</p>
                <div className="flex items-center mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-sm text-green-600">Active</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Phone className="w-5 h-5 mr-2" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{user?.email || "john.doe@example.com"}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{user?.phone || "+27 82 123 4567"}</p>
              </div>
            </div>
            {user?.gender && (
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Gender</p>
                  <p className="font-medium capitalize">{user.gender.replace('_', ' ')}</p>
                  {user.gender === 'female' && user.userType === 'driver' && (
                    <p className="text-xs text-pink-600">✓ Eligible for ladies-only rides</p>
                  )}
                </div>
              </div>
            )}
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="font-medium">Pretoria, South Africa</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Driver Info (if driver) */}
        {user?.role === "driver" && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Car className="w-5 h-5 mr-2" />
                Vehicle Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Make & Model</p>
                  <p className="font-medium">{user?.vehicleInfo?.make} {user?.vehicleInfo?.model}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">License Plate</p>
                  <p className="font-medium">{user?.vehicleInfo?.licensePlate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Color</p>
                  <p className="font-medium">{user?.vehicleInfo?.color}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Year</p>
                  <p className="font-medium">{user?.vehicleInfo?.year}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="space-y-4 mb-20">
          <Button 
            variant="outline" 
            className="w-full justify-start h-14"
            onClick={() => setLocation("/settings")}
          >
            <Settings className="w-5 h-5 mr-3" />
            Settings & Preferences
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start h-14"
            onClick={() => setLocation("/safety")}
          >
            <Shield className="w-5 h-5 mr-3" />
            Safety & Security
          </Button>

          <Button 
            variant="destructive" 
            className="w-full justify-start h-14"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}