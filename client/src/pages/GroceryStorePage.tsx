import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ShoppingCart, Star, Construction } from "lucide-react";
import { useLocation } from "wouter";

interface GroceryStorePageProps {
  params: { id: string };
}

function GroceryStorePage({ params }: GroceryStorePageProps) {
  const [, navigate] = useLocation();
  const storeId = params.id;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/grocery-delivery")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Stores
            </Button>
            
            <div>
              <h1 className="text-xl font-semibold">Store #{storeId}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span>Store details loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <Card className="text-center py-12">
          <CardContent>
            <Construction className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Store Page Coming Soon</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              We're working on the individual store shopping experience. 
              For now, you can browse stores from the main grocery delivery page.
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                onClick={() => navigate("/grocery-delivery")}
                className="bg-green-600 hover:bg-green-700"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Browse All Stores
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate("/")}
              >
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default GroceryStorePage;