import { useState } from "react";
import { Share2, MessageCircle, Mail, Copy, Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/hooks/use-toast";

interface TripSharingProps {
  rideId: number;
  pickupAddress: string;
  destinationAddress: string;
  driverName?: string;
  vehicleModel?: string;
  estimatedArrival?: string;
  trackingLink?: string;
}

export function TripSharing({
  rideId,
  pickupAddress,
  destinationAddress,
  driverName,
  vehicleModel,
  estimatedArrival,
  trackingLink,
}: TripSharingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();
  const { toast } = useToast();

  const generateTripMessage = () => {
    const baseUrl = window.location.origin;
    const tripUrl = trackingLink || `${baseUrl}/track/${rideId}`;
    
    return `🚗 I'm on my way with AfriRide!

📍 From: ${pickupAddress}
📍 To: ${destinationAddress}
${driverName ? `👨‍💼 Driver: ${driverName}` : ''}
${vehicleModel ? `🚙 Vehicle: ${vehicleModel}` : ''}
${estimatedArrival ? `⏰ ETA: ${estimatedArrival}` : ''}

Track my trip live: ${tripUrl}

#AfriRide #SafeTravel`;
  };

  const shareViaWhatsApp = () => {
    const message = generateTripMessage();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setIsOpen(false);
  };

  const shareViaEmail = () => {
    const message = generateTripMessage();
    const subject = "Track my AfriRide trip";
    const emailUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.location.href = emailUrl;
    setIsOpen(false);
  };

  const copyTripLink = async () => {
    const baseUrl = window.location.origin;
    const tripUrl = trackingLink || `${baseUrl}/track/${rideId}`;
    
    try {
      await navigator.clipboard.writeText(tripUrl);
      toast({
        title: "Link Copied",
        description: "Trip tracking link copied to clipboard",
      });
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = tripUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Link Copied",
        description: "Trip tracking link copied to clipboard",
      });
    }
    setIsOpen(false);
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Track my AfriRide trip",
          text: generateTripMessage(),
          url: trackingLink || `${window.location.origin}/track/${rideId}`,
        });
        setIsOpen(false);
      } catch (err) {
        console.log('Native sharing failed, falling back to copy');
        copyTripLink();
      }
    } else {
      copyTripLink();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share Trip
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Your Trip
          </DialogTitle>
          <DialogDescription>
            Let friends and family track your journey for peace of mind
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <Button
            onClick={shareViaWhatsApp}
            className="w-full justify-start gap-3 bg-green-600 hover:bg-green-700"
          >
            <MessageCircle className="h-5 w-5" />
            Share via WhatsApp
          </Button>

          <Button
            onClick={shareViaEmail}
            variant="outline"
            className="w-full justify-start gap-3"
          >
            <Mail className="h-5 w-5" />
            Share via Email
          </Button>

          <Button
            onClick={shareNative}
            variant="outline"
            className="w-full justify-start gap-3"
          >
            <Share2 className="h-5 w-5" />
            Share via Apps
          </Button>

          <Button
            onClick={copyTripLink}
            variant="outline"
            className="w-full justify-start gap-3"
          >
            <Copy className="h-5 w-5" />
            Copy Trip Link
          </Button>
        </div>

        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            <Link className="h-4 w-4 inline mr-1" />
            Your friends can track your trip in real-time without needing the app
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}