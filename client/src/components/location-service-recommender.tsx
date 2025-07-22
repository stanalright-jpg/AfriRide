import { useState, useEffect } from 'react';

interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  timezone: string;
}

interface ServiceRecommendation {
  id: string;
  title: string;
  icon: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  color: string;
  path: string;
  reasoning: string;
  estimatedTime: string;
  popularity: number;
}

export default function LocationServiceRecommender() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Get user location and generate recommendations
  const initializeRecommendations = async () => {
    try {
      // Get user's geolocation
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            // Determine city/country from coordinates (simplified mapping)
            const locationData = getLocationFromCoordinates(latitude, longitude);
            setLocation(locationData);
            
            // Generate personalized recommendations
            const personalizedRecommendations = generateRecommendations(locationData, currentTime);
            setRecommendations(personalizedRecommendations);
            setLoading(false);
          },
          () => {
            // Fallback to default location (Johannesburg)
            const defaultLocation: LocationData = {
              latitude: -26.2041,
              longitude: 28.0473,
              city: 'Johannesburg',
              country: 'South Africa',
              timezone: 'Africa/Johannesburg'
            };
            setLocation(defaultLocation);
            const defaultRecommendations = generateRecommendations(defaultLocation, currentTime);
            setRecommendations(defaultRecommendations);
            setLoading(false);
          }
        );
      }
    } catch (error) {
      console.error('Location error:', error);
      setLoading(false);
    }
  };

  // Map coordinates to known African cities
  const getLocationFromCoordinates = (lat: number, lng: number): LocationData => {
    const cities = [
      { name: 'Johannesburg', country: 'South Africa', lat: -26.2041, lng: 28.0473, timezone: 'Africa/Johannesburg' },
      { name: 'Cape Town', country: 'South Africa', lat: -33.9249, lng: 18.4241, timezone: 'Africa/Johannesburg' },
      { name: 'Lagos', country: 'Nigeria', lat: 6.5244, lng: 3.3792, timezone: 'Africa/Lagos' },
      { name: 'Nairobi', country: 'Kenya', lat: -1.2921, lng: 36.8219, timezone: 'Africa/Nairobi' },
      { name: 'Accra', country: 'Ghana', lat: 5.6037, lng: -0.1870, timezone: 'Africa/Accra' },
      { name: 'Kampala', country: 'Uganda', lat: 0.3476, lng: 32.5825, timezone: 'Africa/Kampala' },
    ];

    // Find closest city
    let closestCity = cities[0];
    let minDistance = Number.MAX_VALUE;

    cities.forEach(city => {
      const distance = Math.sqrt(Math.pow(lat - city.lat, 2) + Math.pow(lng - city.lng, 2));
      if (distance < minDistance) {
        minDistance = distance;
        closestCity = city;
      }
    });

    return {
      latitude: lat,
      longitude: lng,
      city: closestCity.name,
      country: closestCity.country,
      timezone: closestCity.timezone
    };
  };

  // Generate personalized recommendations based on location and time
  const generateRecommendations = (locationData: LocationData, time: Date): ServiceRecommendation[] => {
    const hour = time.getHours();
    const isWeekday = time.getDay() >= 1 && time.getDay() <= 5;
    const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
    const isLunchTime = hour >= 11 && hour <= 14;
    const isEvening = hour >= 18 && hour <= 22;
    
    const baseServices: ServiceRecommendation[] = [
      {
        id: 'city-heat-map',
        title: 'City Heat Map',
        icon: '📊',
        description: 'Real-time demand insights',
        priority: 'medium',
        color: '#3b82f6',
        path: '/city-heat-map',
        reasoning: 'Monitor service demand in your area',
        estimatedTime: '2-3 min',
        popularity: 75
      },
      {
        id: 'passenger',
        title: 'Book a Ride',
        icon: '🚗',
        description: 'Safe & reliable transport',
        priority: 'medium',
        color: '#10b981',
        path: '/passenger',
        reasoning: 'Quick transportation around the city',
        estimatedTime: '5-12 min',
        popularity: 92
      },
      {
        id: 'food-delivery',
        title: 'Food Delivery',
        icon: '🍕',
        description: 'Local restaurant orders',
        priority: 'medium',
        color: '#f59e0b',
        path: '/food-delivery',
        reasoning: 'Order from nearby restaurants',
        estimatedTime: '25-45 min',
        popularity: 88
      },
      {
        id: 'grocery-delivery',
        title: 'Grocery Shopping',
        icon: '🛒',
        description: 'Fresh groceries delivered',
        priority: 'low',
        color: '#8b5cf6',
        path: '/grocery-delivery',
        reasoning: 'Stock up on essentials',
        estimatedTime: '1-2 hours',
        popularity: 78
      },
      {
        id: 'parcel-delivery',
        title: 'Parcel Delivery',
        icon: '📦',
        description: 'Fast package shipping',
        priority: 'low',
        color: '#ef4444',
        path: '/parcel-delivery',
        reasoning: 'Send packages across the city',
        estimatedTime: '30-90 min',
        popularity: 71
      },
      {
        id: 'driver',
        title: 'Drive & Earn',
        icon: '💰',
        description: 'Join our driver network',
        priority: 'low',
        color: '#d97706',
        path: '/driver',
        reasoning: 'Start earning with your vehicle',
        estimatedTime: '10-15 min setup',
        popularity: 65
      }
    ];

    // Apply location and time-based logic
    const recommendations = baseServices.map(service => {
      let priority = service.priority;
      let reasoning = service.reasoning;
      let popularity = service.popularity;

      // Time-based prioritization
      if (service.id === 'passenger') {
        if (isRushHour) {
          priority = 'high';
          reasoning = `High demand during ${hour < 12 ? 'morning' : 'evening'} rush hour in ${locationData.city}`;
          popularity = Math.min(98, popularity + 15);
        } else if (isEvening) {
          priority = 'high';
          reasoning = `Popular for evening activities in ${locationData.city}`;
          popularity = Math.min(95, popularity + 8);
        }
      }

      if (service.id === 'food-delivery') {
        if (isLunchTime) {
          priority = 'high';
          reasoning = `Lunch time - many restaurants available in ${locationData.city}`;
          popularity = Math.min(96, popularity + 12);
        } else if (isEvening) {
          priority = 'high';
          reasoning = `Dinner time - extensive restaurant selection in ${locationData.city}`;
          popularity = Math.min(94, popularity + 10);
        }
      }

      if (service.id === 'grocery-delivery') {
        if (hour >= 8 && hour <= 20) {
          priority = 'medium';
          reasoning = `Grocery stores open - same-day delivery in ${locationData.city}`;
          popularity = Math.min(85, popularity + 7);
        }
      }

      if (service.id === 'driver') {
        if (isRushHour) {
          priority = 'high';
          reasoning = `High earning potential during rush hour in ${locationData.city}`;
          popularity = Math.min(82, popularity + 20);
        } else if (isWeekday && hour >= 10 && hour <= 16) {
          priority = 'medium';
          reasoning = `Good earning opportunities during business hours in ${locationData.city}`;
          popularity = Math.min(75, popularity + 10);
        }
      }

      // Location-specific adjustments
      if (locationData.city === 'Lagos' || locationData.city === 'Nairobi') {
        if (service.id === 'passenger') {
          priority = 'high';
          reasoning = `Heavy traffic - rides in high demand in ${locationData.city}`;
          popularity = Math.min(97, popularity + 8);
        }
      }

      if (locationData.city === 'Cape Town') {
        if (service.id === 'city-heat-map') {
          priority = 'high';
          reasoning = `Tourist hotspots - check demand patterns in ${locationData.city}`;
          popularity = Math.min(88, popularity + 13);
        }
      }

      return { ...service, priority, reasoning, popularity };
    });

    // Sort by priority and popularity
    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.popularity - a.popularity;
    });
  };

  useEffect(() => {
    initializeRecommendations();
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const getPriorityBadge = (priority: string) => {
    const badges: { [key: string]: { bg: string; text: string; glow: string } } = {
      high: { bg: '#ef4444', text: 'HIGH', glow: 'rgba(239, 68, 68, 0.4)' },
      medium: { bg: '#f59e0b', text: 'MED', glow: 'rgba(245, 158, 11, 0.4)' },
      low: { bg: '#6b7280', text: 'LOW', glow: 'rgba(107, 114, 128, 0.4)' }
    };
    const badge = badges[priority] || badges.low;
    
    return (
      <div style={{
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        background: badge.bg,
        color: 'white',
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: '700',
        boxShadow: `0 4px 12px ${badge.glow}`,
        zIndex: 2
      }}>
        {badge.text}
      </div>
    );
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
          <div style={{ marginBottom: '1rem', fontSize: '2rem' }}>📍</div>
          <div>Personalizing recommendations for your location...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '2rem 1rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header with Location Info */}
        <div style={{ textAlign: 'center', marginBottom: '3rem', color: 'white' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 15px 40px rgba(0,0,0,0.4)',
              border: '3px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.1)'
            }}>
              <img 
                src="/logo.png"
                alt="AfriRide"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const parent = target.parentNode as HTMLElement;
                  target.style.display = 'none';
                  parent.style.background = 'rgba(16, 185, 129, 0.9)';
                  parent.style.display = 'flex';
                  parent.style.alignItems = 'center';
                  parent.style.justifyContent = 'center';
                  parent.innerHTML = '<svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
                }}
              />
            </div>
            
            <div>
              <h1 style={{
                fontSize: 'clamp(3rem, 8vw, 5rem)',
                fontWeight: '900',
                margin: '0',
                color: 'white',
                textShadow: '0 6px 15px rgba(0,0,0,0.5)',
                letterSpacing: '-0.02em'
              }}>
                AfriRide
              </h1>
              <div style={{
                fontSize: 'clamp(1.2rem, 4vw, 1.6rem)',
                color: 'rgba(255,255,255,0.95)',
                fontWeight: '600',
                marginTop: '0.5rem'
              }}>
                Africa's Super App
              </div>
            </div>
          </div>
          
          {location && (
            <div style={{
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(15px)',
              borderRadius: '25px',
              padding: '1rem 2rem',
              display: 'inline-block',
              border: '1px solid rgba(255,255,255,0.2)',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.2rem' }}>📍</span>
                <span style={{ fontSize: 'clamp(1rem, 3vw, 1.2rem)', fontWeight: '600' }}>
                  {location.city}, {location.country}
                </span>
              </div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.25rem' }}>
                Personalized for {currentTime.toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  timeZone: location.timezone 
                })}
              </div>
            </div>
          )}
          
          <div style={{
            fontSize: 'clamp(1rem, 3vw, 1.2rem)',
            color: 'rgba(255,255,255,0.9)',
            background: 'rgba(255,255,255,0.1)',
            padding: '0.75rem 1.5rem',
            borderRadius: '20px',
            display: 'inline-block',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            Recommended Services
          </div>
        </div>

        {/* Personalized Service Recommendations */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
          marginBottom: '3rem'
        }}>
          {recommendations.map((service: ServiceRecommendation, index: number) => (
            <div
              key={service.id}
              onClick={() => window.location.href = service.path}
              style={{
                position: 'relative',
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(20px)',
                border: service.priority === 'high' ? '2px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(255,255,255,0.25)',
                borderRadius: '24px',
                padding: '2.5rem 2rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: service.priority === 'high' 
                  ? '0 15px 40px rgba(239, 68, 68, 0.2)' 
                  : '0 10px 35px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.transform = 'translateY(-8px) scale(1.03)';
                target.style.background = 'rgba(255,255,255,0.25)';
                target.style.boxShadow = service.priority === 'high' 
                  ? '0 25px 60px rgba(239, 68, 68, 0.3)' 
                  : '0 20px 50px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.transform = 'translateY(0) scale(1)';
                target.style.background = 'rgba(255,255,255,0.15)';
                target.style.boxShadow = service.priority === 'high' 
                  ? '0 15px 40px rgba(239, 68, 68, 0.2)' 
                  : '0 10px 35px rgba(0,0,0,0.2)';
              }}
            >
              {getPriorityBadge(service.priority)}
              
              <div style={{
                width: '5rem',
                height: '5rem',
                background: service.color + '30',
                border: `2px solid ${service.color}50`,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '2rem',
                backdropFilter: 'blur(10px)',
                boxShadow: `0 6px 20px ${service.color}40`
              }}>
                {service.icon}
              </div>
              
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: 'white',
                margin: '0 0 0.5rem 0'
              }}>
                {service.title}
              </h3>
              
              <p style={{
                fontSize: '1rem',
                color: 'rgba(255,255,255,0.8)',
                margin: '0 0 1rem 0',
                fontStyle: 'italic'
              }}>
                {service.reasoning}
              </p>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                fontSize: '0.9rem',
                color: 'rgba(255,255,255,0.7)'
              }}>
                <span>⏱ {service.estimatedTime}</span>
                <span>📈 {service.popularity}% popular</span>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div style={{
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '30px',
          padding: '3rem 2rem',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
            textAlign: 'center'
          }}>
            <div>
              <div style={{
                fontSize: 'clamp(3rem, 6vw, 4rem)',
                fontWeight: '900',
                color: '#10b981',
                textShadow: '0 3px 10px rgba(16, 185, 129, 0.4)'
              }}>
                10+
              </div>
              <div style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>
                African Cities
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: 'clamp(3rem, 6vw, 4rem)',
                fontWeight: '900',
                color: '#f59e0b',
                textShadow: '0 3px 10px rgba(245, 158, 11, 0.4)'
              }}>
                50K+
              </div>
              <div style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>
                Active Users
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: 'clamp(3rem, 6vw, 4rem)',
                fontWeight: '900',
                color: '#ef4444',
                textShadow: '0 3px 10px rgba(239, 68, 68, 0.4)'
              }}>
                5%
              </div>
              <div style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>
                Below Bolt Pricing
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}