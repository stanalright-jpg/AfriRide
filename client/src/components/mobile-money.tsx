import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Smartphone,
  CreditCard,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Phone
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface WalletData {
  balance: number;
  currency: string;
  linkedAccounts: PaymentMethod[];
  recentTransactions: Transaction[];
  pendingTransactions: Transaction[];
}

interface PaymentMethod {
  id: number;
  type: 'mtn_momo' | 'm_pesa' | 'airtel_money' | 'bank_card';
  name: string;
  accountNumber: string;
  isDefault: boolean;
  isVerified: boolean;
  provider: string;
  icon: string;
}

interface Transaction {
  id: number;
  type: 'top_up' | 'withdrawal' | 'ride_payment' | 'refund';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  description: string;
  timestamp: string;
  paymentMethod?: string;
}

export function MobileMoney() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showTopUp, setShowTopUp] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [newMethod, setNewMethod] = useState({
    type: 'mtn_momo' as const,
    accountNumber: '',
    pin: ''
  });

  // Fetch wallet data
  const { data: walletData, isLoading } = useQuery<WalletData>({
    queryKey: ['/api/wallet', user?.id],
    enabled: !!user?.id,
  });

  // Top up mutation
  const topUpMutation = useMutation({
    mutationFn: async (data: { amount: number; methodId: number }) => {
      return apiRequest('/api/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          amount: data.amount,
          paymentMethodId: data.methodId
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Top-up Initiated",
        description: "Your wallet top-up request has been processed.",
      });
      setShowTopUp(false);
      setTopUpAmount('');
      queryClient.invalidateQueries({ queryKey: ['/api/wallet'] });
    }
  });

  // Withdraw mutation
  const withdrawMutation = useMutation({
    mutationFn: async (data: { amount: number; methodId: number }) => {
      return apiRequest('/api/wallet/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          amount: data.amount,
          paymentMethodId: data.methodId
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Initiated",
        description: "Your withdrawal request is being processed.",
      });
      setShowWithdraw(false);
      setWithdrawAmount('');
      queryClient.invalidateQueries({ queryKey: ['/api/wallet'] });
    }
  });

  // Add payment method mutation
  const addMethodMutation = useMutation({
    mutationFn: async (methodData: any) => {
      return apiRequest('/api/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          ...methodData
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Payment Method Added",
        description: "Your payment method has been successfully linked.",
      });
      setShowAddMethod(false);
      setNewMethod({ type: 'mtn_momo', accountNumber: '', pin: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet'] });
    }
  });

  const handleTopUp = () => {
    if (!topUpAmount || !selectedMethod) return;
    
    const amount = parseFloat(topUpAmount);
    if (amount < 10) {
      toast({
        title: "Invalid Amount",
        description: "Minimum top-up amount is R10.",
        variant: "destructive"
      });
      return;
    }

    topUpMutation.mutate({ amount, methodId: selectedMethod.id });
  };

  const handleWithdraw = () => {
    if (!withdrawAmount || !selectedMethod) return;
    
    const amount = parseFloat(withdrawAmount);
    if (amount < 50) {
      toast({
        title: "Invalid Amount",
        description: "Minimum withdrawal amount is R50.",
        variant: "destructive"
      });
      return;
    }

    if (amount > (walletData?.balance || 0)) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough funds in your wallet.",
        variant: "destructive"
      });
      return;
    }

    withdrawMutation.mutate({ amount, methodId: selectedMethod.id });
  };

  const handleAddMethod = () => {
    if (!newMethod.accountNumber) {
      toast({
        title: "Missing Information",
        description: "Please provide your mobile money number.",
        variant: "destructive"
      });
      return;
    }

    addMethodMutation.mutate(newMethod);
  };

  const getProviderIcon = (type: string) => {
    switch (type) {
      case 'mtn_momo': return <Smartphone className="w-5 h-5 text-yellow-600" />;
      case 'm_pesa': return <Smartphone className="w-5 h-5 text-green-600" />;
      case 'airtel_money': return <Smartphone className="w-5 h-5 text-red-600" />;
      case 'bank_card': return <CreditCard className="w-5 h-5 text-blue-600" />;
      default: return <Wallet className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'failed': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'top_up': return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
      case 'withdrawal': return <ArrowUpRight className="w-4 h-4 text-blue-600" />;
      case 'ride_payment': return <ArrowUpRight className="w-4 h-4 text-red-600" />;
      case 'refund': return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
      default: return <DollarSign className="w-4 h-4 text-gray-600" />;
    }
  };

  // Mock data for demonstration
  const mockWalletData: WalletData = {
    balance: 450.75,
    currency: 'ZAR',
    linkedAccounts: [
      {
        id: 1,
        type: 'mtn_momo',
        name: 'MTN Mobile Money',
        accountNumber: '*****2345',
        isDefault: true,
        isVerified: true,
        provider: 'MTN',
        icon: 'smartphone'
      },
      {
        id: 2,
        type: 'm_pesa',
        name: 'M-Pesa',
        accountNumber: '*****6789',
        isDefault: false,
        isVerified: true,
        provider: 'Vodacom',
        icon: 'smartphone'
      }
    ],
    recentTransactions: [
      {
        id: 1,
        type: 'ride_payment',
        amount: -85.50,
        currency: 'ZAR',
        status: 'completed',
        description: 'Ride to Hatfield Plaza',
        timestamp: '2024-01-15T14:30:00Z',
        paymentMethod: 'wallet'
      },
      {
        id: 2,
        type: 'top_up',
        amount: 200.00,
        currency: 'ZAR',
        status: 'completed',
        description: 'MTN Mobile Money top-up',
        timestamp: '2024-01-15T10:15:00Z',
        paymentMethod: 'mtn_momo'
      }
    ],
    pendingTransactions: [
      {
        id: 3,
        type: 'withdrawal',
        amount: -100.00,
        currency: 'ZAR',
        status: 'pending',
        description: 'Withdrawal to M-Pesa',
        timestamp: '2024-01-15T16:00:00Z',
        paymentMethod: 'm_pesa'
      }
    ]
  };

  const data = walletData || mockWalletData;

  if (isLoading) {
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
      {/* Wallet Balance */}
      <Card className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wallet className="w-6 h-6 mr-3" />
            AfriRide Wallet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="text-orange-100 text-sm">Available Balance</p>
              <p className="text-4xl font-bold">R{data.balance.toFixed(2)}</p>
            </div>
            
            <div className="flex space-x-3">
              <Button
                onClick={() => setShowTopUp(true)}
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Plus className="w-4 h-4 mr-2" />
                Top Up
              </Button>
              <Button
                onClick={() => setShowWithdraw(true)}
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-white/30"
                disabled={data.balance < 50}
              >
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Withdraw
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {(showTopUp || showWithdraw) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {showTopUp ? 'Top Up Wallet' : 'Withdraw Funds'}
            </CardTitle>
            <CardDescription>
              {showTopUp 
                ? 'Add money to your AfriRide wallet' 
                : 'Transfer money from your wallet to mobile money'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="amount">Amount (ZAR)</Label>
              <Input
                id="amount"
                type="number"
                placeholder={showTopUp ? "Minimum R10" : "Minimum R50"}
                value={showTopUp ? topUpAmount : withdrawAmount}
                onChange={(e) => showTopUp ? setTopUpAmount(e.target.value) : setWithdrawAmount(e.target.value)}
              />
            </div>

            <div>
              <Label>Select Payment Method</Label>
              <div className="space-y-2 mt-2">
                {data.linkedAccounts.map((method) => (
                  <div
                    key={method.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedMethod?.id === method.id 
                        ? 'border-orange-500 bg-orange-50' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedMethod(method)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getProviderIcon(method.type)}
                        <div>
                          <p className="font-medium">{method.name}</p>
                          <p className="text-sm text-gray-600">{method.accountNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {method.isDefault && (
                          <Badge variant="secondary" className="text-xs">Default</Badge>
                        )}
                        {method.isVerified && (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={showTopUp ? handleTopUp : handleWithdraw}
                disabled={!selectedMethod || (showTopUp ? topUpMutation.isPending : withdrawMutation.isPending)}
                className="flex-1"
              >
                {(showTopUp ? topUpMutation.isPending : withdrawMutation.isPending) ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  showTopUp ? <Plus className="w-4 h-4 mr-2" /> : <ArrowUpRight className="w-4 h-4 mr-2" />
                )}
                {showTopUp ? 'Top Up Wallet' : 'Withdraw Funds'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowTopUp(false);
                  setShowWithdraw(false);
                  setSelectedMethod(null);
                  setTopUpAmount('');
                  setWithdrawAmount('');
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Smartphone className="w-5 h-5 mr-2" />
              Payment Methods
            </CardTitle>
            <Button size="sm" onClick={() => setShowAddMethod(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Add Method
            </Button>
          </div>
          <CardDescription>
            Manage your mobile money and payment accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.linkedAccounts.map((method) => (
              <div key={method.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getProviderIcon(method.type)}
                  <div>
                    <p className="font-medium">{method.name}</p>
                    <p className="text-sm text-gray-600">{method.accountNumber}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {method.isDefault && (
                    <Badge variant="secondary">Default</Badge>
                  )}
                  {method.isVerified ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Payment Method */}
      {showAddMethod && (
        <Card>
          <CardHeader>
            <CardTitle>Add Payment Method</CardTitle>
            <CardDescription>
              Link your mobile money account for easy transactions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Provider</Label>
              <select
                value={newMethod.type}
                onChange={(e) => setNewMethod(prev => ({ ...prev, type: e.target.value as any }))}
                className="w-full p-2 border border-gray-300 rounded-md mt-1"
              >
                <option value="mtn_momo">MTN Mobile Money</option>
                <option value="m_pesa">M-Pesa (Vodacom)</option>
                <option value="airtel_money">Airtel Money</option>
              </select>
            </div>

            <div>
              <Label htmlFor="account-number">Mobile Number</Label>
              <Input
                id="account-number"
                type="tel"
                placeholder="+27 11 555 0123"
                value={newMethod.accountNumber}
                onChange={(e) => setNewMethod(prev => ({ ...prev, accountNumber: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="pin">Mobile Money PIN</Label>
              <Input
                id="pin"
                type="password"
                placeholder="Enter your mobile money PIN"
                value={newMethod.pin}
                onChange={(e) => setNewMethod(prev => ({ ...prev, pin: e.target.value }))}
              />
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={handleAddMethod}
                disabled={addMethodMutation.isPending}
                className="flex-1"
              >
                {addMethodMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Add Payment Method
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddMethod(false);
                  setNewMethod({ type: 'mtn_momo', accountNumber: '', pin: '' });
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Transactions */}
      {data.pendingTransactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-yellow-600" />
              Pending Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.pendingTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.amount >= 0 ? '+' : ''}R{Math.abs(transaction.amount).toFixed(2)}
                    </p>
                    <div className="flex items-center text-sm text-yellow-600">
                      {getStatusIcon(transaction.status)}
                      <span className="ml-1 capitalize">{transaction.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            Your latest wallet activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.recentTransactions.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No transactions yet</p>
                <p className="text-sm">Your transaction history will appear here</p>
              </div>
            ) : (
              data.recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.amount >= 0 ? '+' : ''}R{Math.abs(transaction.amount).toFixed(2)}
                    </p>
                    <div className="flex items-center text-sm text-gray-500">
                      {getStatusIcon(transaction.status)}
                      <span className="ml-1 capitalize">{transaction.status}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mobile Money Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 mb-2">Secure Mobile Money Integration</p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Bank-level security for all transactions</li>
                <li>• Instant top-ups from MTN MoMo, M-Pesa, and Airtel Money</li>
                <li>• Real-time transaction notifications</li>
                <li>• 24/7 customer support for payment issues</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}