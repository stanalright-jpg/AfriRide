import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Globe, MapPin, Phone, CreditCard } from 'lucide-react';

interface Country {
  id: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  dialCode: string;
  cities: string[];
  paymentMethods: string[];
  languages: string[];
  timezone: string;
  isActive: boolean;
  launchDate?: string;
  status: 'live' | 'beta' | 'coming_soon';
}

const africanCountries: Country[] = [
  {
    id: 'za',
    name: 'South Africa',
    flag: '🇿🇦',
    currency: 'ZAR',
    currencySymbol: 'R',
    dialCode: '+27',
    cities: ['Cape Town', 'Johannesburg', 'Pretoria', 'Durban', 'Port Elizabeth', 'Bloemfontein'],
    paymentMethods: ['Cash', 'Ozow', 'SnapScan', 'PayFast', 'AfriRide Wallet'],
    languages: ['English', 'Afrikaans', 'Zulu', 'Xhosa'],
    timezone: 'SAST',
    isActive: true,
    launchDate: '2025-07-18',
    status: 'live'
  },
  {
    id: 'ng',
    name: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN',
    currencySymbol: '₦',
    dialCode: '+234',
    cities: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin City'],
    paymentMethods: ['Cash', 'Paystack', 'Flutterwave', 'Bank Transfer', 'USSD'],
    languages: ['English', 'Yoruba', 'Igbo', 'Hausa'],
    timezone: 'WAT',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'ke',
    name: 'Kenya',
    flag: '🇰🇪',
    currency: 'KES',
    currencySymbol: 'KSh',
    dialCode: '+254',
    cities: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika'],
    paymentMethods: ['Cash', 'M-Pesa', 'Airtel Money', 'T-Kash', 'Bank Transfer'],
    languages: ['English', 'Swahili', 'Kikuyu', 'Luhya'],
    timezone: 'EAT',
    isActive: false,
    status: 'beta'
  },
  {
    id: 'gh',
    name: 'Ghana',
    flag: '🇬🇭',
    currency: 'GHS',
    currencySymbol: 'GH₵',
    dialCode: '+233',
    cities: ['Accra', 'Kumasi', 'Tamale', 'Sekondi-Takoradi', 'Cape Coast', 'Sunyani'],
    paymentMethods: ['Cash', 'Mobile Money', 'Paystack', 'Bank Transfer'],
    languages: ['English', 'Twi', 'Ga', 'Ewe'],
    timezone: 'GMT',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'ug',
    name: 'Uganda',
    flag: '🇺🇬',
    currency: 'UGX',
    currencySymbol: 'USh',
    dialCode: '+256',
    cities: ['Kampala', 'Gulu', 'Lira', 'Jinja', 'Mbale', 'Mbarara'],
    paymentMethods: ['Cash', 'Mobile Money', 'Airtel Money', 'Bank Transfer'],
    languages: ['English', 'Luganda', 'Swahili', 'Luo'],
    timezone: 'EAT',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'tz',
    name: 'Tanzania',
    flag: '🇹🇿',
    currency: 'TZS',
    currencySymbol: 'TSh',
    dialCode: '+255',
    cities: ['Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza', 'Mbeya', 'Tanga'],
    paymentMethods: ['Cash', 'M-Pesa', 'Airtel Money', 'Tigo Pesa', 'Bank Transfer'],
    languages: ['English', 'Swahili', 'Sukuma', 'Chagga'],
    timezone: 'EAT',
    isActive: false,
    status: 'beta'
  },
  {
    id: 'eg',
    name: 'Egypt',
    flag: '🇪🇬',
    currency: 'EGP',
    currencySymbol: 'E£',
    dialCode: '+20',
    cities: ['Cairo', 'Alexandria', 'Giza', 'Sharm El Sheikh', 'Luxor', 'Aswan'],
    paymentMethods: ['Cash', 'Fawry', 'Vodafone Cash', 'Bank Transfer', 'Credit Card'],
    languages: ['Arabic', 'English'],
    timezone: 'EET',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'ma',
    name: 'Morocco',
    flag: '🇲🇦',
    currency: 'MAD',
    currencySymbol: 'DH',
    dialCode: '+212',
    cities: ['Casablanca', 'Rabat', 'Marrakech', 'Fez', 'Tangier', 'Agadir'],
    paymentMethods: ['Cash', 'CIH Mobile', 'Orange Money', 'Bank Transfer', 'Credit Card'],
    languages: ['Arabic', 'French', 'Berber', 'English'],
    timezone: 'WET',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'et',
    name: 'Ethiopia',
    flag: '🇪🇹',
    currency: 'ETB',
    currencySymbol: 'Br',
    dialCode: '+251',
    cities: ['Addis Ababa', 'Dire Dawa', 'Mekelle', 'Gondar', 'Adama', 'Awasa'],
    paymentMethods: ['Cash', 'HelloCash', 'M-Birr', 'Bank Transfer'],
    languages: ['Amharic', 'Oromo', 'Tigrinya', 'English'],
    timezone: 'EAT',
    isActive: false,
    status: 'coming_soon'
  },
  {
    id: 'rw',
    name: 'Rwanda',
    flag: '🇷🇼',
    currency: 'RWF',
    currencySymbol: 'FRw',
    dialCode: '+250',
    cities: ['Kigali', 'Butare', 'Gitarama', 'Ruhengeri', 'Gisenyi', 'Byumba'],
    paymentMethods: ['Cash', 'MoMo', 'Airtel Money', 'Bank Transfer'],
    languages: ['Kinyarwanda', 'English', 'French', 'Swahili'],
    timezone: 'CAT',
    isActive: false,
    status: 'beta'
  }
];

interface CountrySelectorProps {
  onCountrySelect: (country: Country) => void;
  selectedCountry: Country | null;
}

export default function CountrySelector({ onCountrySelect, selectedCountry }: CountrySelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(!selectedCountry);

  const filteredCountries = africanCountries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.cities.some(city => city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCountrySelect = (country: Country) => {
    onCountrySelect(country);
    setIsOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-500';
      case 'beta': return 'bg-yellow-500';
      case 'coming_soon': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'live': return 'Live';
      case 'beta': return 'Beta';
      case 'coming_soon': return 'Coming Soon';
      default: return 'Unknown';
    }
  };

  if (selectedCountry && !isOpen) {
    return (
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-2"
        >
          <span className="text-lg">{selectedCountry.flag}</span>
          <span>{selectedCountry.name}</span>
          <Globe className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center space-x-2">
          <Globe className="h-4 w-4" />
          <span>{selectedCountry ? selectedCountry.name : 'Select Country'}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>Choose Your Country</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search countries or cities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCountries.map((country) => (
              <Card 
                key={country.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  country.isActive 
                    ? 'hover:border-orange-500 border-2' 
                    : 'opacity-75 hover:opacity-100'
                } ${selectedCountry?.id === country.id ? 'ring-2 ring-orange-500' : ''}`}
                onClick={() => handleCountrySelect(country)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{country.flag}</span>
                      <span className="text-lg">{country.name}</span>
                    </div>
                    <Badge className={`${getStatusColor(country.status)} text-white`}>
                      {getStatusText(country.status)}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <CreditCard className="h-3 w-3" />
                      <span className="text-sm">{country.currencySymbol} {country.currency}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Phone className="h-3 w-3" />
                      <span className="text-sm">{country.dialCode}</span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm mb-1 flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      Major Cities
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {country.cities.slice(0, 4).map((city, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {city}
                        </Badge>
                      ))}
                      {country.cities.length > 4 && (
                        <Badge variant="secondary" className="text-xs">
                          +{country.cities.length - 4} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm mb-1">Payment Methods</h4>
                    <div className="flex flex-wrap gap-1">
                      {country.paymentMethods.slice(0, 3).map((method, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {method}
                        </Badge>
                      ))}
                      {country.paymentMethods.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{country.paymentMethods.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-1">Languages</h4>
                    <div className="flex flex-wrap gap-1">
                      {country.languages.slice(0, 3).map((language, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {language}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {country.status === 'coming_soon' && (
                    <div className="text-center py-2">
                      <p className="text-sm text-gray-600">
                        🚀 AfriRide is coming soon to {country.name}!
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Join our waiting list for early access
                      </p>
                    </div>
                  )}

                  {country.status === 'beta' && (
                    <div className="text-center py-2">
                      <p className="text-sm text-orange-600">
                        🧪 Beta testing available in {country.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Limited features, early access
                      </p>
                    </div>
                  )}

                  {country.status === 'live' && country.launchDate && (
                    <div className="text-center py-2">
                      <p className="text-sm text-green-600">
                        ✅ Fully operational since {new Date(country.launchDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        All features available
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center py-4 border-t">
            <p className="text-sm text-gray-600 mb-2">
              Don't see your country? We're expanding across Africa!
            </p>
            <Button variant="outline" size="sm">
              Request Your Country
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Country context for managing selected country
export const CountryContext = React.createContext<{
  selectedCountry: Country | null;
  setSelectedCountry: (country: Country | null) => void;
  countries: Country[];
}>({
  selectedCountry: null,
  setSelectedCountry: () => {},
  countries: africanCountries,
});

export function CountryProvider({ children }: { children: React.ReactNode }) {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(africanCountries[0]);

  useEffect(() => {
    // Safely access localStorage only on client side
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('afriride-selected-country');
      if (saved) {
        try {
          const countryId = JSON.parse(saved);
          const foundCountry = africanCountries.find(c => c.id === countryId);
          if (foundCountry) {
            setSelectedCountry(foundCountry);
          }
        } catch {
          // Invalid saved data, keep default
        }
      }
    }
  }, []);

  const handleSetSelectedCountry = (country: Country | null) => {
    setSelectedCountry(country);
    if (country && typeof window !== 'undefined') {
      localStorage.setItem('afriride-selected-country', JSON.stringify(country.id));
    }
  };

  return (
    <CountryContext.Provider
      value={{
        selectedCountry,
        setSelectedCountry: handleSetSelectedCountry,
        countries: africanCountries,
      }}
    >
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = React.useContext(CountryContext);
  if (!context) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
}