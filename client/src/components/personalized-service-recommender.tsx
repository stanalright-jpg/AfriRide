import React, { useState, useEffect } from 'react';
import { MapPin, TrendingUp, Clock, Star } from 'lucide-react';
import { useLocation } from "wouter";
// Use the logo from public directory for reliable loading

interface ServiceRecommendation {
  id: string;
  title: string;
  emoji: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  reason: string;
  estimatedTime?: string;
  popularity?: number;
  route: string;
}

interface LocationData {
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timezone: string;
  businessHours: boolean;
}

export default function PersonalizedServiceRecommender() {
  const [, navigate] = useLocation();
  const [location, setLocation] = useState<LocationData | null>(null);
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get user's location and generate recommendations
  useEffect(() => {
    getUserLocationAndRecommendations();
  }, []);

  const getUserLocationAndRecommendations = async () => {
    try {
      setLoading(true);
      
      // Get user's geolocation
      if (!navigator.geolocation) {
        throw new Error('Geolocation is not supported by this browser');
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Determine location details (simplified for demo)
      const locationData = await determineLocationContext(latitude, longitude);
      setLocation(locationData);

      // Generate personalized recommendations
      const personalizedRecommendations = generateRecommendations(locationData);
      setRecommendations(personalizedRecommendations);
      
    } catch (err) {
      console.error('Location error:', err);
      setError('Unable to get your location. Showing default recommendations.');
      
      // Fallback to default recommendations
      const defaultRecommendations = getDefaultRecommendations();
      setRecommendations(defaultRecommendations);
    } finally {
      setLoading(false);
    }
  };

  const determineLocationContext = async (lat: number, lng: number): Promise<LocationData> => {
    // Determine city and context based on coordinates
    // This is a simplified version - in production, you'd use reverse geocoding API
    
    let city = 'Unknown City';
    let country = 'South Africa';
    let businessHours = true;
    
    // Basic city detection for major African cities
    if (lat > -26.3 && lat < -26.1 && lng > 27.9 && lng < 28.3) {
      city = 'Johannesburg';
    } else if (lat > -33.9 && lat < -33.8 && lng > 18.3 && lng < 18.5) {
      city = 'Cape Town';
    } else if (lat > -25.8 && lat < -25.7 && lng > 28.1 && lng < 28.3) {
      city = 'Pretoria';
    } else if (lat > 6.4 && lat < 6.6 && lng > 3.3 && lng < 3.5) {
      city = 'Lagos';
      country = 'Nigeria';
    } else if (lat > -1.3 && lat < -1.2 && lng > 36.8 && lng < 36.9) {
      city = 'Nairobi';
      country = 'Kenya';
    }

    // Check business hours (simplified)
    const currentHour = new Date().getHours();
    businessHours = currentHour >= 6 && currentHour <= 22;

    return {
      city,
      country,
      coordinates: { lat, lng },
      timezone: 'Africa/Johannesburg', // Simplified
      businessHours
    };
  };

  const generateRecommendations = (locationData: LocationData): ServiceRecommendation[] => {
    const currentHour = new Date().getHours();
    const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;
    
    const allServices: ServiceRecommendation[] = [
      {
        id: 'passenger',
        title: 'Book a Ride',
        emoji: '🚗',
        description: 'Get reliable transportation',
        priority: 'high',
        reason: 'High demand in your area',
        estimatedTime: '3-5 min',
        popularity: 95,
        route: '/passenger'
      },
      {
        id: 'food-delivery',
        title: 'Food Delivery',
        emoji: '🍕',
        description: 'Order from local restaurants',
        priority: 'medium',
        reason: 'Popular dining time',
        estimatedTime: '25-35 min',
        popularity: 88,
        route: '/food-delivery'
      },
      {
        id: 'grocery-delivery',
        title: 'Grocery Delivery',
        emoji: '🛒',
        description: 'Shop from supermarkets',
        priority: 'medium',
        reason: 'Convenient shopping hours',
        estimatedTime: '45-60 min',
        popularity: 76,
        route: '/grocery-delivery'
      },
      {
        id: 'parcel-delivery',
        title: 'Parcel Delivery',
        emoji: '📦',
        description: 'Send packages across the city',
        priority: 'low',
        reason: 'Business hours active',
        estimatedTime: '30-45 min',
        popularity: 68,
        route: '/parcel-delivery'
      },
      {
        id: 'city-heat-map',
        title: 'City Heat Map',
        emoji: '📊',
        description: 'View real-time demand',
        priority: 'low',
        reason: 'Monitor local activity',
        popularity: 62,
        route: '/city-heat-map'
      },
      {
        id: 'driver',
        title: 'Drive & Earn',
        emoji: '💰',
        description: 'Join as a driver partner',
        priority: 'medium',
        reason: 'High earning potential',
        estimatedTime: 'Start immediately',
        popularity: 84,
        route: '/driver'
      }
    ];

    // Personalization logic based on location and time
    return allServices.map(service => {
      let priority = service.priority;
      let reason = service.reason;

      // Time-based recommendations
      if (currentHour >= 7 && currentHour <= 9) {
        // Morning rush hour
        if (service.id === 'passenger') {
          priority = 'high';
          reason = 'Morning commute - high demand';
        }
        if (service.id === 'driver') {
          priority = 'high';
          reason = 'Peak earning hours';
        }
      } else if (currentHour >= 12 && currentHour <= 14) {
        // Lunch time
        if (service.id === 'food-delivery') {
          priority = 'high';
          reason = 'Lunch rush - fast delivery';
        }
      } else if (currentHour >= 17 && currentHour <= 20) {
        // Evening hours
        if (service.id === 'food-delivery') {
          priority = 'high';
          reason = 'Dinner time - popular restaurants';
        }
        if (service.id === 'passenger') {
          priority = 'high';
          reason = 'Evening commute active';
        }
      }

      // Weekend adjustments
      if (isWeekend) {
        if (service.id === 'grocery-delivery') {
          priority = 'high';
          reason = 'Weekend shopping made easy';
        }
        if (service.id === 'food-delivery') {
          priority = 'high';
          reason = 'Weekend dining options';
        }
      }

      // Location-specific adjustments
      if (locationData.city === 'Johannesburg' || locationData.city === 'Lagos') {
        if (service.id === 'passenger') {
          priority = 'high';
          reason = 'Major business hub - high demand';
        }
      }

      // Business hours check
      if (!locationData.businessHours) {
        if (service.id === 'parcel-delivery') {
          priority = 'low';
          reason = 'Limited business hours';
        }
      }

      return { ...service, priority, reason };
    }).sort((a, b) => {
      // Sort by priority: high > medium > low
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      // Then by popularity
      return (b.popularity || 0) - (a.popularity || 0);
    });
  };

  const getDefaultRecommendations = (): ServiceRecommendation[] => {
    return [
      {
        id: 'passenger',
        title: 'Book a Ride',
        emoji: '🚗',
        description: 'Get reliable transportation',
        priority: 'high',
        reason: 'Most popular service',
        estimatedTime: '5-7 min',
        popularity: 90,
        route: '/passenger'
      },
      {
        id: 'food-delivery',
        title: 'Food Delivery',
        emoji: '🍕',
        description: 'Order from restaurants',
        priority: 'high',
        reason: 'Great dining options',
        estimatedTime: '30-40 min',
        popularity: 85,
        route: '/food-delivery'
      },
      {
        id: 'driver',
        title: 'Drive & Earn',
        emoji: '💰',
        description: 'Join as a driver',
        priority: 'medium',
        reason: 'Flexible earning opportunity',
        popularity: 78,
        route: '/driver'
      }
    ];
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '1.2rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: '1rem' }}>📍</div>
          <div>Getting your location...</div>
          <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
            Finding the best services for you
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '1.5rem'
    }}>
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Header with Logo and Location */}
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <img 
              src="/logo.png" 
              alt="AfriRide Logo" 
              style={{
                width: '80px',
                height: '80px',
                marginRight: '1rem',
                filter: 'brightness(1.1) contrast(1.1)',
                borderRadius: '8px'
              }}
            />
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              margin: 0,
              background: 'linear-gradient(45deg, #10b981, #f59e0b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              AfriRide
            </h1>
          </div>
          <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '0.5rem' }}>Africa's Super App</p>
          
          {/* Location Info */}
          {location && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '1rem', 
              opacity: 0.9,
              marginBottom: '0.5rem'
            }}>
              <MapPin size={16} style={{ marginRight: '0.5rem' }} />
              <span>{location.city}, {location.country}</span>
            </div>
          )}
          
          {error && (
            <div style={{ 
              fontSize: '0.9rem', 
              opacity: 0.8, 
              color: '#fecaca',
              marginBottom: '0.5rem'
            }}>
              {error}
            </div>
          )}
          
          <p style={{ fontSize: '1rem', opacity: 0.8 }}>Recommended for You</p>
        </div>

        {/* Personalized Service Recommendations */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          {recommendations.map((service, index) => (
            <div
              key={service.id}
              onClick={() => navigate(service.route)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderLeft: `4px solid ${getPriorityColor(service.priority)}`,
                borderRadius: '12px',
                padding: '1.5rem',
                cursor: 'pointer',
                color: 'white',
                position: 'relative',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Priority Badge */}
              {index < 3 && (
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: getPriorityColor(service.priority),
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '12px',
                  textTransform: 'uppercase'
                }}>
                  {service.priority}
                </div>
              )}

              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '4rem',
                  height: '4rem',
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  marginRight: '1rem'
                }}>
                  {service.emoji}
                </div>
                
                <div style={{ flex: 1, paddingRight: index < 3 ? '3rem' : '0' }}>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    marginBottom: '0.5rem',
                    margin: 0
                  }}>
                    {service.title}
                  </h3>
                  <p style={{ 
                    fontSize: '0.875rem', 
                    opacity: 0.8,
                    margin: 0,
                    marginBottom: '0.5rem'
                  }}>
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Recommendation Reason */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '0.875rem',
                opacity: 0.9,
                marginBottom: '0.75rem'
              }}>
                <TrendingUp size={14} style={{ marginRight: '0.5rem' }} />
                <span>{service.reason}</span>
              </div>

              {/* Service Details */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
                opacity: 0.8
              }}>
                {service.estimatedTime && (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Clock size={12} style={{ marginRight: '0.25rem' }} />
                    <span>{service.estimatedTime}</span>
                  </div>
                )}
                
                {service.popularity && (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Star size={12} style={{ marginRight: '0.25rem' }} />
                    <span>{service.popularity}% popular</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Location Summary */}
        <div style={{ 
          background: 'rgba(255,255,255,0.1)', 
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '12px',
          padding: '1.5rem',
          color: 'white',
          textAlign: 'center'
        }}>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            Service Availability in {location?.city || 'Your Area'}
          </h4>
          <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
            All services are currently available • 5% savings guaranteed vs competitors
          </p>
        </div>
      </div>
    </div>
  );
}