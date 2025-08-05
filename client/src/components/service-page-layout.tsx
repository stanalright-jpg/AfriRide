import { Button } from "@/components/ui/button";
import { ArrowLeft, Bell, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { NotificationBell } from "@/components/notification-bell";

interface ServicePageLayoutProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  showBackButton?: boolean;
  headerContent?: React.ReactNode;
}

export function ServicePageLayout({ 
  title, 
  subtitle, 
  icon, 
  children, 
  showBackButton = true,
  headerContent 
}: ServicePageLayoutProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '1rem 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {showBackButton && (
              <Button
                onClick={() => setLocation('/')}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
              >
                <ArrowLeft size={20} />
              </Button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                padding: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)'
              }}>
                {icon}
              </div>
              <div>
                <h1 style={{
                  color: 'white',
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  margin: 0,
                  lineHeight: 1.2
                }}>
                  {title}
                </h1>
                {subtitle && (
                  <p style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.875rem',
                    margin: 0,
                    marginTop: '0.25rem'
                  }}>
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {headerContent}
            <NotificationBell />
            <div style={{
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              width: '2.5rem',
              height: '2.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
              color: 'white',
              fontSize: '0.875rem',
              fontWeight: 'bold'
            }}>
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1.5rem' }}>
        {children}
      </div>
    </div>
  );
}

// Standard service card component
interface ServiceCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function ServiceCard({ children, className = '', style = {} }: ServiceCardProps) {
  return (
    <div
      className={className}
      style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '16px',
        padding: '1.5rem',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        ...style
      }}
    >
      {children}
    </div>
  );
}

// Standard service button component
interface ServiceButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

export function ServiceButton({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  className = '' 
}: ServiceButtonProps) {
  const baseStyle: React.CSSProperties = {
    border: 'none',
    borderRadius: '12px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    opacity: disabled ? 0.6 : 1
  };

  const variantStyles = {
    primary: {
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 100%)',
      color: 'white',
      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
    },
    secondary: {
      background: 'rgba(255, 255, 255, 0.9)',
      color: '#374151',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
    },
    outline: {
      background: 'transparent',
      color: 'white',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      backdropFilter: 'blur(10px)'
    }
  };

  const sizeStyles = {
    sm: { padding: '0.5rem 1rem', fontSize: '0.875rem' },
    md: { padding: '0.75rem 1.5rem', fontSize: '1rem' },
    lg: { padding: '1rem 2rem', fontSize: '1.125rem' }
  };

  return (
    <button
      className={className}
      style={{
        ...baseStyle,
        ...variantStyles[variant],
        ...sizeStyles[size]
      }}
      onClick={onClick}
      disabled={disabled}
      onMouseOver={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = variant === 'primary' 
            ? '0 6px 16px rgba(16, 185, 129, 0.4)'
            : '0 4px 12px rgba(0, 0, 0, 0.15)';
        }
      }}
      onMouseOut={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = variant === 'primary'
            ? '0 4px 12px rgba(16, 185, 129, 0.3)'
            : '0 2px 8px rgba(0, 0, 0, 0.1)';
        }
      }}
    >
      {children}
    </button>
  );
}