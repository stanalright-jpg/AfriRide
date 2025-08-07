import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Mic, 
  ShoppingCart, 
  TrendingUp, 
  Car, 
  Camera,
  BarChart3,
  Zap,
  Target,
  Award
} from "lucide-react";
import { VoiceOrdering } from "@/components/voice-ordering";
import { SmartShoppingList } from "@/components/smart-shopping-list";
import { CompetitivePricing } from "@/components/competitive-pricing";
import { VehicleVerification } from "@/components/vehicle-verification";
import { MultiServiceTraining } from "@/components/multi-service-training";

export default function AIFeaturesPage() {
  const [activeFeature, setActiveFeature] = useState("voice");

  const features = [
    {
      id: "voice",
      name: "Voice Ordering",
      icon: Mic,
      description: "Order groceries using voice commands",
      component: VoiceOrdering
    },
    {
      id: "smart-list",
      name: "Smart Shopping",
      icon: ShoppingCart,
      description: "AI-generated shopping lists",
      component: SmartShoppingList
    },
    {
      id: "pricing",
      name: "Competitive Pricing",
      icon: TrendingUp,
      description: "Always 5% below competitors",
      component: CompetitivePricing
    },
    {
      id: "vehicle",
      name: "Vehicle Verification",
      icon: Car,
      description: "11-year age limit verification",
      component: VehicleVerification
    },
    {
      id: "training",
      name: "Multi-Service Training",
      icon: Award,
      description: "Driver certification system",
      component: MultiServiceTraining
    }
  ];

  const handleOrderProcessed = (items: any[]) => {
    console.log("Voice order processed:", items);
  };

  const handleListGenerated = (list: any) => {
    console.log("Smart list generated:", list);
  };

  const handleVerificationComplete = (result: any) => {
    console.log("Vehicle verification complete:", result);
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Brain className="w-8 h-8 text-orange-500" />
          AfriRide AI Features
        </h1>
        <p className="text-gray-600">
          Advanced AI-powered features for enhanced user experience
        </p>
      </div>

      <Tabs value={activeFeature} onValueChange={setActiveFeature} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <TabsTrigger
                key={feature.id}
                value={feature.id}
                className="flex flex-col items-center gap-1 p-3"
              >
                <IconComponent className="w-4 h-4" />
                <span className="text-xs">{feature.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {features.map((feature) => {
          const Component = feature.component;
          return (
            <TabsContent key={feature.id} value={feature.id} className="mt-6">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    <feature.icon className="w-6 h-6 text-orange-500" />
                    {feature.name}
                  </CardTitle>
                  <p className="text-gray-600">{feature.description}</p>
                </CardHeader>
                <CardContent>
                  {feature.id === "voice" && (
                    <VoiceOrdering onOrderProcessed={handleOrderProcessed} />
                  )}
                  {feature.id === "smart-list" && (
                    <SmartShoppingList onListGenerated={handleListGenerated} />
                  )}
                  {feature.id === "pricing" && <CompetitivePricing />}
                  {feature.id === "vehicle" && (
                    <VehicleVerification onVerificationComplete={handleVerificationComplete} />
                  )}
                  {feature.id === "training" && <MultiServiceTraining />}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>

      <Card className="bg-gradient-to-r from-orange-50 to-green-50 border-orange-200">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2">AI-Powered Intelligence</h3>
              <p className="text-sm text-gray-600">
                Google Gemini AI provides smart recommendations and voice processing
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Competitive Advantage</h3>
              <p className="text-sm text-gray-600">
                Always 5% below competitor prices with real-time updates
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Quality Standards</h3>
              <p className="text-sm text-gray-600">
                11-year vehicle age limit and multi-service driver training
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}