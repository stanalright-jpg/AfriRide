import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Car, User, Shield, Clock, DollarSign, Smartphone, Download } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

export default function Welcome() {
  const [, setLocation] = useLocation();
  // const { t } = useLanguage();
  const t = (key: string) => key; // Temporary fallback
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstallPrompt(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      // Fallback: Show device-specific instructions
      const userAgent = navigator.userAgent;
      let instructions = '';
      
      if (/Android/i.test(userAgent)) {
        instructions = 'To install AfriRide on Android:\n\n1. Tap Chrome menu (⋮) in top right\n2. Select "Add to Home screen"\n3. Tap "Add"\n4. AfriRide will appear on your home screen\n\nAfter installation, it works like a native app!';
      } else if (/iPhone|iPad/i.test(userAgent)) {
        instructions = 'To install AfriRide on iPhone/iPad:\n\n1. Tap the Share button (📤) in Safari\n2. Scroll down and select "Add to Home Screen"\n3. Tap "Add"\n\nAfriRide will appear on your home screen!';
      } else {
        instructions = 'To install AfriRide:\n\n1. Look for an install icon in your browser address bar\n2. Or check browser menu for "Install AfriRide"\n3. Click to install as an app\n\nIt will work like a native application!';
      }
      
      alert(instructions);
      return;
    }

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallPrompt(false);
        alert('AfriRide installed successfully! You can now access it from your home screen.');
      }
    } catch (error) {
      console.error('Installation failed:', error);
    }
  };

  return (
    <div className="min-h-screen sa-gradient relative overflow-hidden">
      <div className="absolute inset-0 sa-pattern opacity-20"></div>
      
      {/* Language Toggle */}
      <div className="absolute top-6 right-4 z-10">
        <LanguageToggle />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        {/* Logo */}
        <div className="text-center mb-8">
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
            Safe, reliable, and affordable rides across South Africa and beyond. 
            Connect with trusted drivers in your community.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 w-full max-w-sm">
          <Button 
            onClick={() => setLocation("/quick-login")}
            className="w-full bg-white text-orange-500 py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-gray-50 transition-colors border-2 border-orange-200"
            size="lg"
          >
            <User className="mr-2 w-5 h-5" />
            Quick Login
          </Button>
          <Button 
            onClick={() => setLocation("/auth")}
            className="w-full bg-white/20 text-white py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-white/30 transition-colors border-2 border-white/30"
            size="lg"
          >
            <User className="mr-2 w-5 h-5" />
            {t("getStartedPassenger")}
          </Button>
          <Button 
            onClick={() => setLocation("/auth")}
            className="w-full bg-amber-800 text-white py-4 rounded-xl font-semibold text-lg shadow-xl hover:bg-amber-900 transition-colors"
            size="lg"
          >
            <Car className="mr-2 w-5 h-5" />
            {t("driveWithUs")}
          </Button>
        </div>

        {/* Direct App Install */}
        <div className="mt-6 w-full max-w-sm space-y-3">
          <Button
            onClick={handleInstallClick}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold text-lg shadow-xl hover:bg-green-700 transition-colors"
            size="lg"
          >
            <Download className="mr-2 w-5 h-5" />
            Install AfriRide App
          </Button>
          
          {/* PWA Installation Guide */}
          <Button
            onClick={() => {
              const userAgent = navigator.userAgent;
              let instructions = '';
              
              if (/Android/i.test(userAgent)) {
                instructions = 'For Android:\n\n1. Open Chrome menu (⋮)\n2. Tap "Add to Home screen"\n3. Tap "Add"\n4. AfriRide will appear on your home screen\n\nOr use "Install AfriRide App" button above if available.';
              } else if (/iPhone|iPad/i.test(userAgent)) {
                instructions = 'For iPhone/iPad:\n\n1. Open this site in Safari\n2. Tap the Share button (📤)\n3. Select "Add to Home Screen"\n4. Tap "Add"\n\nThe app will appear on your home screen!';
              } else {
                instructions = 'To install AfriRide:\n\n• Chrome/Edge: Click install icon in address bar\n• Or use browser menu > "Install AfriRide"\n• The app will work like a native app';
              }
              
              alert(instructions);
            }}
            variant="outline"
            className="w-full bg-blue-600/90 text-white border-blue-400 hover:bg-blue-700 py-2.5"
            size="sm"
          >
            <Smartphone className="mr-2 w-4 h-4" />
            How to Install
          </Button>
          
          <p className="text-white/80 text-center text-xs">
            Install directly to your device for offline access and native app experience
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mt-12 max-w-md">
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
    </div>
  );
}
