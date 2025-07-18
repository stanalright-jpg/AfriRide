import { Card, CardContent } from "@/components/ui/card";
import { Shield, UserCheck, MapPin, Phone } from "lucide-react";

export function LadiesOnlyInfo() {
  return (
    <Card className="border-pink-200 bg-pink-50">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="text-white w-4 h-4" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-pink-800 mb-1">Ladies-Only Ride</h3>
            <p className="text-pink-700 text-sm mb-3">
              This ride will be matched only with verified female drivers for enhanced safety and comfort.
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-xs text-pink-600">
                <UserCheck className="w-3 h-3" />
                <span>Female driver verification required</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-pink-600">
                <MapPin className="w-3 h-3" />
                <span>Real-time tracking and safety features</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-pink-600">
                <Phone className="w-3 h-3" />
                <span>24/7 emergency support available</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}