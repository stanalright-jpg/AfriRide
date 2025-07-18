import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Package, Clock, MapPin } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/simple-context";
import { useLanguage } from "@/contexts/simple-context";

export default function ParcelDelivery() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const [formData, setFormData] = useState({
    pickupAddress: "",
    deliveryAddress: "",
    packageType: "",
    packageSize: "",
    urgency: "",
    specialInstructions: "",
    recipientName: "",
    recipientPhone: ""
  });

  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);

  const packageTypes = [
    { value: "documents", label: "Documents", icon: "📄" },
    { value: "electronics", label: "Electronics", icon: "📱" },
    { value: "clothing", label: "Clothing", icon: "👕" },
    { value: "food_items", label: "Food Items", icon: "🍱" },
    { value: "gifts", label: "Gifts", icon: "🎁" },
    { value: "other", label: "Other", icon: "📦" }
  ];

  const packageSizes = [
    { value: "envelope", label: "Envelope (A4 size)", price: 25, vehicleType: "bike" },
    { value: "small_box", label: "Small Box (shoebox size)", price: 35, vehicleType: "bike" },
    { value: "medium_box", label: "Medium Box (microwave size)", price: 50, vehicleType: "car" },
    { value: "large_box", label: "Large Box (TV size)", price: 75, vehicleType: "car" }
  ];

  const urgencyOptions = [
    { value: "standard", label: "Standard (2-4 hours)", multiplier: 1 },
    { value: "express", label: "Express (1-2 hours)", multiplier: 1.5 },
    { value: "urgent", label: "Urgent (Under 1 hour)", multiplier: 2 }
  ];

  const calculateEstimate = () => {
    const size = packageSizes.find(s => s.value === formData.packageSize);
    const urgency = urgencyOptions.find(u => u.value === formData.urgency);
    
    if (size && urgency) {
      const baseCost = size.price;
      const urgencyCost = baseCost * urgency.multiplier;
      setEstimatedCost(urgencyCost);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'packageSize' || field === 'urgency') {
      setTimeout(calculateEstimate, 100);
    }
  };

  const handleSubmit = () => {
    // Create parcel delivery request
    setLocation("/payment-selection");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/service-selection")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Send a Parcel</h1>
            <p className="text-sm text-gray-600">Quick delivery of documents and small items</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Pickup & Delivery Addresses */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-blue-500" />
              Pickup & Delivery
            </h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="pickup">Pickup Address</Label>
                <Input
                  id="pickup"
                  placeholder="Enter pickup address..."
                  value={formData.pickupAddress}
                  onChange={(e) => handleInputChange("pickupAddress", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="delivery">Delivery Address</Label>
                <Input
                  id="delivery"
                  placeholder="Enter delivery address..."
                  value={formData.deliveryAddress}
                  onChange={(e) => handleInputChange("deliveryAddress", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Package Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2 text-blue-500" />
              Package Details
            </h3>
            <div className="space-y-4">
              <div>
                <Label>Package Type</Label>
                <Select value={formData.packageType} onValueChange={(value) => handleInputChange("packageType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="What are you sending?" />
                  </SelectTrigger>
                  <SelectContent>
                    {packageTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Package Size</Label>
                <Select value={formData.packageSize} onValueChange={(value) => handleInputChange("packageSize", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select package size" />
                  </SelectTrigger>
                  <SelectContent>
                    {packageSizes.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label} - R{size.price} ({size.vehicleType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Delivery Urgency</Label>
                <Select value={formData.urgency} onValueChange={(value) => handleInputChange("urgency", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="How urgent is this delivery?" />
                  </SelectTrigger>
                  <SelectContent>
                    {urgencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <Clock className="w-4 h-4 mr-2 inline" />
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recipient Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recipient Details</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="recipientName">Recipient Name</Label>
                <Input
                  id="recipientName"
                  placeholder="Who will receive this package?"
                  value={formData.recipientName}
                  onChange={(e) => handleInputChange("recipientName", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="recipientPhone">Recipient Phone</Label>
                <Input
                  id="recipientPhone"
                  placeholder="Contact number for delivery"
                  value={formData.recipientPhone}
                  onChange={(e) => handleInputChange("recipientPhone", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Special Instructions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Special Instructions</h3>
            <Textarea
              placeholder="Any special handling instructions or notes for the driver..."
              value={formData.specialInstructions}
              onChange={(e) => handleInputChange("specialInstructions", e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>

        {/* Cost Estimate */}
        {estimatedCost && (
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Estimated Cost</h3>
              <div className="text-2xl font-bold text-blue-600">R{estimatedCost.toFixed(2)}</div>
              <p className="text-sm text-blue-600">Final cost may vary based on exact distance</p>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          className="w-full bg-blue-500 hover:bg-blue-600 py-3 text-lg"
          disabled={!formData.pickupAddress || !formData.deliveryAddress || !formData.packageSize || !formData.urgency}
        >
          Request Parcel Delivery
        </Button>
      </div>
    </div>
  );
}