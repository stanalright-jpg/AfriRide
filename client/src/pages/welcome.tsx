import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Car, User, Shield, Clock, DollarSign, Smartphone, Download } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      // Fallback: Show instructions if PWA prompt not available
      alert('To install AfriRide:\n\n1. On Android Chrome: Tap menu (⋮) > "Add to Home screen"\n2. On iPhone Safari: Tap share button > "Add to Home Screen"\n3. The app will appear on your home screen like a native app');
      return;
    }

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
          
          {/* Download Options */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => {
                // For Android: Create downloadable APK
                const link = document.createElement('a');
                link.href = '/afriride.apk';
                link.download = 'AfriRide.apk';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                // Show success message
                setTimeout(() => {
                  alert('AfriRide APK downloaded! Check your downloads folder and enable "Install from unknown sources" in Android settings to install.');
                }, 100);
              }}
              variant="outline"
              className="bg-green-600/90 text-white border-green-400 hover:bg-green-700 py-2.5"
              size="sm"
            >
              <Download className="mr-1 w-4 h-4" />
              Android APK
            </Button>
            
            <Button
              onClick={() => {
                // Show iOS installation guide
                alert('For iPhone/iPad:\n\n1. Open this site in Safari\n2. Tap the Share button (📤)\n3. Select "Add to Home Screen"\n4. Tap "Add" to install\n\nThe app will appear on your home screen!');
              }}
              variant="outline" 
              className="bg-blue-600/90 text-white border-blue-400 hover:bg-blue-700 py-2.5"
              size="sm"
            >
              <Smartphone className="mr-1 w-4 h-4" />
              iOS Install
            </Button>
          </div>
          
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
