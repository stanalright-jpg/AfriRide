import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Car, User, Shield, Clock, DollarSign, Smartphone, Download } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import CountrySelector, { useCountry } from "@/components/country-selector";
import { formatCurrency, getLocalizedPricing } from "@/lib/currency";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";
import { ContextualHelp, HELP_STEPS } from "@/components/contextual-help";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { selectedCountry, setSelectedCountry } = useCountry();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallPrompt(false);
    }
  };

  return (
    <div className="min-h-screen sa-gradient relative overflow-hidden">
      <div className="absolute inset-0 sa-pattern opacity-20"></div>
      
      {/* Language Toggle and Country Selector */}
      <div className="absolute top-6 right-4 z-10 flex items-center space-x-2">
        <CountrySelector 
          selectedCountry={selectedCountry} 
          onCountrySelect={setSelectedCountry}
        />
        <LanguageToggle />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        {/* Logo */}
        <div className="text-center mb-8 afriride-logo">
          <div className="w-48 h-48 mx-auto mb-6 relative">
            <div className="absolute inset-0 bg-white/10 rounded-full blur-xl animate-pulse"></div>
            <img 
              src={logoImage} 
              alt="AfriRide Logo" 
              className="w-full h-full object-contain drop-shadow-2xl relative z-10 animate-bounce"
            />
          </div>
          <h1 className="text-6xl font-bold text-white mb-3 tracking-wide">AfriRide</h1>
          <p className="text-white/90 text-xl font-medium">{t("tagline")}</p>
        </div>

        {/* Welcome Content */}
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold text-white mb-4">{t("welcome")}</h2>
          <p className="text-white/90 text-lg max-w-md mx-auto leading-relaxed">
            Safe, reliable, and affordable rides across {selectedCountry?.name || 'Africa'}. 
            Connect with trusted drivers in your community.
          </p>
          {selectedCountry && (
            <div className="mt-4 flex items-center justify-center space-x-4 text-white/80">
              <div className="flex items-center space-x-1">
                <span className="text-lg">{selectedCountry.flag}</span>
                <span>Starting from {formatCurrency(getLocalizedPricing(selectedCountry.id).standard, selectedCountry.id)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 w-full max-w-sm">
          <Button 
            onClick={() => setLocation("/quick-login")}
            className="w-full bg-white text-orange-500 py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-gray-50 transition-colors border-2 border-orange-200"
            size="lg"
            data-help="quick-login"
          >
            <User className="mr-2 w-5 h-5" />
            Quick Login
          </Button>
          <Button 
            onClick={() => setLocation("/auth")}
            className="w-full bg-white/20 text-white py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-white/30 transition-colors border-2 border-white/30"
            size="lg"
            data-help="book-ride"
          >
            <User className="mr-2 w-5 h-5" />
            {t("getStartedPassenger")}
          </Button>
          <Button 
            onClick={() => setLocation("/auth")}
            className="w-full bg-amber-800 text-white py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-amber-900 transition-colors"
            size="lg"
            data-help="drive-earn"
          >
            <Car className="mr-2 w-5 h-5" />
            {t("driveWithUs")}
          </Button>
        </div>

        {/* Direct App Install */}
        <div className="mt-6 w-full max-w-sm space-y-3">
          {showInstallPrompt && (
            <Button
              onClick={handleInstallClick}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold text-lg shadow-xl hover:bg-green-700 transition-colors"
              size="lg"
            >
              <Download className="mr-2 w-5 h-5" />
              Install AfriRide App
            </Button>
          )}
          
          {/* Direct Download Link */}
          <Button
            onClick={() => {
              // Create a downloadable link for the PWA
              const link = document.createElement('a');
              link.href = window.location.origin + '/manifest.json';
              link.download = 'afriride-app.json';
              link.click();
            }}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-lg shadow-xl hover:bg-blue-700 transition-colors"
            size="lg"
          >
            <Download className="mr-2 w-5 h-5" />
            Download App Direct
          </Button>
          
          <p className="text-white/80 text-center text-xs">
            Install directly to your device for offline access and better performance
          </p>
        </div>

        {/* Ladies-Only Ride Feature */}
        <div className="mt-8 max-w-md bg-pink-500/20 border border-pink-300/30 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
              <Shield className="text-white w-4 h-4" />
            </div>
            <h3 className="text-white font-semibold">NEW: Ladies-Only Rides</h3>
          </div>
          <p className="text-white/90 text-sm">
            Enhanced safety with female-only driver matching for female passengers. 
            Your security is our priority.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mt-8 max-w-md">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <Shield className="text-white w-6 h-6" />
            </div>
            <p className="text-white text-sm">{t("safe")}</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <Clock className="text-white w-6 h-6" />
            </div>
            <p className="text-white text-sm">{t("fast")}</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <DollarSign className="text-white w-6 h-6" />
            </div>
            <p className="text-white text-sm">{t("affordable")}</p>
          </div>
        </div>
      </div>

      {/* Contextual Help */}
      <ContextualHelp
        steps={HELP_STEPS.landing}
        page="landing"
      />
    </div>
  );
}
