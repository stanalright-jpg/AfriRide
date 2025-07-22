import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Car, Calendar, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface VehicleVerificationProps {
  onVerificationComplete: (result: any) => void;
}

export function VehicleVerification({ onVerificationComplete }: VehicleVerificationProps) {
  const [vehicleYear, setVehicleYear] = useState<number>(new Date().getFullYear() - 5);
  const [vehicleType, setVehicleType] = useState<string>("car");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 15; // Show years up to 15 years old
  const years = Array.from({ length: 16 }, (_, i) => currentYear - i);

  const vehicleTypes = [
    { value: "car", label: "Car", icon: "🚗", maxAge: 11 },
    { value: "scooter", label: "Scooter", icon: "🛵", maxAge: 8 },
    { value: "motorcycle", label: "Motorcycle", icon: "🏍️", maxAge: 10 },
    { value: "bakkie", label: "Bakkie/Pickup", icon: "🚛", maxAge: 12 }
  ];

  const verifyVehicleAge = async () => {
    setIsVerifying(true);
    
    try {
      const response = await apiRequest("/api/drivers/verify-vehicle-age", {
        method: "POST",
        body: JSON.stringify({
          vehicleYear,
          vehicleType,
          currentYear
        })
      });

      setVerificationResult(response);
      onVerificationComplete(response);
      
      toast({
        title: response.isEligible ? "Vehicle Eligible" : "Vehicle Too Old",
        description: response.message,
        variant: response.isEligible ? "default" : "destructive"
      });
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Unable to verify vehicle age. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Car className="w-5 h-5" />
          Vehicle Age Verification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="vehicle-type" className="flex items-center gap-2">
            <Car className="w-4 h-4" />
            Vehicle Type
          </Label>
          <select
            id="vehicle-type"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {vehicleTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.icon} {type.label} (Max {type.maxAge} years)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="vehicle-year" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Vehicle Year
          </Label>
          <select
            id="vehicle-year"
            value={vehicleYear}
            onChange={(e) => setVehicleYear(parseInt(e.target.value))}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {years.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500">
            Current vehicle age: {currentYear - vehicleYear} years
          </p>
        </div>

        <Button
          onClick={verifyVehicleAge}
          disabled={isVerifying}
          className="w-full"
        >
          {isVerifying ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify Vehicle Eligibility"
          )}
        </Button>

        {verificationResult && (
          <div className={`p-4 rounded-lg border ${
            verificationResult.isEligible 
              ? "bg-green-50 border-green-200" 
              : "bg-red-50 border-red-200"
          }`}>
            <div className="flex items-center gap-2 mb-2">
              {verificationResult.isEligible ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              )}
              <Badge 
                variant={verificationResult.isEligible ? "default" : "destructive"}
                className={verificationResult.isEligible ? "bg-green-100 text-green-800" : ""}
              >
                {verificationResult.isEligible ? "Eligible" : "Not Eligible"}
              </Badge>
            </div>
            
            <p className={`text-sm ${
              verificationResult.isEligible ? "text-green-800" : "text-red-800"
            }`}>
              {verificationResult.message}
            </p>

            {verificationResult.recommendations && verificationResult.recommendations.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Recommendations:</p>
                <ul className="text-xs text-gray-600 space-y-1">
                  {verificationResult.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="flex items-start gap-1">
                      <span>•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {verificationResult?.vehicleInfo && (
          <div className="bg-gray-50 p-4 rounded-lg border">
            <h4 className="font-medium text-gray-900 mb-2">Vehicle Benefits</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {verificationResult.vehicleInfo.benefits.map((benefit: string, index: number) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  {benefit}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">AfriRide Vehicle Policy</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Cars: Maximum 11 years</li>
            <li>• Scooters: Maximum 8 years (safety priority)</li>
            <li>• Motorcycles: Maximum 10 years</li>
            <li>• Bakkies: Maximum 12 years (cargo capability)</li>
            <li>• All vehicles must pass safety inspection</li>
            <li>• Insurance and registration must be current</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}