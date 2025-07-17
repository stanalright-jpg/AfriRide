import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Car, Clock, Phone, Mail } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

interface QuickUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  userType: 'passenger' | 'driver';
  lastLogin: string;
  verified?: boolean;
  rating?: number;
  totalRides?: number;
}

export default function QuickLogin() {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<QuickUser | null>(null);
  const [phoneSearch, setPhoneSearch] = useState("");

  // Fetch recent users for quick login
  const { data: recentUsers, isLoading } = useQuery<QuickUser[]>({
    queryKey: ['/api/auth/recent-users'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Search users by phone
  const { data: searchResults } = useQuery<QuickUser[]>({
    queryKey: ['/api/auth/search-users', phoneSearch],
    enabled: phoneSearch.length >= 3,
  });

  // Quick login mutation
  const quickLoginMutation = useMutation({
    mutationFn: async (userId: number) => {
      const response = await apiRequest('/api/auth/quick-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      return response;
    },
    onSuccess: (data) => {
      setUser(data.user);
      toast({
        title: "Welcome back!",
        description: `Logged in as ${data.user.name}`,
      });
      
      if (data.user.userType === "passenger") {
        setLocation("/passenger");
      } else {
        setLocation("/driver");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Unable to log in",
        variant: "destructive",
      });
    },
  });

  const handleQuickLogin = (user: QuickUser) => {
    setSelectedUser(user);
    quickLoginMutation.mutate(user.id);
  };

  const displayUsers = searchResults || recentUsers || [];

  const formatLastLogin = (lastLogin: string) => {
    const date = new Date(lastLogin);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return "Yesterday";
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-400 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-400 p-4">
      {/* Header with logo */}
      <div className="text-center mb-8 pt-8">
        <div className="w-20 h-20 mx-auto mb-4">
          <img 
            src={logoImage} 
            alt="AfriRide Logo" 
            className="w-full h-full object-contain drop-shadow-lg"
          />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome Back to AfriRide</h1>
        <p className="text-white/90">Quick login for registered users</p>
      </div>

      {/* Search by phone */}
      <div className="max-w-md mx-auto mb-8">
        <Card className="shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Phone className="w-5 h-5 mr-2 text-orange-500" />
              Find Your Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="tel"
              placeholder="Enter your phone number"
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              className="text-center text-lg"
            />
            <p className="text-sm text-gray-500 mt-2 text-center">
              Type at least 3 digits to search
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick login options */}
      <div className="max-w-lg mx-auto space-y-4">
        {displayUsers.length === 0 ? (
          <Card className="text-center py-8">
            <CardContent>
              <p className="text-gray-500 mb-4">No recent users found</p>
              <Button 
                onClick={() => setLocation("/auth")}
                className="bg-orange-500 hover:bg-orange-600"
              >
                Go to Full Login
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center mb-4">
              <h2 className="text-white text-xl font-semibold">
                {phoneSearch ? 'Search Results' : 'Recent Users'}
              </h2>
            </div>
            
            {displayUsers.map((user) => (
              <Card 
                key={user.id} 
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-102 ${
                  selectedUser?.id === user.id ? 'ring-2 ring-orange-400' : ''
                }`}
                onClick={() => handleQuickLogin(user)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                      user.userType === 'driver' ? 'bg-green-500' : 'bg-blue-500'
                    }`}>
                      {user.userType === 'driver' ? <Car className="w-6 h-6" /> : <User className="w-6 h-6" />}
                    </div>
                    
                    {/* User info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{user.name}</h3>
                        <Badge variant={user.userType === 'driver' ? 'default' : 'secondary'}>
                          {user.userType}
                        </Badge>
                        {user.verified && (
                          <Badge className="bg-green-100 text-green-800">
                            ✓ Verified
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Phone className="w-3 h-3 mr-1" />
                          {user.phone}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatLastLogin(user.lastLogin)}
                        </span>
                      </div>
                      
                      {user.userType === 'driver' && user.rating && (
                        <div className="flex items-center mt-1 text-sm text-gray-600">
                          <span className="text-yellow-500 mr-1">⭐</span>
                          <span>{user.rating}/5</span>
                          {user.totalRides && (
                            <span className="ml-2">({user.totalRides} rides)</span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Loading indicator */}
                    {quickLoginMutation.isPending && selectedUser?.id === user.id && (
                      <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>

      {/* Footer actions */}
      <div className="max-w-md mx-auto mt-12 space-y-4">
        <Button
          onClick={() => setLocation("/auth")}
          variant="outline"
          className="w-full bg-white/20 text-white border-white/30 hover:bg-white/30"
        >
          Full Login / Register
        </Button>
        
        <Button
          onClick={() => setLocation("/")}
          variant="ghost"
          className="w-full text-white hover:bg-white/20"
        >
          Back to Welcome
        </Button>
      </div>
    </div>
  );
}