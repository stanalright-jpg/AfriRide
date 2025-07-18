import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Truck, Users, Calendar, MapPin } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/simple-context";
import { useLanguage } from "@/contexts/simple-context";

export default function LargeDelivery() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const [formData, setFormData] = useState({
    pickupAddress: "",
    deliveryAddress: "",
    vehicleType: "",
    itemDescription: "",
    scheduledDate: "",
    scheduledTime: "",
    requiresHelpers: false,
    numberOfHelpers: "1",
    specialInstructions: "",
    contactPhone: ""
  });

  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);

  const vehicleTypes = [
    { 
      value: "bakkie", 
      label: "Bakkie", 
      description: "Perfect for furniture, appliances", 
      basePrice: 150,
      icon: "🚗"
    },
    { 
      value: "small_truck", 
      label: "Small Truck", 
      description: "Moving house, large furniture", 
      basePrice: 250,
      icon: "🚚"
    },
    { 
      value: "large_truck", 
      label: "Large Truck", 
      description: "Full house moves, commercial", 
      basePrice: 400,
      icon: "🚛"
    }
  ];

  const timeSlots = [
    "08:00", "09:00", "10:00", "11:00", "12:00", 
    "13:00", "14:00", "15:00", "16:00", "17:00"
  ];

  const calculateEstimate = () => {
    const vehicle = vehicleTypes.find(v => v.value === formData.vehicleType);
    if (vehicle) {
      let totalCost = vehicle.basePrice;
      
      // Add helper costs
      if (formData.requiresHelpers) {
        const helperCost = parseInt(formData.numberOfHelpers) * 50; // R50 per helper
        totalCost += helperCost;
      }
      
      setEstimatedCost(totalCost);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'vehicleType' || field === 'requiresHelpers' || field === 'numberOfHelpers') {
      setTimeout(calculateEstimate, 100);
    }
  };

  const handleSubmit = () => {
    // Create large delivery request
    setLocation("/payment-selection");
  };

  // Get tomorrow's date as minimum
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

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
            <h1 className="text-xl font-bold">Move Big Stuff</h1>
            <p className="text-sm text-gray-600">Furniture and large item transportation</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Pickup & Delivery Addresses */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-green-600" />
              Pickup & Delivery
            </h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="pickup">Pickup Address</Label>
                <Input
                  id="pickup"
                  placeholder="Where should we collect the items?"
                  value={formData.pickupAddress}
                  onChange={(e) => handleInputChange("pickupAddress", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="delivery">Delivery Address</Label>
                <Input
                  id="delivery"
                  placeholder="Where should we deliver the items?"
                  value={formData.deliveryAddress}
                  onChange={(e) => handleInputChange("deliveryAddress", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle Selection */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-green-600" />
              Vehicle Type
            </h3>
            <div className="space-y-3">
              {vehicleTypes.map((vehicle) => (
                <div
                  key={vehicle.value}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    formData.vehicleType === vehicle.value
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => handleInputChange("vehicleType", vehicle.value)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{vehicle.icon}</span>
                      <div>
                        <h4 className="font-semibold">{vehicle.label}</h4>
                        <p className="text-sm text-gray-600">{vehicle.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">R{vehicle.basePrice}</p>
                      <p className="text-sm text-gray-500">Base price</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Item Description */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">What are you moving?</h3>
            <Textarea
              placeholder="Describe the items you need to move (e.g., 3-seater couch, dining table, washing machine...)"
              value={formData.itemDescription}
              onChange={(e) => handleInputChange("itemDescription", e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>

        {/* Scheduling */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-green-600" />
              Schedule Pickup
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Pickup Date</Label>
                <Input
                  id="date"
                  type="date"
                  min={minDate}
                  value={formData.scheduledDate}
                  onChange={(e) => handleInputChange("scheduledDate", e.target.value)}
                />
              </div>
              <div>
                <Label>Pickup Time</Label>
                <Select value={formData.scheduledTime} onValueChange={(value) => handleInputChange("scheduledTime", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Helper Options */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2 text-green-600" />
              Helper Options
            </h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="helpers"
                  checked={formData.requiresHelpers}
                  onCheckedChange={(checked) => handleInputChange("requiresHelpers", checked as boolean)}
                />
                <Label htmlFor="helpers">I need helpers to load/unload items</Label>
              </div>
              
              {formData.requiresHelpers && (
                <div>
                  <Label>Number of Helpers</Label>
                  <Select value={formData.numberOfHelpers} onValueChange={(value) => handleInputChange("numberOfHelpers", value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Helper (R50)</SelectItem>
                      <SelectItem value="2">2 Helpers (R100)</SelectItem>
                      <SelectItem value="3">3 Helpers (R150)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-600 mt-1">R50 per helper for loading and unloading</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contact & Instructions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Additional Details</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="phone">Contact Phone</Label>
                <Input
                  id="phone"
                  placeholder="Phone number for coordination"
                  value={formData.contactPhone}
                  onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="instructions">Special Instructions</Label>
                <Textarea
                  id="instructions"
                  placeholder="Any special instructions for the pickup or delivery (e.g., stairs, narrow doorways, fragile items...)"
                  value={formData.specialInstructions}
                  onChange={(e) => handleInputChange("specialInstructions", e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Estimate */}
        {estimatedCost && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-green-800 mb-2">Estimated Cost</h3>
              <div className="text-2xl font-bold text-green-600">R{estimatedCost.toFixed(2)}</div>
              <div className="text-sm text-green-600 mt-2">
                <p>• Base vehicle cost included</p>
                {formData.requiresHelpers && (
                  <p>• {formData.numberOfHelpers} helper(s) included</p>
                )}
                <p>• Final cost may vary based on distance and complexity</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          className="w-full bg-green-600 hover:bg-green-700 py-3 text-lg"
          disabled={!formData.pickupAddress || !formData.deliveryAddress || !formData.vehicleType || !formData.scheduledDate}
        >
          Request Large Item Delivery
        </Button>
      </div>
    </div>
  );
}