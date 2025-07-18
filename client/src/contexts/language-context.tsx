// Temporarily disabled due to React useState runtime error
// import { createContext, useContext, useState, ReactNode } from "react";
// import { translations } from "@/lib/translations";

type Language = "en" | "sw" | "st";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

// Fallback implementation without React hooks
export function useLanguage(): LanguageContextType {
  return {
    language: "en" as Language,
    setLanguage: () => {},
    t: (key: string) => key
  };
}
