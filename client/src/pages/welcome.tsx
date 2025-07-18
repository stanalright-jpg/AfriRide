import { Button } from "@/components/ui/button";
import { Car, User, Shield, Clock, DollarSign, Smartphone } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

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

        {/* App Download Section */}
        <div className="mt-8 w-full max-w-sm">
          <p className="text-white/90 text-center text-sm mb-4">
            Download our mobile app for the best experience
          </p>
          <div className="flex gap-3 justify-center">
            {/* App Store Button */}
            <Button
              variant="outline"
              className="flex-1 bg-black/80 text-white border-white/30 hover:bg-black/90 py-3 px-4"
              onClick={() => window.open('https://apps.apple.com/app/afriride', '_blank')}
            >
              <div className="flex items-center space-x-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                <div className="text-left">
                  <div className="text-xs leading-tight">Download on the</div>
                  <div className="text-sm font-semibold leading-tight">App Store</div>
                </div>
              </div>
            </Button>

            {/* Google Play Button */}
            <Button
              variant="outline" 
              className="flex-1 bg-black/80 text-white border-white/30 hover:bg-black/90 py-3 px-4"
              onClick={() => window.open('https://play.google.com/store/apps/details?id=com.afriride.app', '_blank')}
            >
              <div className="flex items-center space-x-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                </svg>
                <div className="text-left">
                  <div className="text-xs leading-tight">Get it on</div>
                  <div className="text-sm font-semibold leading-tight">Google Play</div>
                </div>
              </div>
            </Button>
          </div>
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
