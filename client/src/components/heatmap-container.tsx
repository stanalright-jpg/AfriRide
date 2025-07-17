import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  MapPin, 
  Clock, 
  Users,
  Activity,
  Filter,
  RefreshCw
} from "lucide-react";

interface HeatmapZone {
  id: number;
  name: string;
  coordinates: { lat: number; lng: number };
  intensity: number; // 0-100
  averageWaitTime: number; // minutes
  activeDrivers: number;
  demandLevel: 'low' | 'medium' | 'high' | 'surge';
  averageFare: number;
  lastUpdated: string;
}

interface HeatmapContainerProps {
  height?: string;
  showLegend?: boolean;
  driverView?: boolean;
}

export function HeatmapContainer({ 
  height = "h-96", 
  showLegend = true,
  driverView = false 
}: HeatmapContainerProps) {
  const [zones, setZones] = useState<HeatmapZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<HeatmapZone | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Mock heatmap data for South African zones
  useEffect(() => {
    const mockZones: HeatmapZone[] = [
      {
        id: 1,
        name: "Union Buildings",
        coordinates: { lat: -25.7461, lng: 28.2314 },
        intensity: 95,
        averageWaitTime: 2,
        activeDrivers: 24,
        demandLevel: 'surge',
        averageFare: 180,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 2,
        name: "Hatfield",
        coordinates: { lat: -25.7479, lng: 28.2293 },
        intensity: 88,
        averageWaitTime: 3,
        activeDrivers: 18,
        demandLevel: 'high',
        averageFare: 140,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 3,
        name: "Centurion Mall",
        coordinates: { lat: -25.8601, lng: 28.1882 },
        intensity: 78,
        averageWaitTime: 4,
        activeDrivers: 15,
        demandLevel: 'high',
        averageFare: 120,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 4,
        name: "Brooklyn Mall",
        coordinates: { lat: -25.7663, lng: 28.2362 },
        intensity: 65,
        averageWaitTime: 6,
        activeDrivers: 12,
        demandLevel: 'medium',
        averageFare: 95,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 5,
        name: "Menlyn Park",
        coordinates: { lat: -25.7847, lng: 28.2774 },
        intensity: 72,
        averageWaitTime: 5,
        activeDrivers: 14,
        demandLevel: 'medium',
        averageFare: 140,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 6,
        name: "Mamelodi",
        coordinates: { lat: -25.7297, lng: 28.3516 },
        intensity: 45,
        averageWaitTime: 8,
        activeDrivers: 8,
        demandLevel: 'low',
        averageFare: 65,
        lastUpdated: new Date().toISOString()
      }
    ];
    setZones(mockZones);
  }, []);

  const refreshHeatmap = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setZones(zones.map(zone => ({
        ...zone,
        intensity: Math.max(20, zone.intensity + (Math.random() - 0.5) * 20),
        activeDrivers: Math.max(1, zone.activeDrivers + Math.floor((Math.random() - 0.5) * 6)),
        lastUpdated: new Date().toISOString()
      })));
      setRefreshing(false);
    }, 1500);
  };

  const getIntensityColor = (intensity: number) => {
    if (intensity >= 80) return 'bg-red-500';
    if (intensity >= 60) return 'bg-orange-500';
    if (intensity >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getDemandBadge = (level: string) => {
    const colors = {
      'surge': 'bg-red-100 text-red-800',
      'high': 'bg-orange-100 text-orange-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'low': 'bg-green-100 text-green-800'
    };
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      {/* Heatmap Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center">
          <Activity className="w-5 h-5 mr-2 text-orange-500" />
          {driverView ? "High Demand Zones" : "Busy Areas"}
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={refreshHeatmap}
          disabled={refreshing}
          className="flex items-center"
        >
          <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Heatmap Visualization */}
      <div className={`bg-gray-200 rounded-xl ${height} relative overflow-hidden`}>
        {/* Map Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
          {/* City Label */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2">
            <p className="text-sm font-medium text-gray-700">Pretoria</p>
            <p className="text-xs text-gray-500">Live Activity</p>
          </div>

          {/* Heatmap Zones */}
          {zones.map((zone) => {
            const x = ((zone.coordinates.lng - 28.1) / 0.4) * 100; // Normalize longitude for Pretoria
            const y = ((zone.coordinates.lat + 25.9) / 0.3) * 100; // Normalize latitude for Pretoria
            
            return (
              <div
                key={zone.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-110`}
                style={{ 
                  left: `${Math.max(10, Math.min(90, x))}%`, 
                  top: `${Math.max(10, Math.min(90, y))}%` 
                }}
                onClick={() => setSelectedZone(zone)}
              >
                {/* Heat Zone Circle */}
                <div 
                  className={`w-16 h-16 ${getIntensityColor(zone.intensity)} rounded-full opacity-60 animate-pulse`}
                  style={{ 
                    boxShadow: `0 0 ${zone.intensity / 2}px ${getIntensityColor(zone.intensity).replace('bg-', 'rgba(')}, 0.3)` 
                  }}
                ></div>
                
                {/* Zone Marker */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 bg-white rounded-full border-2 border-gray-800 flex items-center justify-center">
                    <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
                  </div>
                </div>

                {/* Zone Label */}
                <div className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                  <div className="bg-white/90 backdrop-blur-sm rounded px-2 py-1 text-xs font-medium text-gray-700 shadow-sm">
                    {zone.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      {showLegend && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Surge (80%+)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">High (60-79%)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Medium (40-59%)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Low (20-39%)</span>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Zone Details Panel */}
      {selectedZone && (
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-orange-500" />
                {selectedZone.name}
              </CardTitle>
              <Badge className={getDemandBadge(selectedZone.demandLevel)}>
                {selectedZone.demandLevel}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <TrendingUp className="w-4 h-4 text-gray-500 mr-1" />
                </div>
                <p className="text-sm text-gray-500">Demand</p>
                <p className="font-semibold">{selectedZone.intensity}%</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <Clock className="w-4 h-4 text-gray-500 mr-1" />
                </div>
                <p className="text-sm text-gray-500">Wait Time</p>
                <p className="font-semibold">{selectedZone.averageWaitTime} min</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <Users className="w-4 h-4 text-gray-500 mr-1" />
                </div>
                <p className="text-sm text-gray-500">Drivers</p>
                <p className="font-semibold">{selectedZone.activeDrivers}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <span className="text-gray-500 mr-1">R</span>
                </div>
                <p className="text-sm text-gray-500">Avg Fare</p>
                <p className="font-semibold text-green-600">R{selectedZone.averageFare}</p>
              </div>
            </div>

            {driverView && (
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="text-sm text-orange-800 font-medium">Driver Tip:</p>
                <p className="text-sm text-orange-700">
                  {selectedZone.demandLevel === 'surge' && 
                    "High surge pricing active! Head to this area for maximum earnings."}
                  {selectedZone.demandLevel === 'high' && 
                    "High demand area with good earnings potential."}
                  {selectedZone.demandLevel === 'medium' && 
                    "Moderate demand with steady ride requests."}
                  {selectedZone.demandLevel === 'low' && 
                    "Lower demand area. Consider moving to busier zones."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Top Zones Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {driverView ? "Best Earning Zones" : "Busiest Areas Right Now"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {zones
              .sort((a, b) => b.intensity - a.intensity)
              .slice(0, 3)
              .map((zone, index) => (
                <div key={zone.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="text-lg font-bold text-gray-400">#{index + 1}</div>
                    <div>
                      <p className="font-medium text-gray-900">{zone.name}</p>
                      <p className="text-sm text-gray-500">
                        {zone.activeDrivers} drivers • {zone.averageWaitTime}min wait
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={getDemandBadge(zone.demandLevel)}>
                      {zone.intensity}%
                    </Badge>
                    {driverView && (
                      <p className="text-sm text-green-600 font-medium mt-1">
                        R{zone.averageFare} avg
                      </p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}