import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy,
  Star,
  Gift,
  Crown,
  Zap,
  Car,
  Coffee,
  Percent,
  Clock,
  Target
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useQuery } from "@tanstack/react-query";

interface LoyaltyData {
  currentPoints: number;
  tier: string;
  totalSpent: number;
  totalRides: number;
  pointsToNextTier: number;
  nextTier: string;
  redeemableRewards: Reward[];
  recentActivity: Activity[];
}

interface Reward {
  id: number;
  name: string;
  description: string;
  pointsCost: number;
  type: 'discount' | 'freeRide' | 'upgrade' | 'voucher';
  icon: string;
  available: boolean;
}

interface Activity {
  id: number;
  action: string;
  points: number;
  date: string;
  description: string;
}

export default function LoyaltyProgram() {
  const { user } = useAuth();
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const { data: loyaltyData, isLoading } = useQuery<LoyaltyData>({
    queryKey: ['/api/loyalty', user?.id],
    enabled: !!user?.id,
  });

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Bronze': return 'text-orange-600 bg-orange-100';
      case 'Silver': return 'text-gray-600 bg-gray-100';
      case 'Gold': return 'text-yellow-600 bg-yellow-100';
      case 'Platinum': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Bronze': return <Trophy className="w-5 h-5" />;
      case 'Silver': return <Star className="w-5 h-5" />;
      case 'Gold': return <Crown className="w-5 h-5" />;
      case 'Platinum': return <Zap className="w-5 h-5" />;
      default: return <Trophy className="w-5 h-5" />;
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'discount': return <Percent className="w-6 h-6" />;
      case 'freeRide': return <Car className="w-6 h-6" />;
      case 'upgrade': return <Crown className="w-6 h-6" />;
      case 'voucher': return <Gift className="w-6 h-6" />;
      default: return <Gift className="w-6 h-6" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const mockLoyaltyData: LoyaltyData = {
    currentPoints: 2450,
    tier: 'Silver',
    totalSpent: 12500,
    totalRides: 45,
    pointsToNextTier: 550,
    nextTier: 'Gold',
    redeemableRewards: [
      {
        id: 1,
        name: '10% Off Next Ride',
        description: 'Get 10% discount on your next ride',
        pointsCost: 500,
        type: 'discount',
        icon: 'percent',
        available: true
      },
      {
        id: 2,
        name: 'Free Coffee Voucher',
        description: 'Complimentary coffee at partner cafes',
        pointsCost: 750,
        type: 'voucher',
        icon: 'coffee',
        available: true
      },
      {
        id: 3,
        name: 'Premium Ride Upgrade',
        description: 'Upgrade to premium ride for free',
        pointsCost: 1200,
        type: 'upgrade',
        icon: 'crown',
        available: true
      },
      {
        id: 4,
        name: 'Free Standard Ride',
        description: 'Complete free ride up to R150',
        pointsCost: 2000,
        type: 'freeRide',
        icon: 'car',
        available: true
      }
    ],
    recentActivity: [
      {
        id: 1,
        action: 'Ride Completed',
        points: 50,
        date: '2024-01-15',
        description: 'Standard ride to Hatfield'
      },
      {
        id: 2,
        action: 'Referral Bonus',
        points: 500,
        date: '2024-01-14',
        description: 'Friend joined using your code'
      },
      {
        id: 3,
        action: '3-Ride Streak Bonus',
        points: 50,
        date: '2024-01-13',
        description: 'Silver tier streak bonus achieved'
      },
      {
        id: 4,
        action: 'Weekend Bonus',
        points: 25,
        date: '2024-01-13',
        description: 'Weekend ride multiplier'
      }
    ]
  };

  const data = loyaltyData || mockLoyaltyData;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">AfriRide Rewards</h1>
              <p className="text-orange-100">Earn points with every ride</p>
            </div>
            <div className="text-right">
              <div className={`inline-flex items-center px-3 py-2 rounded-full ${getTierColor(data.tier)}`}>
                {getTierIcon(data.tier)}
                <span className="ml-2 font-semibold">{data.tier} Member</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
        {/* Points Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-orange-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Current Points</p>
                  <p className="text-3xl font-bold text-orange-600">{data.currentPoints}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Rides</p>
                  <p className="text-3xl font-bold">{data.totalRides}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Car className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-3xl font-bold">R{data.totalSpent.toFixed(2)}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tier Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2 text-yellow-600" />
              Tier Progress
            </CardTitle>
            <CardDescription>
              You're {data.pointsToNextTier} points away from {data.nextTier} tier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress 
                value={(data.currentPoints / (data.currentPoints + data.pointsToNextTier)) * 100} 
                className="h-3"
              />
              <div className="flex justify-between text-sm text-gray-600">
                <span>{data.tier} Tier</span>
                <span>{data.nextTier} Tier</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${data.tier === 'Bronze' ? 'bg-orange-100' : 'bg-gray-100'}`}>
                    <Trophy className={`w-6 h-6 ${data.tier === 'Bronze' ? 'text-orange-600' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-sm mt-2 font-medium">Bronze</p>
                  <p className="text-xs text-gray-500">0+ points</p>
                </div>
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${data.tier === 'Silver' ? 'bg-gray-100' : 'bg-gray-100'}`}>
                    <Star className={`w-6 h-6 ${data.tier === 'Silver' ? 'text-gray-600' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-sm mt-2 font-medium">Silver</p>
                  <p className="text-xs text-gray-500">1000+ points</p>
                </div>
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${data.tier === 'Gold' ? 'bg-yellow-100' : 'bg-gray-100'}`}>
                    <Crown className={`w-6 h-6 ${data.tier === 'Gold' ? 'text-yellow-600' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-sm mt-2 font-medium">Gold</p>
                  <p className="text-xs text-gray-500">3000+ points</p>
                </div>
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${data.tier === 'Platinum' ? 'bg-purple-100' : 'bg-gray-100'}`}>
                    <Zap className={`w-6 h-6 ${data.tier === 'Platinum' ? 'text-purple-600' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-sm mt-2 font-medium">Platinum</p>
                  <p className="text-xs text-gray-500">7500+ points</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Rewards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Gift className="w-5 h-5 mr-2 text-purple-600" />
              Available Rewards
            </CardTitle>
            <CardDescription>
              Redeem your points for exciting rewards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.redeemableRewards.map((reward) => (
                <div key={reward.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          {getRewardIcon(reward.type)}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{reward.name}</h4>
                          <p className="text-sm text-gray-600">{reward.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-orange-500" />
                      <span className="font-semibold text-orange-600">{reward.pointsCost} points</span>
                    </div>
                    <Button 
                      size="sm"
                      disabled={data.currentPoints < reward.pointsCost}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      {data.currentPoints >= reward.pointsCost ? 'Redeem' : 'Not enough points'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500">{new Date(activity.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      +{activity.points} points
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* How to Earn Points */}
        <Card>
          <CardHeader>
            <CardTitle>How to Earn More Points</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <Car className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-800">Complete Rides</p>
                  <p className="text-sm text-blue-700">Earn 10 points per R10 spent</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <Star className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Rate Your Driver</p>
                  <p className="text-sm text-green-700">Earn 25 bonus points</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                <Gift className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="font-medium text-purple-800">Refer Friends</p>
                  <p className="text-sm text-purple-700">Earn 500 points per referral</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <Zap className="w-8 h-8 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-800">Weekend Rides</p>
                  <p className="text-sm text-yellow-700">Double points on weekends</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}