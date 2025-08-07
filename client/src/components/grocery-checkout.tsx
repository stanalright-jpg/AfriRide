import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { MapPin, CreditCard, Clock, User } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { GroceryStore, GroceryProduct } from "@shared/schema";

interface CartItem {
  product: GroceryProduct;
  quantity: number;
}

interface GroceryCheckoutProps {
  store: GroceryStore;
  cart: CartItem[];
  onOrderComplete: () => void;
  onBack: () => void;
}

export function GroceryCheckout({ store, cart, onOrderComplete, onBack }: GroceryCheckoutProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const subtotal = cart.reduce((total, item) => total + (parseFloat(item.product.price.toString()) * item.quantity), 0);
  const deliveryFee = parseFloat(store.deliveryFee || "0");
  const serviceFee = subtotal * 0.05; // 5% service fee
  const total = subtotal + deliveryFee + serviceFee;

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      toast({ title: "Please enter a delivery address", variant: "destructive" });
      return;
    }

    if (!phoneNumber.trim()) {
      toast({ title: "Please enter your phone number", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        storeId: store.id,
        customerId: 1, // TODO: Get from auth context
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        })),
        subtotal: subtotal.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
        serviceFee: serviceFee.toFixed(2),
        totalAmount: total.toFixed(2),
        deliveryAddress,
        paymentMethod,
        specialInstructions,
        customerPhone: phoneNumber,
        status: "pending"
      };

      const response = await fetch("/api/grocery/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        toast({ 
          title: "Order placed successfully!", 
          description: "A personal shopper will be assigned soon"
        });
        onOrderComplete();
      } else {
        throw new Error("Failed to place order");
      }
    } catch (error) {
      console.error("Order error:", error);
      toast({ 
        title: "Order failed", 
        description: "Please try again or contact support",
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          ← Back to Cart
        </Button>
        <h1 className="text-2xl font-bold">Checkout - {store.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Details */}
        <div className="space-y-6">
          {/* Delivery Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="address">Full Address</Label>
                <Textarea
                  id="address"
                  placeholder="Enter your full delivery address including street, suburb, and city"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+27 XX XXX XXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash">Cash on Delivery</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card">Card Payment (Pay driver)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="ozow" id="ozow" />
                  <Label htmlFor="ozow">Ozow Instant EFT</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="snapscan" id="snapscan" />
                  <Label htmlFor="snapscan">SnapScan QR Code</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Special Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Special Instructions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Any special requests, substitution preferences, or delivery instructions..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{item.product.name}</div>
                      <div className="text-xs text-gray-500">{item.product.brand}</div>
                      <div className="text-xs">Qty: {item.quantity}</div>
                    </div>
                    <div className="text-sm font-medium">
                      R{(parseFloat(item.product.price.toString()) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Pricing Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee:</span>
                  <span>R{deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Service Fee (5%):</span>
                  <span>R{serviceFee.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>R{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-sm">
                <div className="flex items-center gap-2 font-medium mb-1">
                  <Clock className="w-4 h-4" />
                  Estimated Delivery
                </div>
                <div>{store.estimatedDeliveryTime || 90} minutes</div>
                <div className="text-xs text-gray-600 mt-1">
                  A personal shopper will shop for you and handle substitutions
                </div>
              </div>

              <Button 
                onClick={handlePlaceOrder}
                disabled={isSubmitting || !deliveryAddress.trim() || !phoneNumber.trim()}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? "Placing Order..." : `Place Order - R${total.toFixed(2)}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}