import { useState } from "react";
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLanguage } from "@/contexts/language-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface WalletTransaction {
  id: number;
  amount: string;
  type: string;
  description: string;
  createdAt: string;
}

interface WalletCardProps {
  userId: number;
}

export function WalletCard({ userId }: WalletCardProps) {
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: balance = "0.00", isLoading: balanceLoading } = useQuery({
    queryKey: ["/api/wallet/balance", userId],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/wallet/transactions", userId],
  });

  const topUpMutation = useMutation({
    mutationFn: async (data: { amount: string; method: string }) => {
      return apiRequest("/api/wallet/topup", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/transactions"] });
      setIsTopUpOpen(false);
      setAmount("");
      toast({
        title: "Top-up Successful",
        description: "Your wallet has been topped up successfully",
      });
    },
    onError: () => {
      toast({
        title: "Top-up Failed", 
        description: "Please try again or contact support",
        variant: "destructive",
      });
    },
  });

  const handleTopUp = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    topUpMutation.mutate({ amount, method: paymentMethod });
  };

  const paymentMethods = [
    { id: "mpesa", name: "M-Pesa", icon: "📱" },
    { id: "ecocash", name: "EcoCash", icon: "💳" },
    { id: "orange_money", name: "Orange Money", icon: "🟠" },
    { id: "payfast", name: "PayFast", icon: "💰" },
  ];

  return (
    <Card className="bg-gradient-to-br from-green-500 to-orange-500 text-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          AfriRide Wallet
        </CardTitle>
        <Dialog open={isTopUpOpen} onOpenChange={setIsTopUpOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Top Up
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Top Up Wallet</DialogTitle>
              <DialogDescription>
                Add money to your AfriRide wallet using mobile money or bank transfer
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (R)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div>
                <Label>Payment Method</Label>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  {paymentMethods.map((method) => (
                    <div key={method.id} className="flex items-center space-x-2">
                      <RadioGroupItem value={method.id} id={method.id} />
                      <Label htmlFor={method.id} className="flex items-center gap-2">
                        <span>{method.icon}</span>
                        {method.name}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <Button 
                onClick={handleTopUp} 
                disabled={topUpMutation.isPending}
                className="w-full"
              >
                {topUpMutation.isPending ? "Processing..." : "Top Up Wallet"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      
      <CardContent>
        <div className="text-3xl font-bold mb-4">
          {balanceLoading ? "Loading..." : `R ${balance}`}
        </div>
        
        <div className="space-y-2">
          <h4 className="font-medium text-sm opacity-90">Recent Transactions</h4>
          {transactionsLoading ? (
            <div className="text-sm opacity-75">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="text-sm opacity-75">No transactions yet</div>
          ) : (
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {transactions.slice(0, 3).map((transaction: WalletTransaction) => (
                <div key={transaction.id} className="flex items-center justify-between text-sm bg-white/10 p-2 rounded">
                  <div className="flex items-center gap-2">
                    {transaction.type === 'credit' ? (
                      <ArrowDownLeft className="h-3 w-3 text-green-300" />
                    ) : (
                      <ArrowUpRight className="h-3 w-3 text-red-300" />
                    )}
                    <span className="truncate">{transaction.description}</span>
                  </div>
                  <span className={transaction.type === 'credit' ? 'text-green-300' : 'text-red-300'}>
                    {transaction.type === 'credit' ? '+' : '-'}R {transaction.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}