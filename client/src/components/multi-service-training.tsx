import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  GraduationCap, 
  Car, 
  Utensils, 
  ShoppingCart, 
  Package, 
  Clock, 
  Star,
  TrendingUp,
  Award
} from "lucide-react";

interface MultiServiceTrainingProps {
  driverId?: number;
}

export function MultiServiceTraining({ driverId }: MultiServiceTrainingProps) {
  const { data: training, isLoading } = useQuery({
    queryKey: ["/api/drivers/training/multi-service", driverId],
  });

  if (isLoading || !training) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const serviceIcons = {
    rides: Car,
    food: Utensils,
    grocery: ShoppingCart,
    parcel: Package
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Multi-Service Driver Training
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            {training.modules.map((module: any) => {
              const IconComponent = serviceIcons[module.service as keyof typeof serviceIcons];
              return (
                <div key={module.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <IconComponent className="w-5 h-5 text-orange-500" />
                      <div>
                        <h4 className="font-medium">{module.title}</h4>
                        <p className="text-sm text-gray-600 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {module.duration} minutes
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {module.required && (
                        <Badge variant="destructive" className="text-xs">Required</Badge>
                      )}
                      <Badge variant="secondary" className="text-xs">
                        {module.service}
                      </Badge>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-gray-700 mb-2">Topics covered:</p>
                    <div className="flex flex-wrap gap-1">
                      {module.topics.map((topic: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Award className="w-4 h-4" />
                      {module.certification}
                    </div>
                    <Button size="sm" variant="outline">
                      Start Training
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <h4 className="font-medium text-orange-900 mb-2">Training Benefits</h4>
            <p className="text-sm text-orange-800 mb-3">
              Complete multi-service training to unlock higher earnings and access to premium orders.
            </p>
            <div className="text-sm text-orange-700">
              <span className="font-medium">Estimated completion:</span> {training.estimatedCompletion}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Certification Levels
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {training.certificationLevels.map((level: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge 
                      variant={index === 0 ? "secondary" : index === 1 ? "default" : "outline"}
                      className={
                        index === 0 ? "bg-gray-100 text-gray-800" :
                        index === 1 ? "bg-blue-100 text-blue-800" :
                        index === 2 ? "bg-green-100 text-green-800" :
                        "bg-purple-100 text-purple-800"
                      }
                    >
                      {level.level}
                    </Badge>
                    <div className="flex gap-1">
                      {level.services.map((service: string) => {
                        const IconComponent = serviceIcons[service as keyof typeof serviceIcons];
                        return (
                          <IconComponent key={service} className="w-4 h-4 text-gray-600" />
                        );
                      })}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Services: {level.services.join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-green-600">
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-medium">{level.earnings}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}