import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  CreditCard, 
  Star, 
  Check, 
  Clock, 
  Users, 
  Shield,
  Zap,
  Gift,
  Crown,
  GraduationCap
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SubscriptionPackage {
  id: number;
  name: string;
  description: string;
  packageType: 'weekly' | 'monthly' | 'scholar_weekly' | 'scholar_monthly';
  rideType: string;
  rideCount?: number;
  price: number;
  discountPercentage: number;
  validityDays: number;
  features: string[];
  isPopular?: boolean;
  originalPrice: number;
}

const packageFeatures = {
  standard: [
    "Standard rides across the city",
    "Real-time tracking",
    "24/7 customer support",
    "Mobile app access"
  ],
  premium: [
    "Luxury vehicle rides",
    "Priority booking",
    "Professional drivers",
    "Real-time tracking",
    "24/7 premium support",
    "Complimentary refreshments"
  ],
  ladies_only: [
    "Female drivers only",
    "Enhanced safety features",
    "Real-time tracking",
    "Emergency support",
    "Safe pickup locations",
    "Gender verification"
  ],
  scholar: [
    "Shared rides to school",
    "Fixed pickup points",
    "Verified safe drivers",
    "Parent notifications",
    "Group coordination",
    "Educational discounts"
  ]
};

export default function SubscriptionPackages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("weekly");

  // Fetch available packages
  const { data: packages = [], isLoading } = useQuery<SubscriptionPackage[]>({
    queryKey: ['/api/subscription-packages'],
  });

  // Fetch user's active subscriptions
  const { data: activeSubscriptions = [] } = useQuery({
    queryKey: ['/api/subscriptions/active', user?.id],
    enabled: !!user?.id,
  });

  // Purchase package mutation
  const purchasePackageMutation = useMutation({
    mutationFn: async (packageId: number) => {
      const response = await apiRequest('POST', '/api/subscriptions/purchase', {
        packageId,
        userId: user?.id
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Package Purchased!",
        description: "Your subscription package has been activated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscriptions/active'] });
    },
    onError: () => {
      toast({
        title: "Purchase Failed",
        description: "Unable to complete package purchase. Please try again.",
        variant: "destructive",
      });
    },
  });

  const weeklyPackages = packages.filter(p => p.packageType === 'weekly');
  const monthlyPackages = packages.filter(p => p.packageType === 'monthly');
  const scholarWeeklyPackages = packages.filter(p => p.packageType === 'scholar_weekly');
  const scholarMonthlyPackages = packages.filter(p => p.packageType === 'scholar_monthly');

  const getPackageIcon = (rideType: string) => {
    switch (rideType) {
      case 'premium': return <Crown className="w-6 h-6 text-purple-600" />;
      case 'ladies_only': return <Shield className="w-6 h-6 text-pink-600" />;
      case 'scholar': return <GraduationCap className="w-6 h-6 text-blue-600" />;
      default: return <Zap className="w-6 h-6 text-orange-600" />;
    }
  };

  const getPackageColor = (rideType: string) => {
    switch (rideType) {
      case 'premium': return 'from-purple-500 to-purple-700';
      case 'ladies_only': return 'from-pink-500 to-pink-700';
      case 'scholar': return 'from-blue-500 to-blue-700';
      default: return 'from-orange-500 to-orange-700';
    }
  };

  const PackageCard = ({ pkg }: { pkg: SubscriptionPackage }) => {
    const isActive = activeSubscriptions.some((sub: any) => sub.packageId === pkg.id);
    
    return (
      <Card className={`relative shadow-lg hover:shadow-xl transition-all duration-300 ${
        pkg.isPopular ? 'ring-2 ring-orange-500 scale-105' : ''
      } ${isActive ? 'opacity-60' : ''}`}>
        {pkg.isPopular && (
          <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-orange-500">
            Most Popular
          </Badge>
        )}
        
        <CardHeader className={`bg-gradient-to-r ${getPackageColor(pkg.rideType)} text-white rounded-t-lg`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getPackageIcon(pkg.rideType)}
              <CardTitle className="text-xl">{pkg.name}</CardTitle>
            </div>
            {pkg.discountPercentage > 0 && (
              <Badge variant="secondary" className="bg-white/20 text-white">
                {pkg.discountPercentage}% OFF
              </Badge>
            )}
          </div>
          <p className="text-white/90 text-sm">{pkg.description}</p>
        </CardHeader>

        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <span className="text-3xl font-bold text-gray-800">R{pkg.price}</span>
              {pkg.originalPrice > pkg.price && (
                <span className="text-lg text-gray-400 line-through">R{pkg.originalPrice}</span>
              )}
            </div>
            <p className="text-gray-600">
              {pkg.rideCount ? `${pkg.rideCount} rides` : 'Unlimited rides'} • {pkg.validityDays} days
            </p>
          </div>

          <div className="space-y-3 mb-6">
            {packageFeatures[pkg.rideType as keyof typeof packageFeatures]?.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={() => purchasePackageMutation.mutate(pkg.id)}
            disabled={isActive || purchasePackageMutation.isPending}
            className={`w-full ${
              isActive 
                ? 'bg-gray-400 cursor-not-allowed' 
                : `bg-gradient-to-r ${getPackageColor(pkg.rideType)} hover:opacity-90`
            }`}
          >
            {isActive ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Active Subscription
              </>
            ) : purchasePackageMutation.isPending ? (
              'Processing...'
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Package
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading subscription packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-600 text-white px-6 py-8">
        <div className="flex items-center mb-4">
          <Calendar className="w-8 h-8 mr-3" />
          <h1 className="text-2xl font-bold">Subscription Packages</h1>
        </div>
        <p className="text-orange-100">
          Save money with our weekly and monthly ride packages. Choose the plan that fits your lifestyle!
        </p>
      </div>

      {/* Package Tabs */}
      <div className="px-6 py-6">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="weekly" className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Weekly</span>
            </TabsTrigger>
            <TabsTrigger value="monthly" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Monthly</span>
            </TabsTrigger>
            <TabsTrigger value="scholar-weekly" className="flex items-center space-x-2">
              <GraduationCap className="w-4 h-4" />
              <span>Scholar W</span>
            </TabsTrigger>
            <TabsTrigger value="scholar-monthly" className="flex items-center space-x-2">
              <GraduationCap className="w-4 h-4" />
              <span>Scholar M</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {weeklyPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {monthlyPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="scholar-weekly" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {scholarWeeklyPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="scholar-monthly" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {scholarMonthlyPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Benefits Section */}
        <div className="mt-12 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Gift className="w-5 h-5 mr-2 text-orange-500" />
            Why Choose Subscription Packages?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Save Money</h3>
              <p className="text-gray-600 text-sm">Get up to 30% discount compared to individual ride pricing</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Convenience</h3>
              <p className="text-gray-600 text-sm">No need to worry about payment for each ride</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Crown className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Priority Access</h3>
              <p className="text-gray-600 text-sm">Get priority booking and faster ride matching</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}