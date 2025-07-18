import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { UserCircle, User, Car } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/simple-context";
import { useLanguage } from "@/contexts/simple-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

type UserType = "passenger" | "driver";
type AuthMode = "login" | "register" | "forgot-password";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const [userType, setUserType] = useState<UserType>("passenger");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    gender: "",
    vehicleRegistration: "",
    vehicleModel: "",
    vehicleColor: "",
    licenseNumber: "",
    femaleOnlyRides: false,
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: (data) => {
      setUser(data.user);
      toast({
        title: "Welcome back!",
        description: "Successfully logged in.",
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
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: { email: string }) => {
      const response = await apiRequest("POST", "/api/auth/forgot-password", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Reset email sent!",
        description: "Check your email for password reset instructions.",
      });
      setAuthMode("login");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send reset email",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (data) => {
      setUser(data.user);
      toast({
        title: "Account created!",
        description: "Welcome to AfriRide.",
      });
      
      if (data.user.userType === "passenger") {
        setLocation("/passenger");
      } else {
        setLocation("/driver");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Unable to create account",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (authMode === "login") {
      loginMutation.mutate({
        email: formData.email,
        password: formData.password,
      });
    } else if (authMode === "forgot-password") {
      forgotPasswordMutation.mutate({
        email: formData.email,
      });
    } else {
      const registerData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        userType,
        gender: formData.gender,
        ...(userType === "driver" && {
          vehicleRegistration: formData.vehicleRegistration,
          vehicleModel: formData.vehicleModel,
          vehicleColor: formData.vehicleColor,
          licenseNumber: formData.licenseNumber,
        }),
      };
      registerMutation.mutate(registerData);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === "femaleOnlyRides") {
      setFormData(prev => ({ ...prev, [field]: value === "true" }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg p-2">
            <img 
              src={logoImage} 
              alt="AfriRide Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Join AfriRide</h1>
          <p className="text-gray-600">Create your account to get started</p>
        </div>

        {/* User Type Selection - only show for register mode */}
        {authMode === "register" && (
          <div className="max-w-md mx-auto mb-8">
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant={userType === "passenger" ? "default" : "outline"}
                onClick={() => setUserType("passenger")}
                className={`p-4 h-auto text-center border-2 ${
                  userType === "passenger" 
                    ? "bg-orange-500 text-white border-orange-500" 
                    : "bg-white text-orange-500 border-orange-500 hover:bg-orange-50"
                }`}
              >
                <div>
                  <User className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">{t("passenger")}</p>
                  <p className="text-sm opacity-90">{t("bookRides")}</p>
                </div>
              </Button>
              <Button
                variant={userType === "driver" ? "default" : "outline"}
                onClick={() => setUserType("driver")}
                className={`p-4 h-auto text-center border-2 ${
                  userType === "driver" 
                    ? "bg-orange-500 text-white border-orange-500" 
                    : "bg-white text-orange-500 border-orange-500 hover:bg-orange-50"
                }`}
              >
                <div>
                  <Car className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">{t("driver")}</p>
                  <p className="text-sm opacity-90">{t("earnMoney")}</p>
                </div>
              </Button>
            </div>
          </div>
        )}

        {/* Auth Form */}
        <div className="max-w-md mx-auto">
          <Card className="shadow-xl">
            <CardContent className="p-6">
              {/* Tab Switcher - only show login/register tabs */}
              {authMode !== "forgot-password" && (
                <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
                  <Button
                    variant={authMode === "login" ? "default" : "ghost"}
                    onClick={() => setAuthMode("login")}
                    className={`flex-1 py-2 text-center rounded-md text-sm font-medium ${
                      authMode === "login" 
                        ? "bg-white text-orange-500 shadow-sm" 
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                  >
                    {t("login")}
                  </Button>
                  <Button
                    variant={authMode === "register" ? "default" : "ghost"}
                    onClick={() => setAuthMode("register")}
                    className={`flex-1 py-2 text-center rounded-md text-sm font-medium ${
                      authMode === "register" 
                        ? "bg-white text-orange-500 shadow-sm" 
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                  >
                    {t("register")}
                  </Button>
                </div>
              )}

              {/* Forgot Password Header */}
              {authMode === "forgot-password" && (
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">Reset Password</h2>
                  <p className="text-gray-600 text-sm">Enter your email to receive reset instructions</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === "register" && (
                  <>
                    <div>
                      <Label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        {t("fullName")}
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="Enter full name"
                        required
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-2">
                        Gender
                      </Label>
                      <select 
                        id="gender"
                        className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        value={formData.gender}
                        onChange={(e) => handleInputChange("gender", e.target.value)}
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="other">Other</option>
                        <option value="prefer_not_to_say">Prefer not to say</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    {t("phoneNumber")}
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 text-sm">+27</span>
                    </div>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="81 234 5678"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {authMode === "register" && (
                  <div>
                    <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      {t("email")}
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                )}

                {(authMode === "login" || authMode === "forgot-password") && (
                  <div>
                    <Label htmlFor="email-login" className="block text-sm font-medium text-gray-700 mb-2">
                      {t("email")}
                    </Label>
                    <Input
                      id="email-login"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                )}

                {authMode !== "forgot-password" && (
                  <div>
                    <Label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      {t("password")}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      placeholder={authMode === "login" ? "Enter your password" : "Create password"}
                      required
                    />
                  </div>
                )}

                {authMode === "register" && userType === "driver" && (
                  <>
                    <div>
                      <Label htmlFor="vehicleRegistration" className="block text-sm font-medium text-gray-700 mb-2">
                        {t("vehicleRegistration")}
                      </Label>
                      <Input
                        id="vehicleRegistration"
                        type="text"
                        value={formData.vehicleRegistration}
                        onChange={(e) => handleInputChange("vehicleRegistration", e.target.value)}
                        placeholder="KXX XXXF"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="vehicleModel" className="block text-sm font-medium text-gray-700 mb-2">
                        {t("vehicleModel")}
                      </Label>
                      <Input
                        id="vehicleModel"
                        type="text"
                        value={formData.vehicleModel}
                        onChange={(e) => handleInputChange("vehicleModel", e.target.value)}
                        placeholder="e.g., Toyota Vitz"
                        required
                      />
                    </div>

                    {/* Female-Only Rides Option for Female Drivers */}
                    {formData.gender === "female" && (
                      <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <input
                            type="checkbox"
                            id="femaleOnlyRides"
                            checked={formData.femaleOnlyRides}
                            onChange={(e) => handleInputChange("femaleOnlyRides", e.target.checked.toString())}
                            className="mt-1 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                          />
                          <div className="flex-1">
                            <Label htmlFor="femaleOnlyRides" className="text-sm font-medium text-gray-900 cursor-pointer">
                              🚺 Offer Female-Only Rides
                            </Label>
                            <p className="text-xs text-gray-600 mt-1">
                              Enable this to accept ride requests from female passengers only. This provides a safer and more comfortable experience for women.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
                  disabled={loginMutation.isPending || registerMutation.isPending || forgotPasswordMutation.isPending}
                >
                  {authMode === "login" && "Sign In"}
                  {authMode === "register" && "Create Account"}
                  {authMode === "forgot-password" && "Send Reset Email"}
                </Button>

                {/* Forgot Password Link */}
                {authMode === "login" && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => setAuthMode("forgot-password")}
                      className="text-orange-500 hover:text-orange-600 text-sm underline"
                    >
                      Forgot your password?
                    </button>
                  </div>
                )}

                {/* Back to Login Link */}
                {authMode === "forgot-password" && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className="text-orange-500 hover:text-orange-600 text-sm underline"
                    >
                      Back to login
                    </button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
