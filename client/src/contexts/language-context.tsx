import { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "sw";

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
  sw: {
    welcome: "Karibu AfriRide",
    tagline: "Safari Yako, Kipaumbele Chetu",
    getStartedPassenger: "Anza kama Abiria",
    driveWithUs: "Endesha na AfriRide",
    safe: "Salama",
    fast: "Haraka",
    affordable: "Bei Nafuu",
    login: "Ingia",
    register: "Jisajili",
    passenger: "Abiria",
    driver: "Dereva",
    bookRides: "Oda safari",
    earnMoney: "Pata pesa",
    phoneNumber: "Nambari ya Simu",
    password: "Nywila",
    fullName: "Jina Kamili",
    email: "Barua Pepe",
    vehicleRegistration: "Usajili wa Gari",
    vehicleModel: "Aina ya Gari",
    signIn: "Ingia",
    createAccount: "Tengeneza Akaunti",
    goodMorning: "Habari za asubuhi!",
    requestRide: "Omba Safari",
    schedule: "Ratiba",
    recentTrips: "Safari za Hivi Karibuni",
    paymentMethods: "Njia za Malipo",
    home: "Nyumbani",
    history: "Historia",
    profile: "Wasifu",
    support: "Msaada",
    online: "Mtandaoni",
    offline: "Nje ya Mtandao",
    dashboard: "Dashibodi",
    earnings: "Mapato",
    totalEarned: "Jumla ya Mapato",
    completedTrips: "Safari Zilizokamilika",
    hoursOnline: "Masaa Mtandaoni",
    rating: "Kiwango",
    viewAnalytics: "Ona Takwimu",
    withdraw: "Toa Pesa",
    pickupLocation: "Mahali pa kukuchukua",
    whereTo: "Unaenda wapi?",
    chooseRide: "Chagua safari",
    cash: "Pesa Taslimu",
    mpesa: "M-Pesa",
    requestAfriRide: "Omba AfriRide",
    activeRide: "Safari Inayoendelea",
    tripInProgress: "Safari inaendelea",
    pickup: "Kuchukua",
    destination: "Marudio",
    tripStatus: "Hali ya Safari",
    completeTrip: "Maliza Safari",
    reportIssue: "Ripoti Tatizo",
    cancelTrip: "Ghairi Safari",
    tripSummary: "Muhtasari wa Safari",
    tripFare: "Ada ya Safari",
    distance: "Umbali"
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
