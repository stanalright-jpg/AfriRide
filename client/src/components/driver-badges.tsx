import { Award, Star, Leaf, Shield, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

interface DriverBadge {
  id: number;
  badgeType: string;
  earnedAt: string;
  description?: string;
}

interface DriverBadgesProps {
  driverId: number;
}

const badgeConfig = {
  excellent_service: {
    icon: Star,
    label: "Excellent Service",
    color: "bg-yellow-500",
    description: "Maintains 4.8+ rating",
  },
  top_rated: {
    icon: TrendingUp,
    label: "Top Rated",
    color: "bg-blue-500",
    description: "Top 10% of drivers",
  },
  eco_friendly: {
    icon: Leaf,
    label: "Eco-Friendly",
    color: "bg-green-500",
    description: "Uses hybrid/electric vehicle",
  },
  safety_champion: {
    icon: Shield,
    label: "Safety Champion",
    color: "bg-red-500",
    description: "Zero accidents for 6+ months",
  },
};

export function DriverBadges({ driverId }: DriverBadgesProps) {
  const { data: badges = [], isLoading } = useQuery({
    queryKey: ["/api/drivers/badges", driverId],
  });

  const { data: lastRatings = [], isLoading: ratingsLoading } = useQuery({
    queryKey: ["/api/drivers/recent-ratings", driverId],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Driver Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Loading badges...</div>
        </CardContent>
      </Card>
    );
  }

  const averageRating = Array.isArray(lastRatings) && lastRatings.length > 0 
    ? (lastRatings.reduce((sum: number, rating: any) => sum + (rating?.rating || 0), 0) / lastRatings.length).toFixed(1)
    : "0.0";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Driver Achievements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recent Ratings */}
        <div>
          <h4 className="font-medium text-sm mb-2">Recent Performance</h4>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{averageRating}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              Based on last {Array.isArray(lastRatings) ? lastRatings.length : 0} trips
            </span>
          </div>
          
          {Array.isArray(lastRatings) && lastRatings.length > 0 && (
            <div className="flex gap-1 mt-2">
              {lastRatings.slice(0, 5).map((rating: any, index: number) => (
                <div key={index} className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-3 w-3 ${
                        i < rating.rating 
                          ? 'fill-yellow-400 text-yellow-400' 
                          : 'text-gray-300'
                      }`} 
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Badges */}
        <div>
          <h4 className="font-medium text-sm mb-2">Earned Badges</h4>
          {badges.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              No badges earned yet. Keep providing excellent service!
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((badge: DriverBadge) => {
                const config = badgeConfig[badge.badgeType as keyof typeof badgeConfig];
                if (!config) return null;
                
                const IconComponent = config.icon;
                
                return (
                  <Badge
                    key={badge.id}
                    variant="secondary"
                    className={`${config.color} text-white gap-1 px-2 py-1`}
                  >
                    <IconComponent className="h-3 w-3" />
                    {config.label}
                  </Badge>
                );
              })}
            </div>
          )}
        </div>

        {/* Badge Progress */}
        <div>
          <h4 className="font-medium text-sm mb-2">Badge Requirements</h4>
          <div className="space-y-2 text-xs text-muted-foreground">
            {Object.entries(badgeConfig).map(([type, config]) => {
              const earned = badges.some((b: DriverBadge) => b.badgeType === type);
              const IconComponent = config.icon;
              
              return (
                <div 
                  key={type} 
                  className={`flex items-center gap-2 p-2 rounded ${
                    earned ? 'bg-green-50 dark:bg-green-950' : 'bg-gray-50 dark:bg-gray-900'
                  }`}
                >
                  <IconComponent className={`h-3 w-3 ${earned ? 'text-green-600' : 'text-gray-400'}`} />
                  <span className={earned ? 'text-green-800 dark:text-green-200' : ''}>
                    {config.label}: {config.description}
                  </span>
                  {earned && <span className="ml-auto text-green-600">✓</span>}
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}