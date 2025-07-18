import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Globe,
  Check,
  Volume2,
  Download,
  Wifi,
  WifiOff
} from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  downloadSize: string;
  isDownloaded: boolean;
  isOfflineReady: boolean;
}

export function LanguageSelector() {
  const { language: currentLanguage, setLanguage } = useLanguage();
  const [downloadingLanguage, setDownloadingLanguage] = useState<string>('');

  const availableLanguages: Language[] = [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸',
      downloadSize: '2.5 MB',
      isDownloaded: true,
      isOfflineReady: true
    },
    {
      code: 'af',
      name: 'Afrikaans',
      nativeName: 'Afrikaans',
      flag: '🇿🇦',
      downloadSize: '2.8 MB',
      isDownloaded: currentLanguage === 'af',
      isOfflineReady: currentLanguage === 'af'
    },
    {
      code: 'zu',
      name: 'Zulu',
      nativeName: 'isiZulu',
      flag: '🇿🇦',
      downloadSize: '3.1 MB',
      isDownloaded: currentLanguage === 'zu',
      isOfflineReady: currentLanguage === 'zu'
    },
    {
      code: 'xh',
      name: 'Xhosa',
      nativeName: 'isiXhosa',
      flag: '🇿🇦',
      downloadSize: '3.0 MB',
      isDownloaded: false,
      isOfflineReady: false
    },
    {
      code: 'st',
      name: 'Sotho',
      nativeName: 'Sesotho',
      flag: '🇿🇦',
      downloadSize: '2.9 MB',
      isDownloaded: false,
      isOfflineReady: false
    },
    {
      code: 'sw',
      name: 'Swahili',
      nativeName: 'Kiswahili',
      flag: '🇰🇪',
      downloadSize: '3.2 MB',
      isDownloaded: false,
      isOfflineReady: false
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      flag: '🇫🇷',
      downloadSize: '3.5 MB',
      isDownloaded: false,
      isOfflineReady: false
    },
    {
      code: 'pt',
      name: 'Portuguese',
      nativeName: 'Português',
      flag: '🇵🇹',
      downloadSize: '3.3 MB',
      isDownloaded: false,
      isOfflineReady: false
    },
    {
      code: 'ar',
      name: 'Arabic',
      nativeName: 'العربية',
      flag: '🇸🇦',
      downloadSize: '4.1 MB',
      isDownloaded: false,
      isOfflineReady: false
    }
  ];

  const handleLanguageSelect = async (languageCode: string) => {
    const language = availableLanguages.find(lang => lang.code === languageCode);
    if (!language) return;

    if (!language.isDownloaded) {
      setDownloadingLanguage(languageCode);
      // Simulate download process
      setTimeout(() => {
        setDownloadingLanguage('');
        language.isDownloaded = true;
        language.isOfflineReady = true;
        setLanguage(languageCode);
      }, 2000);
    } else {
      setLanguage(languageCode);
    }
  };

  const handleDownloadLanguage = async (languageCode: string) => {
    setDownloadingLanguage(languageCode);
    // Simulate download process
    setTimeout(() => {
      setDownloadingLanguage('');
      const language = availableLanguages.find(lang => lang.code === languageCode);
      if (language) {
        language.isDownloaded = true;
        language.isOfflineReady = true;
      }
    }, 2000);
  };

  const handleVoicePreview = (languageCode: string) => {
    // Simulate voice preview - in real app would use text-to-speech
    const utterance = new SpeechSynthesisUtterance("Welcome to AfriRide");
    utterance.lang = languageCode;
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      {/* Current Language */}
      <Card className="border-l-4 border-l-orange-500">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="w-5 h-5 mr-2 text-orange-600" />
            Current Language
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">
                {availableLanguages.find(lang => lang.code === currentLanguage)?.flag || '🇺🇸'}
              </span>
              <div>
                <p className="font-semibold">
                  {availableLanguages.find(lang => lang.code === currentLanguage)?.name || 'English'}
                </p>
                <p className="text-sm text-gray-600">
                  {availableLanguages.find(lang => lang.code === currentLanguage)?.nativeName || 'English'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-100 text-green-800">
                <Wifi className="w-3 h-3 mr-1" />
                Offline Ready
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleVoicePreview(currentLanguage)}
              >
                <Volume2 className="w-4 h-4 mr-1" />
                Preview
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Languages */}
      <Card>
        <CardHeader>
          <CardTitle>Available Languages</CardTitle>
          <CardDescription>
            Download languages for offline use and better performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {availableLanguages.map((language) => (
              <div
                key={language.code}
                className={`p-4 border rounded-lg transition-colors ${
                  currentLanguage === language.code 
                    ? 'border-orange-500 bg-orange-50' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{language.flag}</span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{language.name}</p>
                        {currentLanguage === language.code && (
                          <Badge className="bg-orange-100 text-orange-800">
                            <Check className="w-3 h-3 mr-1" />
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{language.nativeName}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-xs text-gray-500">Size: {language.downloadSize}</span>
                        {language.isOfflineReady ? (
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            <Wifi className="w-3 h-3 mr-1" />
                            Offline Ready
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 text-xs">
                            <WifiOff className="w-3 h-3 mr-1" />
                            Online Only
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleVoicePreview(language.code)}
                    >
                      <Volume2 className="w-4 h-4 mr-1" />
                      Preview
                    </Button>

                    {language.isDownloaded ? (
                      <Button
                        size="sm"
                        onClick={() => handleLanguageSelect(language.code)}
                        disabled={currentLanguage === language.code}
                        className={currentLanguage === language.code ? 'bg-orange-500' : ''}
                      >
                        {currentLanguage === language.code ? (
                          <>
                            <Check className="w-4 h-4 mr-1" />
                            Selected
                          </>
                        ) : (
                          'Select'
                        )}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadLanguage(language.code)}
                        disabled={downloadingLanguage === language.code}
                      >
                        {downloadingLanguage === language.code ? (
                          <>
                            <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mr-1" />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regional Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Settings</CardTitle>
          <CardDescription>
            Customize your regional preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency Format
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="ZAR">South African Rand (R)</option>
                  <option value="KES">Kenyan Shilling (KSh)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Format
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Format
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="24h">24-hour (14:30)</option>
                  <option value="12h">12-hour (2:30 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number Format
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="1,234.56">1,234.56 (English)</option>
                  <option value="1 234,56">1 234,56 (French)</option>
                  <option value="1.234,56">1.234,56 (German)</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offline Mode */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center text-blue-800">
            <WifiOff className="w-5 h-5 mr-2" />
            Offline Language Support
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-blue-700">
              Downloaded languages work even without internet connection:
            </p>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• All app text and buttons translated</li>
              <li>• Voice announcements and navigation</li>
              <li>• Emergency phrases and contacts</li>
              <li>• Basic chat templates with drivers</li>
            </ul>
            <div className="mt-4">
              <p className="text-xs text-blue-600">
                Note: Real-time features like maps and ride matching still require internet connection.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Language Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {availableLanguages.filter(lang => lang.isDownloaded).length}
              </p>
              <p className="text-sm text-gray-600">Downloaded</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {availableLanguages.length}
              </p>
              <p className="text-sm text-gray-600">Available</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {Math.round(availableLanguages.filter(lang => lang.isDownloaded).reduce((acc, lang) => acc + parseFloat(lang.downloadSize), 0) * 10) / 10} MB
              </p>
              <p className="text-sm text-gray-600">Storage Used</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {availableLanguages.filter(lang => lang.isOfflineReady).length}
              </p>
              <p className="text-sm text-gray-600">Offline Ready</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}