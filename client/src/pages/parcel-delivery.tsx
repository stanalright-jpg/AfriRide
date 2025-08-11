import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Package, Truck, MapPin, Clock, FileText, DollarSign, Car, Shield, Zap, Scale, AlertTriangle, Users, Bike } from 'lucide-react';
import { useLocation } from "wouter";
import { useAuth } from '@/contexts/auth-context';
import { useCountry } from '@/components/country-selector';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ServicePageLayout } from '@/components/service-page-layout';
import { MapContainer } from "@/components/map-container";

interface ParcelRequest {
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  pickupAddress: string;
  dropoffAddress: string;
  packageType: string;
  weight: string;
  dimensions?: string;
  declaredValue: string;
  deliveryInstructions: string;
  isFragile: boolean;
  requiresSignature: boolean;
  urgency: string;
  paymentMethod: string;
  fare: string;
}

interface VehicleOption {
  type: string;
  name: string;
  desc: string;
  icon: React.ReactNode;
  basePrice: number;
  perKmRate: number;
  maxWeight: string;
  eta: string;
  suitableFor: string[];
  features: string[];
}

export default function ParcelDeliveryPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<ParcelRequest>({
    senderName: user?.name || '',
    senderPhone: user?.phone || '',
    receiverName: '',
    receiverPhone: '',
    pickupAddress: '',
    dropoffAddress: '',
    packageType: '',
    weight: '',
    dimensions: '',
    declaredValue: '',
    deliveryInstructions: '',
    isFragile: false,
    requiresSignature: false,
    urgency: 'standard',
    paymentMethod: 'cash',
    fare: '0',
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [estimatedDistance, setEstimatedDistance] = useState(5);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  const packageTypes = [
    { id: 'document', name: 'Documents', description: 'Letters, contracts, certificates', icon: <FileText className="w-6 h-6" />, maxWeight: '2kg' },
    { id: 'small_package', name: 'Small Package', description: 'Up to 5kg, fits in a bag', icon: <Package className="w-6 h-6" />, maxWeight: '5kg' },
    { id: 'medium_package', name: 'Medium Package', description: '5-20kg, fits in car trunk', icon: <Package className="w-6 h-6" />, maxWeight: '20kg' },
    { id: 'large_package', name: 'Large Package', description: '20-50kg, needs van/bakkie', icon: <Truck className="w-6 h-6" />, maxWeight: '50kg' },
    { id: 'fragile', name: 'Fragile Items', description: 'Requires special handling', icon: <AlertTriangle className="w-6 h-6" />, maxWeight: '25kg' },
    { id: 'electronics', name: 'Electronics', description: 'Phones, laptops, gadgets', icon: <Zap className="w-6 h-6" />, maxWeight: '15kg' },
  ];

  const vehicleOptions: VehicleOption[] = [
    {
      type: 'motorcycle',
      name: 'Motorcycle',
      desc: 'Fast delivery for documents & small packages',
      icon: <Bike className="w-6 h-6" />,
      basePrice: 20,
      perKmRate: 2.5,
      maxWeight: '5kg',
      eta: '15-25 min',
      suitableFor: ['document', 'small_package'],
      features: ['Fastest delivery', 'Traffic-friendly', 'Low cost', 'Documents safe']
    },
    {
      type: 'sedan',
      name: 'Sedan Car',
      desc: 'Secure transport for medium packages',
      icon: <Car className="w-6 h-6" />,
      basePrice: 30,
      perKmRate: 3.5,
      maxWeight: '25kg',
      eta: '20-35 min',
      suitableFor: ['document', 'small_package', 'medium_package', 'electronics', 'fragile'],
      features: ['Climate controlled', 'Secure trunk', 'GPS tracking', 'Insurance covered']
    },
    {
      type: 'bakkie',
      name: 'Bakkie/Pickup',
      desc: 'Heavy items & bulk deliveries',
      icon: <Truck className="w-6 h-6" />,
      basePrice: 50,
      perKmRate: 4.5,
      maxWeight: '100kg',
      eta: '30-45 min',
      suitableFor: ['medium_package', 'large_package', 'fragile', 'electronics'],
      features: ['Heavy lifting', 'Large capacity', 'Loading assistance', 'Furniture safe']
    }
  ];

  const createParcelMutation = useMutation({
    mutationFn: async (data: ParcelRequest) => {
      const response = await fetch("/api/parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          passengerId: user?.id,
          rideType: 'parcel_delivery',
          pickupLocation: JSON.stringify({ address: data.pickupAddress }),
          dropoffLocation: JSON.stringify({ address: data.dropoffAddress }),
        }),
      });
      if (!response.ok) throw new Error("Failed to create parcel delivery");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Parcel Delivery Requested!",
        description: "Finding the best driver for your package...",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/parcels"] });
      setLocation("/active-ride");
    },
    onError: () => {
      toast({
        title: "Request Failed",
        description: "Unable to request parcel delivery. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Calculate pricing when package details change
  useEffect(() => {
    if (formData.packageType && formData.weight) {
      setIsCalculatingPrice(true);
      const timer = setTimeout(() => {
        const weightNum = parseFloat(formData.weight) || 1;
        const urgencyMultiplier = formData.urgency === 'express' ? 1.5 : formData.urgency === 'same_day' ? 1.2 : 1;
        const fragileMultiplier = formData.isFragile ? 1.3 : 1;
        
        // Find suitable vehicle based on package type and weight
        const suitableVehicles = vehicleOptions.filter(v => 
          v.suitableFor.includes(formData.packageType) && 
          parseFloat(v.maxWeight) >= weightNum
        );
        
        if (suitableVehicles.length > 0) {
          const bestVehicle = suitableVehicles[0]; // Choose the most economical suitable option
          const calculatedFare = (bestVehicle.basePrice + (bestVehicle.perKmRate * estimatedDistance)) 
            * urgencyMultiplier * fragileMultiplier;
          updateFormData("fare", calculatedFare.toFixed(2));
        }
        setIsCalculatingPrice(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [formData.packageType, formData.weight, formData.urgency, formData.isFragile, estimatedDistance]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to request parcel delivery.",
        variant: "destructive",
      });
      setLocation("/auth");
      return;
    }
    createParcelMutation.mutate(formData);
  };

  const updateFormData = (field: keyof ParcelRequest, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getCurrentPrice = () => {
    const weightNum = parseFloat(formData.weight) || 1;
    const urgencyMultiplier = formData.urgency === 'express' ? 1.5 : formData.urgency === 'same_day' ? 1.2 : 1;
    const fragileMultiplier = formData.isFragile ? 1.3 : 1;
    
    const suitableVehicles = vehicleOptions.filter(v => 
      v.suitableFor.includes(formData.packageType) && 
      parseFloat(v.maxWeight) >= weightNum
    );
    
    if (suitableVehicles.length > 0) {
      const bestVehicle = suitableVehicles[0];
      return (bestVehicle.basePrice + (bestVehicle.perKmRate * estimatedDistance)) 
        * urgencyMultiplier * fragileMultiplier;
    }
    return 0;
  };

  return (
    <ServicePageLayout 
      title="Parcel Delivery" 
      subtitle="Fast, secure package delivery across Africa"
      backTo="/passenger"
    >
      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center space-x-4">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 1 ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}>1</div>
          <div className={`w-8 h-1 ${currentStep >= 2 ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 2 ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}>2</div>
          <div className={`w-8 h-1 ${currentStep >= 3 ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 3 ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}>3</div>
        </div>
      </div>

      {currentStep === 1 && (
        <div className="space-y-6">
          {/* Package Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2 text-blue-600" />
                Package Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Package Type Selection */}
              <div>
                <Label className="text-sm font-semibold mb-3 block">📦 What are you sending?</Label>
                <div className="grid grid-cols-2 gap-3">
                  {packageTypes.map((type) => (
                    <div
                      key={type.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        formData.packageType === type.id
                          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => updateFormData("packageType", type.id)}
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`p-2 rounded-lg ${
                          formData.packageType === type.id ? 'bg-blue-500 text-white' : 'bg-gray-100'
                        }`}>
                          {type.icon}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm">{type.name}</h4>
                          <p className="text-xs text-gray-600">{type.description}</p>
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full mt-1 inline-block">
                            Max {type.maxWeight}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weight and Dimensions */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight" className="flex items-center">
                    <Scale className="w-4 h-4 mr-1" />
                    Weight (kg)
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="e.g. 2.5"
                    value={formData.weight}
                    onChange={(e) => updateFormData("weight", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="dimensions">Dimensions (optional)</Label>
                  <Input
                    id="dimensions"
                    placeholder="L x W x H (cm)"
                    value={formData.dimensions || ""}
                    onChange={(e) => updateFormData("dimensions", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Declared Value */}
              <div>
                <Label htmlFor="value">Declared Value (ZAR)</Label>
                <Input
                  id="value"
                  type="number"
                  placeholder="Package value for insurance"
                  value={formData.declaredValue}
                  onChange={(e) => updateFormData("declaredValue", e.target.value)}
                  className="mt-1"
                />
              </div>

              {/* Special Options */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    <Label>Fragile item (requires special handling)</Label>
                  </div>
                  <Switch
                    checked={formData.isFragile}
                    onCheckedChange={(checked) => updateFormData("isFragile", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <Label>Signature required on delivery</Label>
                  </div>
                  <Switch
                    checked={formData.requiresSignature}
                    onCheckedChange={(checked) => updateFormData("requiresSignature", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Locations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                Pickup & Delivery Locations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="pickup" className="text-sm font-semibold">📍 Pickup Address</Label>
                <Input
                  id="pickup"
                  placeholder="Enter pickup address or landmark"
                  value={formData.pickupAddress}
                  onChange={(e) => updateFormData("pickupAddress", e.target.value)}
                  className="mt-1 text-lg py-3"
                />
              </div>
              <div>
                <Label htmlFor="dropoff" className="text-sm font-semibold">🎯 Delivery Address</Label>
                <Input
                  id="dropoff"
                  placeholder="Enter delivery address or landmark"
                  value={formData.dropoffAddress}
                  onChange={(e) => updateFormData("dropoffAddress", e.target.value)}
                  className="mt-1 text-lg py-3"
                />
              </div>
            </CardContent>
          </Card>

          {/* Map Container */}
          <Card>
            <CardContent className="p-0">
              <div style={{ height: '250px', width: '100%' }}>
                <MapContainer 
                  pickup={formData.pickupAddress}
                  dropoff={formData.dropoffAddress}
                />
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={() => setCurrentStep(2)}
            className="w-full py-3 text-lg"
            disabled={!formData.packageType || !formData.weight || !formData.pickupAddress || !formData.dropoffAddress}
          >
            Continue to Contact Details →
          </Button>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-600" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="senderName">Sender Name</Label>
                  <Input
                    id="senderName"
                    value={formData.senderName}
                    onChange={(e) => updateFormData("senderName", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="senderPhone">Sender Phone</Label>
                  <Input
                    id="senderPhone"
                    value={formData.senderPhone}
                    onChange={(e) => updateFormData("senderPhone", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="receiverName">Receiver Name</Label>
                  <Input
                    id="receiverName"
                    placeholder="Who will receive the package?"
                    value={formData.receiverName}
                    onChange={(e) => updateFormData("receiverName", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="receiverPhone">Receiver Phone</Label>
                  <Input
                    id="receiverPhone"
                    placeholder="Receiver's contact number"
                    value={formData.receiverPhone}
                    onChange={(e) => updateFormData("receiverPhone", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-600" />
                Delivery Speed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { value: 'standard', name: 'Standard Delivery', desc: '1-2 hours delivery', extra: '' },
                  { value: 'same_day', name: 'Same Day', desc: 'Within 4-6 hours', extra: '+20%' },
                  { value: 'express', name: 'Express Delivery', desc: 'Within 1 hour', extra: '+50%' }
                ].map((option) => (
                  <div
                    key={option.value}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.urgency === option.value
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => updateFormData("urgency", option.value)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">{option.name}</h4>
                        <p className="text-sm text-gray-600">{option.desc}</p>
                      </div>
                      {option.extra && (
                        <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                          {option.extra}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Special Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Instructions (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Any special delivery instructions, gate codes, or notes for the driver..."
                value={formData.deliveryInstructions}
                onChange={(e) => updateFormData("deliveryInstructions", e.target.value)}
                rows={3}
              />
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setCurrentStep(1)}
              className="flex-1 py-3"
            >
              ← Back
            </Button>
            <Button 
              onClick={() => setCurrentStep(3)}
              className="flex-1 py-3"
              disabled={!formData.senderName || !formData.receiverName || !formData.receiverPhone}
            >
              Continue to Confirmation →
            </Button>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Delivery Summary */}
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-800">
                <Package className="w-5 h-5 mr-2" />
                Delivery Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Package:</span>
                <span className="font-semibold">{packageTypes.find(p => p.id === formData.packageType)?.name} ({formData.weight}kg)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">From:</span>
                <span className="font-semibold text-right max-w-xs truncate">{formData.pickupAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">To:</span>
                <span className="font-semibold text-right max-w-xs truncate">{formData.dropoffAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Recipient:</span>
                <span className="font-semibold">{formData.receiverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Speed:</span>
                <span className="font-semibold capitalize">{formData.urgency.replace('_', ' ')}</span>
              </div>
              {formData.isFragile && (
                <div className="flex items-center space-x-2 bg-orange-100 p-2 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <span className="text-orange-800 text-sm font-semibold">Fragile handling required</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-2">
                <span className="font-bold text-lg">Total Cost:</span>
                <span className="font-bold text-xl text-blue-600">
                  {formatCurrency(getCurrentPrice(), selectedCountry)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-blue-600" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={formData.paymentMethod} onValueChange={(value) => updateFormData("paymentMethod", value)}>
                <SelectTrigger className="py-3 text-lg">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">💵 Cash on Pickup</SelectItem>
                  <SelectItem value="ozow">🏦 Ozow Instant EFT</SelectItem>
                  <SelectItem value="snapscan">📱 SnapScan QR Code</SelectItem>
                  <SelectItem value="payfast">💳 PayFast Card Payment</SelectItem>
                  <SelectItem value="wallet">👛 AfriRide Wallet</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setCurrentStep(2)}
              className="flex-1 py-3"
            >
              ← Back
            </Button>
            <Button 
              type="submit" 
              disabled={createParcelMutation.isPending}
              className="flex-1 py-3 text-lg font-semibold"
            >
              {createParcelMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Requesting...</span>
                </div>
              ) : (
                `Book Delivery • ${formatCurrency(getCurrentPrice(), selectedCountry)}`
              )}
            </Button>
          </div>
        </form>
      )}
    </ServicePageLayout>
  );
}