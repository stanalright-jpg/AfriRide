import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CreditCard, Wallet, QrCode, Banknote, Smartphone, 
  Shield, CheckCircle, Clock, ArrowLeft, ExternalLink
} from "lucide-react";
import { useAuth } from "@/contexts/simple-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

interface PaymentMethod {
  id: string;
  name: string;
  type: 'instant_eft' | 'card' | 'qr' | 'wallet' | 'cash';
  enabled: boolean;
  testMode: boolean;
}

interface FareDetails {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surcharge: number;
  totalFare: number;
  currency: string;
}

interface PaymentSelectionProps {
  rideId?: number;
  fareAmount?: number;
  onPaymentSelected?: (method: string) => void;
}

export default function PaymentSelection({ 
  rideId, 
  fareAmount = 85.50, 
  onPaymentSelected 
}: PaymentSelectionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [walletTopupAmount, setWalletTopupAmount] = useState<string>("");
  const [paymentInProgress, setPaymentInProgress] = useState(false);

  // Fetch available payment methods
  const { data: paymentMethods = [] } = useQuery({
    queryKey: ['/api/payment/methods'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/payment/methods?country=ZA');
      return response.json();
    }
  });

  // Fetch wallet balance
  const { data: walletData } = useQuery({
    queryKey: ['/api/wallet/balance', user?.id],
    enabled: !!user?.id,
  });

  // Calculate fare details
  const { data: fareDetails } = useQuery({
    queryKey: ['/api/payment/calculate-fare'],
    queryFn: async () => {
      const response = await apiRequest("POST", "/api/payment/calculate-fare", {
        distance: 5.2,
        duration: 18,
        rideType: 'standard',
        isRushHour: new Date().getHours() >= 7 && new Date().getHours() <= 9,
        countryCode: 'ZA' // Default to South Africa
      });
      return response.json();
    }
  });

  // Initiate payment mutation
  const initiatePaymentMutation = useMutation({
    mutationFn: async (data: {
      paymentMethod: string;
      amount: number;
      reference: string;
      customerData: any;
    }) => {
      const response = await apiRequest("POST", "/api/payment/initiate", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Payment initiated",
          description: "Redirecting to payment gateway...",
        });
        
        // Handle different payment flows
        if (data.paymentUrl) {
          window.open(data.paymentUrl, '_blank');
        }
        
        if (data.qrCode) {
          // Show QR code for SnapScan
          setPaymentInProgress(true);
        }
        
        if (onPaymentSelected) {
          onPaymentSelected(selectedMethod);
        }
      } else {
        toast({
          title: "Payment failed",
          description: data.error || "Unable to process payment",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Payment error",
        description: error.message || "Payment processing failed",
        variant: "destructive",
      });
    },
  });

  // Wallet topup mutation
  const walletTopupMutation = useMutation({
    mutationFn: async (data: { userId: number; amount: number; paymentMethod: string }) => {
      const response = await apiRequest("POST", "/api/wallet/topup", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Wallet topped up",
        description: "Funds added to your wallet successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      setWalletTopupAmount("");
    },
  });

  const getPaymentIcon = (type: string) => {
    switch (type) {
      case 'instant_eft': return <Banknote className="w-6 h-6" />;
      case 'card': return <CreditCard className="w-6 h-6" />;
      case 'qr': return <QrCode className="w-6 h-6" />;
      case 'wallet': return <Wallet className="w-6 h-6" />;
      case 'cash': return <Banknote className="w-6 h-6" />;
      default: return <CreditCard className="w-6 h-6" />;
    }
  };

  const handlePayment = async () => {
    if (!selectedMethod || !user) return;

    const reference = `AFRI-${Date.now()}-${user.id}`;
    const amount = fareDetails?.totalFare || fareAmount;

    // Check wallet balance for wallet payment
    if (selectedMethod === 'wallet') {
      const balance = walletData?.balance || 0;
      if (balance < amount) {
        toast({
          title: "Insufficient funds",
          description: `You need ${fareDetails?.currencySymbol || 'R'}${(amount - balance).toFixed(2)} more in your wallet`,
          variant: "destructive",
        });
        return;
      }
    }

    setPaymentInProgress(true);

    try {
      await initiatePaymentMutation.mutateAsync({
        paymentMethod: selectedMethod,
        amount: amount,
        reference: reference,
        customerData: {
          email: user.email,
          name: user.name,
          userId: user.id
        }
      });
    } finally {
      setPaymentInProgress(false);
    }
  };

  const handleWalletTopup = async () => {
    if (!walletTopupAmount || !user?.id) return;

    const amount = parseFloat(walletTopupAmount);
    if (amount < 10) {
      toast({
        title: "Minimum topup",
        description: `Minimum topup amount is ${fareDetails?.currencySymbol || 'R'}10`,
        variant: "destructive",
      });
      return;
    }

    await walletTopupMutation.mutateAsync({
      userId: user.id,
      amount: amount,
      paymentMethod: 'card' // Default to card for topup
    });
  };

  const walletBalance = walletData?.balance || 0;
  const totalFare = fareDetails?.totalFare || fareAmount;
  const isWalletSufficient = walletBalance >= totalFare;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/passenger-dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Selection</h1>
            <p className="text-gray-600">Choose your preferred payment method</p>
          </div>
        </div>

        {/* Fare Breakdown */}
        {fareDetails && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Fare Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Base fare</span>
                  <span>{fareDetails.currencySymbol}{fareDetails.baseFare.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Distance (5.2 km)</span>
                  <span>{fareDetails.currencySymbol}{fareDetails.distanceFare.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Time (18 min)</span>
                  <span>{fareDetails.currencySymbol}{fareDetails.timeFare.toFixed(2)}</span>
                </div>
                {fareDetails.surcharge > 0 && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span>Rush hour surcharge</span>
                    <span>{fareDetails.currencySymbol}{fareDetails.surcharge.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold">
                    <span>Total ({fareDetails.currency})</span>
                    <span>{fareDetails.currencySymbol}{fareDetails.totalFare.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Wallet Balance */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              AfriRide Wallet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">Current balance</p>
                <p className="text-2xl font-bold">{fareDetails?.currencySymbol || 'R'}{walletBalance.toFixed(2)}</p>
              </div>
              <Badge variant={isWalletSufficient ? "default" : "secondary"}>
                {isWalletSufficient ? "Sufficient" : "Top up needed"}
              </Badge>
            </div>

            {!isWalletSufficient && (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="topup-amount">Top up amount</Label>
                  <Input
                    id="topup-amount"
                    type="number"
                    placeholder={`Enter amount (min ${fareDetails?.currencySymbol || 'R'}10)`}
                    value={walletTopupAmount}
                    onChange={(e) => setWalletTopupAmount(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button
                  onClick={handleWalletTopup}
                  disabled={walletTopupMutation.isPending || !walletTopupAmount}
                  variant="outline"
                  className="w-full"
                >
                  {walletTopupMutation.isPending ? "Processing..." : "Top Up Wallet"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentMethods.paymentMethods?.map((method: PaymentMethod) => (
                <div
                  key={method.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedMethod === method.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${
                    method.id === 'wallet' && !isWalletSufficient
                      ? 'opacity-50 cursor-not-allowed'
                      : ''
                  }`}
                  onClick={() => {
                    if (method.enabled && !(method.id === 'wallet' && !isWalletSufficient)) {
                      setSelectedMethod(method.id);
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getPaymentIcon(method.type)}
                      <div>
                        <p className="font-medium">{method.name}</p>
                        {method.testMode && (
                          <Badge variant="outline" className="text-xs">Test Mode</Badge>
                        )}
                        {method.id === 'wallet' && !isWalletSufficient && (
                          <p className="text-xs text-red-600">Insufficient funds</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {method.type === 'instant_eft' && (
                        <Badge variant="outline">Instant</Badge>
                      )}
                      {selectedMethod === method.id && (
                        <CheckCircle className="w-5 h-5 text-orange-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Payment Button */}
        <div className="space-y-4">
          <Button
            onClick={handlePayment}
            disabled={!selectedMethod || paymentInProgress || initiatePaymentMutation.isPending}
            className="w-full h-12 text-lg"
          >
            {paymentInProgress || initiatePaymentMutation.isPending ? (
              <>
                <Clock className="w-5 h-5 mr-2" />
                Processing Payment...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5 mr-2" />
                Pay {fareDetails?.currencySymbol || 'R'}{totalFare.toFixed(2)}
              </>
            )}
          </Button>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Your payment is secured with bank-level encryption. All transactions are processed securely.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}