import { useState } from "react";
import { AlertTriangle, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SOSButtonProps {
  rideId?: number;
  className?: string;
}

export function SOSButton({ rideId, className }: SOSButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sosTriggered, setSOSTriggered] = useState(false);
  const { t } = useLanguage();
  const { toast } = useToast();

  const triggerSOS = useMutation({
    mutationFn: async () => {
      const location = await getCurrentLocation();
      return apiRequest("/api/sos", {
        method: "POST",
        body: JSON.stringify({
          rideId,
          location,
        }),
      });
    },
    onSuccess: () => {
      setSOSTriggered(true);
      toast({
        title: t("emergencyContacted"),
        description: "Emergency services and your contacts have been notified",
        variant: "destructive",
      });
    },
  });

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          // Fallback to Johannesburg coordinates
          resolve({ lat: -26.2041, lng: 28.0473 });
        }
      );
    });
  };

  const shareLocationViaWhatsApp = () => {
    getCurrentLocation().then((location) => {
      const message = `🚨 EMERGENCY: I need help! My current location: https://maps.google.com/maps?q=${location.lat},${location.lng}. Please contact me immediately or call emergency services.`;
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    });
  };

  if (sosTriggered) {
    return (
      <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
        <AlertTriangle className="h-5 w-5 text-red-600 animate-pulse" />
        <span className="text-red-800 dark:text-red-200 font-medium">
          {t("emergencyContacted")}
        </span>
      </div>
    );
  }

  return (
    <>
      <Button
        variant="destructive"
        size="lg"
        className={`bg-red-600 hover:bg-red-700 ${className}`}
        onClick={() => setIsOpen(true)}
      >
        <AlertTriangle className="h-5 w-5 mr-2" />
        {t("sos")}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              {t("emergency")}
            </DialogTitle>
            <DialogDescription>
              Choose how you want to get help:
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">
            <Button
              variant="destructive"
              size="lg"
              onClick={() => triggerSOS.mutate()}
              disabled={triggerSOS.isPending}
              className="w-full"
            >
              <Phone className="h-5 w-5 mr-2" />
              {triggerSOS.isPending ? "Calling..." : t("callEmergency")}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={shareLocationViaWhatsApp}
              className="w-full border-green-500 text-green-600 hover:bg-green-50"
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              Share Location via WhatsApp
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}