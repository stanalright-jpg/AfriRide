import { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "zu";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    welcome: "Welcome to AfriRide",
    tagline: "Your Journey, Our Priority",
    getStartedPassenger: "Get Started as Passenger",
    driveWithUs: "Drive with AfriRide",
    safe: "Safe",
    fast: "Fast",
    affordable: "Affordable",
    login: "Login",
    register: "Register",
    passenger: "Passenger",
    driver: "Driver",
    bookRides: "Book rides",
    earnMoney: "Earn money",
    phoneNumber: "Phone Number",
    password: "Password",
    fullName: "Full Name",
    email: "Email",
    vehicleRegistration: "Vehicle Registration",
    vehicleModel: "Vehicle Model",
    signIn: "Sign In",
    createAccount: "Create Account",
    goodMorning: "Good morning!",
    requestRide: "Request Ride",
    schedule: "Schedule",
    recentTrips: "Recent Trips",
    paymentMethods: "Payment Methods",
    home: "Home",
    history: "History",
    profile: "Profile",
    support: "Support",
    online: "Online",
    offline: "Offline",
    dashboard: "Dashboard",
    earnings: "Earnings",
    totalEarned: "Total Earned",
    completedTrips: "Completed Trips",
    hoursOnline: "Hours Online",
    rating: "Rating",
    viewAnalytics: "View Analytics",
    withdraw: "Withdraw",
    pickupLocation: "Pickup location",
    whereTo: "Where to?",
    chooseRide: "Choose a ride",
    cash: "Cash",
    mpesa: "M-Pesa",
    requestAfriRide: "Request AfriRide",
    activeRide: "Active Ride",
    tripInProgress: "Trip in progress",
    pickup: "Pickup",
    destination: "Destination",
    tripStatus: "Trip Status",
    completeTrip: "Complete Trip",
    reportIssue: "Report Issue",
    cancelTrip: "Cancel Trip",
    tripSummary: "Trip Summary",
    tripFare: "Trip Fare",
    distance: "Distance"
  },
  zu: {
    welcome: "Siyakwamukela ku-AfriRide",
    tagline: "Uhambo Lwakho, Isisekelo Sethu",
    getStartedPassenger: "Qala njengomgibeli",
    driveWithUs: "Shayela ne-AfriRide",
    safe: "Kuvikelekile",
    fast: "Kushesha",
    affordable: "Kungabizi",
    login: "Ngena",
    register: "Bhalisa",
    passenger: "Umgibeli",
    driver: "Umshayeli",
    bookRides: "Bhuka uhambo",
    earnMoney: "Zuzela imali",
    phoneNumber: "Inombolo Yefoni",
    password: "Iphasiwedi",
    fullName: "Igama Eliphelele",
    email: "I-imeyili",
    vehicleRegistration: "Ukubhalisa Kwemoto",
    vehicleModel: "Uhlobo Lwemoto",
    signIn: "Ngena",
    createAccount: "Dala i-akhawunti",
    goodMorning: "Sawubona ekuseni!",
    requestRide: "Cela uhambo",
    schedule: "Ishedyuli",
    recentTrips: "Ohambo lwamanje",
    paymentMethods: "Izindlela zokukhokha",
    home: "Ekhaya",
    history: "Umlando",
    profile: "Iphrofayili",
    support: "Usizo",
    online: "Ku-inthanethi",
    offline: "Akukho ku-inthanethi",
    dashboard: "Idashbodi",
    earnings: "Imali engenayo",
    totalEarned: "Inani elenziwe",
    completedTrips: "Ohambo oluqediwe",
    hoursOnline: "Amahora ku-inthanethi",
    rating: "Isilinganiso",
    viewAnalytics: "Bona izibalo",
    withdraw: "Khipha imali",
    pickupLocation: "Indawo yokuthatha",
    whereTo: "Uya kuphi?",
    chooseRide: "Khetha uhambo",
    cash: "Imali ekheshini",
    mpesa: "M-Pesa",
    requestAfriRide: "Cela i-AfriRide",
    activeRide: "Uhambo olusebenzayo",
    tripInProgress: "Uhambo luyaqhubeka",
    pickup: "Ukuthatha",
    destination: "Indawo yokufika",
    tripStatus: "Isimo sohambo",
    completeTrip: "Qeda uhambo",
    reportIssue: "Bika inkinga",
    cancelTrip: "Khansela uhambo",
    tripSummary: "Isifinyezo sohambo",
    tripFare: "Imali yohambo",
    distance: "Ibanga"
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
