import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Gift, 
  Target,
  Calendar,
  Star,
  Clock,
  Award,
  Phone,
  Share2,
  Wallet
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface EarningsData {
  totalEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  rideCount: number;
  avgRating: number;
  bonuses: number;
  referralEarnings: number;
}

interface Incentive {
  id: number;
  title: string;
  description: string;
  reward: number;
  progress: number;
  target: number;
  deadline: string;
  isCompleted: boolean;
}

export default function DriverEarnings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [referralPhone, setReferralPhone] = useState("");

  // Fetch driver earnings data
  const { data: earningsData, isLoading: earningsLoading } = useQuery<EarningsData>({
    queryKey: ['/api/driver/earnings', user?.id],
    enabled: !!user?.id,
  });

  // Fetch active incentives
  const { data: incentives = [], isLoading: incentivesLoading } = useQuery<Incentive[]>({
    queryKey: ['/api/driver/incentives', user?.id],
    enabled: !!user?.id,
  });

  // Refer driver mutation
  const referDriverMutation = useMutation({
    mutationFn: async (phone: string) => {
      return apiRequest('/api/driver/refer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
    },
    onSuccess: () => {
      toast({
        title: "Referral Sent!",
        description: "Your referral has been sent. You'll earn R50 when they complete their first 5 rides.",
      });
      setReferralPhone("");
      queryClient.invalidateQueries({ queryKey: ['/api/driver/earnings'] });
    },
    onError: () => {
      toast({
        title: "Referral Failed",
        description: "Please check the phone number and try again.",
        variant: "destructive",
      });
    }
  });

  const handleRefer = () => {
    if (referralPhone.length >= 10) {
      referDriverMutation.mutate(referralPhone);
    }
  };

  if (earningsLoading || incentivesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const currentWeekProgress = Math.min((earningsData?.weeklyEarnings || 0) / 1000 * 100, 100);
  const monthlyProgress = Math.min((earningsData?.monthlyEarnings || 0) / 5000 * 100, 100);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Driver Earnings</h1>
              <p className="text-orange-100">Track your income and unlock bonuses</p>
            </div>
            <div className="text-right">
              <p className="text-orange-100 text-sm">Total Earned</p>
              <p className="text-3xl font-bold">R{earningsData?.totalEarnings?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">This Week</p>
                  <p className="text-2xl font-bold">R{earningsData?.weeklyEarnings?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">This Month</p>
                  <p className="text-2xl font-bold">R{earningsData?.monthlyEarnings?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Rides</p>
                  <p className="text-2xl font-bold">{earningsData?.rideCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Rating</p>
                  <p className="text-2xl font-bold">{earningsData?.avgRating?.toFixed(1) || '0.0'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="incentives">Incentives</TabsTrigger>
            <TabsTrigger value="referrals">Referrals</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Earnings Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="w-5 h-5 mr-2 text-green-600" />
                    Weekly Goal Progress
                  </CardTitle>
                  <CardDescription>
                    Earn R1,000 this week for a R100 bonus
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Progress value={currentWeekProgress} className="h-3" />
                    <div className="flex justify-between text-sm">
                      <span>R{earningsData?.weeklyEarnings?.toFixed(2) || '0.00'}</span>
                      <span>R1,000.00</span>
                    </div>
                    {currentWeekProgress >= 100 && (
                      <Badge className="bg-green-100 text-green-800">
                        Goal Achieved! Bonus Earned
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="w-5 h-5 mr-2 text-blue-600" />
                    Monthly Challenge
                  </CardTitle>
                  <CardDescription>
                    Earn R5,000 this month for a R500 bonus
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Progress value={monthlyProgress} className="h-3" />
                    <div className="flex justify-between text-sm">
                      <span>R{earningsData?.monthlyEarnings?.toFixed(2) || '0.00'}</span>
                      <span>R5,000.00</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Earnings Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Earnings Breakdown</CardTitle>
                <CardDescription>Your income sources this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <DollarSign className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold">R{(earningsData?.monthlyEarnings || 0) - (earningsData?.bonuses || 0)}</p>
                    <p className="text-sm text-gray-600">Ride Earnings</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <Gift className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-2xl font-bold">R{earningsData?.bonuses?.toFixed(2) || '0.00'}</p>
                    <p className="text-sm text-gray-600">Bonuses</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <Users className="w-8 h-8 text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold">R{earningsData?.referralEarnings?.toFixed(2) || '0.00'}</p>
                    <p className="text-sm text-gray-600">Referrals</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="incentives" className="space-y-6">
            <div className="grid gap-6">
              {incentives.map((incentive) => (
                <Card key={incentive.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center">
                        <Gift className="w-5 h-5 mr-2 text-orange-600" />
                        {incentive.title}
                      </CardTitle>
                      <Badge variant={incentive.isCompleted ? "default" : "secondary"}>
                        R{incentive.reward.toFixed(2)}
                      </Badge>
                    </div>
                    <CardDescription>{incentive.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Progress 
                        value={(incentive.progress / incentive.target) * 100} 
                        className="h-3" 
                      />
                      <div className="flex justify-between text-sm">
                        <span>{incentive.progress}/{incentive.target}</span>
                        <span className="flex items-center text-gray-500">
                          <Clock className="w-4 h-4 mr-1" />
                          {incentive.deadline}
                        </span>
                      </div>
                      {incentive.isCompleted && (
                        <Badge className="bg-green-100 text-green-800">
                          Completed! Reward Earned
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="referrals" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-purple-600" />
                  Refer New Drivers
                </CardTitle>
                <CardDescription>
                  Earn R50 for each driver you refer who completes 5 rides
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex space-x-3">
                    <div className="flex-1">
                      <input
                        type="tel"
                        placeholder="Driver's phone number"
                        value={referralPhone}
                        onChange={(e) => setReferralPhone(e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                    <Button 
                      onClick={handleRefer}
                      disabled={referralPhone.length < 10 || referDriverMutation.isPending}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      {referDriverMutation.isPending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Phone className="w-4 h-4 mr-2" />
                          Refer
                        </>
                      )}
                    </Button>
                  </div>
                  
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-orange-800 mb-2">How Referrals Work:</h4>
                    <ul className="text-sm text-orange-700 space-y-1">
                      <li>• Send a driver's phone number</li>
                      <li>• They get invited to join AfriRide</li>
                      <li>• You earn R50 when they complete 5 rides</li>
                      <li>• No limit on referrals!</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Referral Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">12</p>
                    <p className="text-sm text-gray-600">Drivers Referred</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">8</p>
                    <p className="text-sm text-gray-600">Active Drivers</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">R400</p>
                    <p className="text-sm text-gray-600">Referral Earnings</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-green-600" />
                  Peak Hour Bonuses
                </CardTitle>
                <CardDescription>
                  Drive during peak hours to earn extra income
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
                      <h4 className="font-semibold text-yellow-800">Morning Peak</h4>
                      <p className="text-sm text-yellow-700">06:00 - 09:00</p>
                      <p className="text-lg font-bold text-yellow-800">+20% earnings</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-400">
                      <h4 className="font-semibold text-red-800">Evening Peak</h4>
                      <p className="text-sm text-red-700">17:00 - 20:00</p>
                      <p className="text-lg font-bold text-red-800">+25% earnings</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekend Multiplier</CardTitle>
                <CardDescription>
                  Earn extra on weekends with surge pricing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-purple-50 p-6 rounded-lg text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Calendar className="w-8 h-8 text-purple-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-purple-800">1.5x</h4>
                  <p className="text-purple-700">Weekend surge multiplier</p>
                  <p className="text-sm text-purple-600 mt-2">Friday 18:00 - Sunday 23:59</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}