// Simple fallback implementation to prevent runtime errors
export type Language = "en" | "sw" | "st";

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

// Fallback implementation that works without React context
export function useLanguage(): LanguageContextType {
  return {
    language: "en" as Language,
    setLanguage: () => {},
    t: (key: string) => key
  };
}

// Dummy export to satisfy import requirements
export function LanguageProvider({ children }: { children: any }) {
  return children;
}
