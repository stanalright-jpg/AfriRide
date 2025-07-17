import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Share2, 
  Copy, 
  Users, 
  Gift, 
  QrCode,
  CheckCircle,
  Trophy,
  DollarSign,
  Phone,
  Mail
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ReferralStats {
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: number;
  pendingEarnings: number;
  referralCode: string;
  level: string;
  nextLevelTarget: number;
}

interface ReferralData {
  id: number;
  referredName: string;
  referredPhone: string;
  status: 'pending' | 'active' | 'completed';
  earnings: number;
  dateReferred: string;
  completedRides: number;
}

export function ReferralSystem() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [shareMethod, setShareMethod] = useState<'link' | 'phone' | 'email'>('link');
  const [referralInput, setReferralInput] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // Fetch referral stats
  const { data: referralStats, isLoading: statsLoading } = useQuery<ReferralStats>({
    queryKey: ['/api/referrals/stats', user?.id],
    enabled: !!user?.id,
  });

  // Fetch referral history
  const { data: referralHistory = [], isLoading: historyLoading } = useQuery<ReferralData[]>({
    queryKey: ['/api/referrals/history', user?.id],
    enabled: !!user?.id,
  });

  // Send referral mutation
  const sendReferralMutation = useMutation({
    mutationFn: async (data: { method: string; contact: string }) => {
      return apiRequest('/api/referrals/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          method: data.method,
          contact: data.contact,
          referralCode: referralStats?.referralCode
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Referral Sent!",
        description: "Your referral invitation has been sent successfully.",
      });
      setReferralInput('');
      queryClient.invalidateQueries({ queryKey: ['/api/referrals'] });
    },
    onError: () => {
      toast({
        title: "Send Failed",
        description: "Failed to send referral. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Apply referral code mutation
  const applyReferralMutation = useMutation({
    mutationFn: async (code: string) => {
      return apiRequest('/api/referrals/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          referralCode: code
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Referral Applied!",
        description: "Referral code applied successfully. You'll receive benefits soon!",
      });
      setReferralCode('');
      queryClient.invalidateQueries({ queryKey: ['/api/referrals'] });
    },
    onError: (error: any) => {
      toast({
        title: "Invalid Code",
        description: error.message || "Referral code is invalid or expired.",
        variant: "destructive",
      });
    }
  });

  const copyReferralLink = () => {
    const referralLink = `https://afriride.app/join?ref=${referralStats?.referralCode}`;
    navigator.clipboard.writeText(referralLink);
    toast({
      title: "Link Copied!",
      description: "Referral link copied to clipboard.",
    });
  };

  const copyReferralCode = () => {
    if (referralStats?.referralCode) {
      navigator.clipboard.writeText(referralStats.referralCode);
      toast({
        title: "Code Copied!",
        description: "Referral code copied to clipboard.",
      });
    }
  };

  const handleSendReferral = () => {
    if (!referralInput.trim()) return;
    
    sendReferralMutation.mutate({
      method: shareMethod,
      contact: referralInput
    });
  };

  const handleApplyCode = () => {
    if (!referralCode.trim()) return;
    applyReferralMutation.mutate(referralCode);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'active':
        return <Badge className="bg-blue-100 text-blue-800">Active</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Bronze': return 'text-orange-600';
      case 'Silver': return 'text-gray-600';
      case 'Gold': return 'text-yellow-600';
      case 'Platinum': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  if (statsLoading || historyLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Referral Stats Overview */}
      <Card className="border-l-4 border-l-orange-500">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className={`w-5 h-5 mr-2 ${getLevelColor(referralStats?.level || 'Bronze')}`} />
            Referral Program - {referralStats?.level || 'Bronze'} Level
          </CardTitle>
          <CardDescription>
            Share AfriRide and earn rewards for every successful referral
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold">{referralStats?.totalReferrals || 0}</p>
              <p className="text-sm text-gray-600">Total Referrals</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{referralStats?.activeReferrals || 0}</p>
              <p className="text-sm text-gray-600">Active</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-2xl font-bold">R{referralStats?.totalEarnings?.toFixed(2) || '0.00'}</p>
              <p className="text-sm text-gray-600">Total Earned</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                <Gift className="w-6 h-6 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold">R{referralStats?.pendingEarnings?.toFixed(2) || '0.00'}</p>
              <p className="text-sm text-gray-600">Pending</p>
            </div>
          </div>

          {/* Your Referral Code */}
          <div className="bg-orange-50 p-4 rounded-lg mb-4">
            <h4 className="font-semibold text-orange-800 mb-2">Your Referral Code</h4>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-white p-3 rounded border font-mono text-lg text-center">
                {referralStats?.referralCode || 'AFRI' + user?.id?.toString().padStart(4, '0')}
              </div>
              <Button
                size="sm"
                onClick={copyReferralCode}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Share Your Code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="w-5 h-5 mr-2 text-blue-600" />
            Share Your Referral
          </CardTitle>
          <CardDescription>
            Invite friends and family to join AfriRide
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Share Method Selector */}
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
              variant={shareMethod === 'phone' ? 'default' : 'outline'}
              onClick={() => setShareMethod('phone')}
              className="flex-1"
            >
              <Phone className="w-4 h-4 mr-1" />
              Phone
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

          {shareMethod === 'link' ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Input
                  value={`https://afriride.app/join?ref=${referralStats?.referralCode}`}
                  readOnly
                  className="flex-1"
                />
                <Button onClick={copyReferralLink}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
              </div>
              <p className="text-sm text-gray-600">
                Share this link with friends to earn R50 for each successful signup
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Input
                  placeholder={shareMethod === 'phone' ? 'Enter phone number' : 'Enter email address'}
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendReferral}
                  disabled={sendReferralMutation.isPending || !referralInput.trim()}
                >
                  {sendReferralMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Send'
                  )}
                </Button>
              </div>
              <p className="text-sm text-gray-600">
                Send a personalized invitation via {shareMethod}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Apply Referral Code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Gift className="w-5 h-5 mr-2 text-green-600" />
            Have a Referral Code?
          </CardTitle>
          <CardDescription>
            Enter a referral code to get welcome bonuses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Enter referral code"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              className="flex-1"
            />
            <Button 
              onClick={handleApplyCode}
              disabled={applyReferralMutation.isPending || !referralCode.trim()}
              className="bg-green-600 hover:bg-green-700"
            >
              {applyReferralMutation.isPending ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Apply'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Referral History */}
      <Card>
        <CardHeader>
          <CardTitle>Your Referrals</CardTitle>
          <CardDescription>
            Track the status of people you've referred
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {referralHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No referrals yet</p>
                <p className="text-sm">Start sharing your code to see your referrals here</p>
              </div>
            ) : (
              referralHistory.map((referral) => (
                <div key={referral.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{referral.referredName}</h4>
                      <p className="text-sm text-gray-600">{referral.referredPhone}</p>
                      <p className="text-xs text-gray-500">
                        Referred: {new Date(referral.dateReferred).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(referral.status)}
                      <p className="text-sm text-green-600 font-medium mt-1">
                        R{referral.earnings.toFixed(2)}
                      </p>
                      {referral.status === 'active' && (
                        <p className="text-xs text-gray-500">
                          {referral.completedRides}/5 rides completed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Referral Rewards */}
      <Card>
        <CardHeader>
          <CardTitle>How Referrals Work</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                <Share2 className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-semibold text-blue-800 mb-2">1. Share Your Code</h4>
              <p className="text-sm text-blue-700">
                Share your unique referral code with friends and family
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="w-12 h-12 bg-green-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-semibold text-green-800 mb-2">2. They Sign Up</h4>
              <p className="text-sm text-green-700">
                Your friends join AfriRide using your referral code
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                <Gift className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-purple-800 mb-2">3. You Both Earn</h4>
              <p className="text-sm text-purple-700">
                You get R50, they get R25 welcome bonus
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}