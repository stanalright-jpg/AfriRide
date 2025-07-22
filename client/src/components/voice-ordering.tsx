import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, MicOff, ShoppingCart, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface VoiceOrderingProps {
  onOrderProcessed: (items: any[]) => void;
  userContext?: any;
}

export function VoiceOrdering({ onOrderProcessed, userContext }: VoiceOrderingProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confidence, setConfidence] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { toast } = useToast();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const audioChunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Speak your grocery order clearly...",
      });
    } catch (error) {
      toast({
        title: "Recording Error",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // For demo purposes, we'll simulate speech-to-text
      // In production, you'd use a service like Google Speech-to-Text
      const mockTranscript = "I need 2 kg bananas, 1 liter milk, and bread";
      setTranscript(mockTranscript);
      
      const response = await apiRequest("/api/ai/voice-order", {
        method: "POST",
        body: JSON.stringify({
          audioTranscript: mockTranscript,
          userContext
        })
      });

      setConfidence(response.confidence);
      
      if (response.items && response.items.length > 0) {
        onOrderProcessed(response.items);
        toast({
          title: "Order Processed",
          description: `Found ${response.items.length} items. Estimated total: R${response.estimatedTotal}`,
        });
      }

      if (response.clarificationNeeded && response.clarificationNeeded.length > 0) {
        toast({
          title: "Clarification Needed",
          description: response.clarificationNeeded.join(", "),
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Processing Error",
        description: "Failed to process voice order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Voice Ordering
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <Button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            size="lg"
            className={`w-20 h-20 rounded-full ${
              isRecording 
                ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-8 h-8 animate-spin text-white" />
            ) : isRecording ? (
              <MicOff className="w-8 h-8 text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}
          </Button>
          
          <p className="mt-2 text-sm text-gray-600">
            {isProcessing ? "Processing..." : isRecording ? "Listening..." : "Tap to start"}
          </p>
        </div>

        {transcript && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium">Transcript:</p>
            <p className="text-sm text-gray-700">{transcript}</p>
            {confidence > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Confidence: {Math.round(confidence * 100)}%
              </p>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 text-center">
          Say items like: "2 kg bananas, 1 liter milk, white bread"
        </div>
      </CardContent>
    </Card>
  );
}