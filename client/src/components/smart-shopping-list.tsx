import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ShoppingCart, Users, DollarSign, Calendar, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/currency";

interface SmartShoppingListProps {
  onListGenerated: (list: any) => void;
}

export function SmartShoppingList({ onListGenerated }: SmartShoppingListProps) {
  const [householdSize, setHouseholdSize] = useState(2);
  const [weeklyBudget, setWeeklyBudget] = useState(800);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const dietaryOptions = [
    "Vegetarian", "Vegan", "Halal", "Kosher", "Gluten-free", 
    "Dairy-free", "Low-carb", "Diabetic-friendly", "Heart-healthy"
  ];

  const handleDietaryChange = (preference: string, checked: boolean) => {
    if (checked) {
      setDietaryPreferences(prev => [...prev, preference]);
    } else {
      setDietaryPreferences(prev => prev.filter(p => p !== preference));
    }
  };

  const generateSmartList = async () => {
    setIsGenerating(true);
    
    try {
      const response = await apiRequest("/api/ai/smart-shopping-list", {
        method: "POST",
        body: JSON.stringify({
          householdSize,
          dietaryPreferences,
          weeklyBudget,
          previousOrders: [] // Would come from user's order history
        })
      });

      onListGenerated(response);
      
      toast({
        title: "Smart List Generated",
        description: `Created ${response.weeklyList.length} items with nutrition score ${response.nutritionScore}/10`,
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Unable to generate smart shopping list. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          AI Smart Shopping List
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="household-size" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Household Size
            </Label>
            <Input
              id="household-size"
              type="number"
              min="1"
              max="10"
              value={householdSize}
              onChange={(e) => setHouseholdSize(parseInt(e.target.value) || 1)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Weekly Budget
            </Label>
            <Input
              id="budget"
              type="number"
              min="100"
              max="5000"
              value={weeklyBudget}
              onChange={(e) => setWeeklyBudget(parseInt(e.target.value) || 100)}
              className="w-full"
            />
            <p className="text-xs text-gray-500">
              {formatCurrency(weeklyBudget, "ZAR")} per week
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Dietary Preferences</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {dietaryOptions.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <Checkbox
                  id={option}
                  checked={dietaryPreferences.includes(option)}
                  onCheckedChange={(checked) => handleDietaryChange(option, checked as boolean)}
                />
                <Label htmlFor={option} className="text-sm cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Button
          onClick={generateSmartList}
          disabled={isGenerating}
          className="w-full bg-green-600 hover:bg-green-700"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Smart List...
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4 mr-2" />
              Generate Weekly Shopping List
            </>
          )}
        </Button>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• AI analyzes your preferences and budget</li>
            <li>• Optimizes for nutrition and South African staples</li>
            <li>• Includes meal planning suggestions</li>
            <li>• Shows potential savings vs regular shopping</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}