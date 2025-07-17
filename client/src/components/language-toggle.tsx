import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/language-context";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-full p-1">
      <Button
        variant={language === "en" ? "default" : "ghost"}
        size="sm"
        className={`px-3 py-1 text-sm rounded-full mr-1 ${
          language === "en" 
            ? "bg-white/30 text-white" 
            : "text-white/70 hover:text-white hover:bg-white/20"
        }`}
        onClick={() => setLanguage("en")}
      >
        EN
      </Button>
      <Button
        variant={language === "zu" ? "default" : "ghost"}
        size="sm"
        className={`px-3 py-1 text-sm rounded-full ${
          language === "zu" 
            ? "bg-white/30 text-white" 
            : "text-white/70 hover:text-white hover:bg-white/20"
        }`}
        onClick={() => setLanguage("zu")}
      >
        ZU
      </Button>
    </div>
  );
}
