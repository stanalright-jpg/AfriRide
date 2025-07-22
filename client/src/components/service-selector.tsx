import { useState } from "react";
import { useLocation } from "wouter";
import afriRideLogo from '../assets/AfriRide Logo with Vibrant Greens and Oranges_1752774496059.png';

interface ServiceType {
  id: string;
  name: string;
  icon: string;
  description: string;
  route: string;
  gradient: string;
}

const services: ServiceType[] = [
  {
    id: 'ride',
    name: 'Ride Hailing',
    icon: '🚗',
    description: 'Safe, affordable rides across Africa',
    route: '/passenger',
    gradient: 'from-blue-500 to-blue-700'
  },
  {
    id: 'food',
    name: 'Food Delivery',
    icon: '🍕',
    description: 'Local restaurants delivered to your door',
    route: '/food-delivery',
    gradient: 'from-red-500 to-red-700'
  },
  {
    id: 'parcel',
    name: 'Parcel Delivery',
    icon: '📦',
    description: 'Quick and reliable package delivery',
    route: '/parcel-delivery',
    gradient: 'from-purple-500 to-purple-700'
  },
  {
    id: 'scholar',
    name: 'Scholar Rides',
    icon: '🎓',
    description: 'Shared transport for students',
    route: '/scholar-rides',
    gradient: 'from-green-500 to-green-700'
  },
  {
    id: 'driver',
    name: 'Drive & Earn',
    icon: '💰',
    description: 'Join as a driver and earn money',
    route: '/driver',
    gradient: 'from-yellow-500 to-yellow-700'
  },
  {
    id: 'fleet',
    name: 'Fleet Management',
    icon: '🚐',
    description: 'Manage your fleet of vehicles',
    route: '/fleet-dashboard',
    gradient: 'from-indigo-500 to-indigo-700'
  },
  {
    id: 'heatmap',
    name: 'City Heat Map',
    icon: '🗺️',
    description: 'Real-time demand visualization',
    route: '/city-heat-map',
    gradient: 'from-pink-500 to-pink-700'
  }
];

export default function ServiceSelector() {
  const [, setLocation] = useLocation();
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const handleServiceSelect = (service: ServiceType) => {
    setSelectedService(service.id);
    setTimeout(() => {
      setLocation(service.route);
    }, 300);
  };

  const handleGetStarted = () => {
    setLocation('/auth');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '3rem',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          width: '120px',
          height: '120px',
          margin: '0 auto 1rem',
          position: 'relative'
        }}>
          <img 
            src={afriRideLogo}
            alt="AfriRide Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.15))'
            }}
          />
        </div>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 'bold',
          marginBottom: '0.5rem',
          letterSpacing: '0.05em'
        }}>
          AfriRide
        </h1>
        <p style={{
          fontSize: '1.1rem',
          opacity: 0.9,
          marginBottom: '1rem'
        }}>
          Choose Your Service
        </p>
      </div>

      {/* Service Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        maxWidth: '1200px',
        margin: '0 auto 3rem'
      }}>
        {services.map((service) => (
          <div
            key={service.id}
            onClick={() => handleServiceSelect(service)}
            style={{
              background: selectedService === service.id 
                ? 'rgba(255, 255, 255, 0.3)' 
                : 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '1rem',
              padding: '2rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              border: selectedService === service.id 
                ? '2px solid white' 
                : '2px solid transparent',
              transform: selectedService === service.id ? 'scale(1.05)' : 'scale(1)'
            }}
            onMouseEnter={(e) => {
              if (selectedService !== service.id) {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.2)';
                (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedService !== service.id) {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.1)';
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }
            }}
          >
            <div style={{
              fontSize: '3rem',
              marginBottom: '1rem',
              textAlign: 'center'
            }}>
              {service.icon}
            </div>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              textAlign: 'center'
            }}>
              {service.name}
            </h3>
            <p style={{
              fontSize: '1rem',
              opacity: 0.9,
              textAlign: 'center',
              lineHeight: '1.5'
            }}>
              {service.description}
            </p>
            {selectedService === service.id && (
              <div style={{
                marginTop: '1rem',
                textAlign: 'center',
                fontSize: '0.9rem',
                opacity: 0.8
              }}>
                Loading...
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{
        textAlign: 'center',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: '1rem',
          padding: '1.5rem',
          maxWidth: '600px',
          margin: '0 auto 2rem'
        }}>
          <h3 style={{
            fontSize: '1.3rem',
            marginBottom: '1rem'
          }}>
            Or Get Started Quickly
          </h3>
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={handleGetStarted}
              style={{
                background: 'white',
                color: '#f59e0b',
                border: 'none',
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'transform 0.2s ease',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
              onMouseOver={(e) => (e.target as HTMLElement).style.transform = 'scale(1.05)'}
              onMouseOut={(e) => (e.target as HTMLElement).style.transform = 'scale(1)'}
            >
              Sign Up / Login
            </button>
            <button
              onClick={() => setLocation('/superadmin')}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '2px solid white',
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)'
              }}
              onMouseOver={(e) => {
                (e.target as HTMLElement).style.background = 'white';
                (e.target as HTMLElement).style.color = '#f59e0b';
              }}
              onMouseOut={(e) => {
                (e.target as HTMLElement).style.background = 'rgba(255, 255, 255, 0.2)';
                (e.target as HTMLElement).style.color = 'white';
              }}
            >
              Admin Panel
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        fontSize: '0.9rem',
        opacity: 0.7
      }}>
        Built by Africans, for Africans 🇿🇦 | Live on afriride.online
      </div>
    </div>
  );
}