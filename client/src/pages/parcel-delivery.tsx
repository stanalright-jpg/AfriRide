import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, Truck, MapPin, Clock, Camera, FileText, DollarSign } from 'lucide-react';
import { useLocation } from "wouter";
import { useAuth } from '@/contexts/auth-context';
import { useCountry } from '@/components/country-selector';
import { formatCurrency, getLocalizedPricing } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { ServicePageLayout, ServiceCard, ServiceButton } from '@/components/service-page-layout';

export default function ParcelDeliveryPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    senderName: user?.name || '',
    senderPhone: user?.phone || '',
    receiverName: '',
    receiverPhone: '',
    pickupAddress: '',
    dropoffAddress: '',
    packageType: '',
    weight: '',
    declaredValue: '',
    deliveryInstructions: '',
    isFragile: false,
    requiresSignature: false,
  });

  const [selectedVehicle, setSelectedVehicle] = useState('');
  
  const countryId = selectedCountry?.id || 'za';
  const localPricing = getLocalizedPricing(countryId);

  const packageTypes = [
    { id: 'document', name: 'Document', description: 'Letters, contracts, certificates', icon: FileText },
    { id: 'small_package', name: 'Small Package', description: 'Up to 5kg, fits in a bag', icon: Package },
    { id: 'medium_package', name: 'Medium Package', description: '5-20kg, fits in car trunk', icon: Package },
    { id: 'large_package', name: 'Large Package', description: '20-50kg, needs van/bakkie', icon: Truck },
    { id: 'fragile', name: 'Fragile Item', description: 'Requires special handling', icon: Package },
    { id: 'electronics', name: 'Electronics', description: 'Phones, laptops, gadgets', icon: Package },
  ];

  const vehicleTypes = [
    {
      id: 'motorcycle',
      name: 'Motorcycle',
      description: 'Documents and small packages',
      maxWeight: '5kg',
      basePrice: localPricing.parcel_delivery * 0.8,
      estimatedTime: '20-30 min',
      suitableFor: ['document', 'small_package']
    },
    {
      id: 'sedan',
      name: 'Sedan',
      description: 'Small to medium packages',
      maxWeight: '20kg',
      basePrice: localPricing.parcel_delivery,
      estimatedTime: '30-45 min',
      suitableFor: ['document', 'small_package', 'medium_package', 'electronics']
    },
    {
      id: 'bakkie',
      name: 'Bakkie/Pickup',
      description: 'Large packages and furniture',
      maxWeight: '500kg',
      basePrice: localPricing.large_delivery,
      estimatedTime: '45-60 min',
      suitableFor: ['medium_package', 'large_package', 'fragile', 'electronics']
    },
    {
      id: 'van',
      name: 'Van',
      description: 'Bulk deliveries and appliances',
      maxWeight: '1000kg',
      basePrice: localPricing.large_delivery * 1.2,
      estimatedTime: '60-90 min',
      suitableFor: ['large_package', 'fragile', 'electronics']
    }
  ];

  const filteredVehicles = vehicleTypes.filter(vehicle => 
    !formData.packageType || vehicle.suitableFor.includes(formData.packageType)
  );

  const calculateEstimate = () => {
    if (!selectedVehicle || !formData.weight) return 0;
    
    const vehicle = vehicleTypes.find(v => v.id === selectedVehicle);
    if (!vehicle) return 0;
    
    const weight = parseFloat(formData.weight) || 0;
    const basePrice = vehicle.basePrice;
    const weightSurcharge = weight > 10 ? (weight - 10) * 2 : 0;
    const fragileSurcharge = formData.isFragile ? basePrice * 0.2 : 0;
    
    return basePrice + weightSurcharge + fragileSurcharge;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.receiverName || !formData.receiverPhone || !formData.pickupAddress || !formData.dropoffAddress || !selectedVehicle) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const deliveryData = {
      ...formData,
      senderId: user?.id,
      vehicleType: selectedVehicle,
      estimatedCost: calculateEstimate(),
      trackingNumber: `AFR-${Date.now()}`,
    };

    try {
      const response = await fetch('/api/parcel-deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deliveryData),
      });

      if (response.ok) {
        toast({
          title: "Delivery Requested",
          description: "Your parcel delivery has been requested successfully!",
        });
        setLocation('/passenger');
      } else {
        throw new Error('Failed to request delivery');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to request delivery. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setLocation("/passenger")}
            className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30"
          >
            <ArrowLeft className="text-white w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">📦 Parcel Delivery</h1>
          <div className="w-10 h-10"></div>
        </div>
      </div>

      <div className="container mx-auto p-4 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sender Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Sender Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="senderName">Sender Name</Label>
                  <Input
                    id="senderName"
                    value={formData.senderName}
                    onChange={(e) => setFormData({...formData, senderName: e.target.value})}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="senderPhone">Sender Phone</Label>
                  <Input
                    id="senderPhone"
                    value={formData.senderPhone}
                    onChange={(e) => setFormData({...formData, senderPhone: e.target.value})}
                    placeholder={selectedCountry?.dialCode + " Phone number"}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="pickupAddress">Pickup Address</Label>
                <Input
                  id="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({...formData, pickupAddress: e.target.value})}
                  placeholder="Where should we collect the parcel?"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Receiver Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Receiver Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="receiverName">Receiver Name</Label>
                  <Input
                    id="receiverName"
                    value={formData.receiverName}
                    onChange={(e) => setFormData({...formData, receiverName: e.target.value})}
                    placeholder="Recipient's name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="receiverPhone">Receiver Phone</Label>
                  <Input
                    id="receiverPhone"
                    value={formData.receiverPhone}
                    onChange={(e) => setFormData({...formData, receiverPhone: e.target.value})}
                    placeholder={selectedCountry?.dialCode + " Phone number"}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="dropoffAddress">Delivery Address</Label>
                <Input
                  id="dropoffAddress"
                  value={formData.dropoffAddress}
                  onChange={(e) => setFormData({...formData, dropoffAddress: e.target.value})}
                  placeholder="Where should we deliver the parcel?"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Package Information */}
          <Card>
            <CardHeader>
              <CardTitle>Package Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="packageType">Package Type</Label>
                <Select value={formData.packageType} onValueChange={(value) => setFormData({...formData, packageType: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select package type" />
                  </SelectTrigger>
                  <SelectContent>
                    {packageTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div className="flex items-center space-x-2">
                          <type.icon className="h-4 w-4" />
                          <div>
                            <div className="font-medium">{type.name}</div>
                            <div className="text-sm text-gray-500">{type.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="0.5"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="declaredValue">Declared Value (Optional)</Label>
                  <Input
                    id="declaredValue"
                    type="number"
                    value={formData.declaredValue}
                    onChange={(e) => setFormData({...formData, declaredValue: e.target.value})}
                    placeholder="For insurance purposes"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="deliveryInstructions">Delivery Instructions</Label>
                <Textarea
                  id="deliveryInstructions"
                  value={formData.deliveryInstructions}
                  onChange={(e) => setFormData({...formData, deliveryInstructions: e.target.value})}
                  placeholder="Special instructions for delivery (e.g., 'Leave at gate', 'Call on arrival')"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Truck className="h-5 w-5" />
                <span>Choose Vehicle</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredVehicles.map((vehicle) => (
                  <Card
                    key={vehicle.id}
                    className={`cursor-pointer transition-all ${
                      selectedVehicle === vehicle.id
                        ? "border-2 border-orange-500 shadow-lg"
                        : "border border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedVehicle(vehicle.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{vehicle.name}</h3>
                        <Badge variant="outline">{vehicle.maxWeight}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{vehicle.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-500">{vehicle.estimatedTime}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4 text-orange-500" />
                          <span className="font-semibold text-orange-600">
                            {formatCurrency(vehicle.basePrice, countryId)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Cost Estimate */}
          {selectedVehicle && formData.weight && (
            <Card>
              <CardHeader>
                <CardTitle>Cost Estimate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Base fare:</span>
                    <span>{formatCurrency(vehicleTypes.find(v => v.id === selectedVehicle)?.basePrice || 0, countryId)}</span>
                  </div>
                  {parseFloat(formData.weight) > 10 && (
                    <div className="flex justify-between">
                      <span>Weight surcharge:</span>
                      <span>{formatCurrency((parseFloat(formData.weight) - 10) * 2, countryId)}</span>
                    </div>
                  )}
                  {formData.isFragile && (
                    <div className="flex justify-between">
                      <span>Fragile handling:</span>
                      <span>{formatCurrency((vehicleTypes.find(v => v.id === selectedVehicle)?.basePrice || 0) * 0.2, countryId)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total estimate:</span>
                    <span className="text-orange-600">{formatCurrency(calculateEstimate(), countryId)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-lg"
            disabled={!selectedVehicle || !formData.weight}
          >
            Request Parcel Delivery
          </Button>
        </form>
      </div>
    </div>
  );
}