import { useState, useEffect } from "react";
import { Mic, MicOff, Send, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { toast } from "sonner";

interface VoiceInputProps {
  onSubmit: (text: string) => Promise<void>;
  isProcessing: boolean;
}

export function VoiceInput({ onSubmit, isProcessing }: VoiceInputProps) {
  const [text, setText] = useState("");
  const { 
    isListening, 
    transcript, 
    isSupported, 
    error,
    startListening, 
    stopListening,
    resetTranscript 
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setText(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleSubmit = async () => {
    if (!text.trim()) {
      toast.error("Please enter or speak an expense");
      return;
    }
    await onSubmit(text.trim());
    setText("");
    resetTranscript();
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <Card className="animate-slide-up overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
      <CardHeader className="relative">
        <div className="flex items-center gap-3">
          <div className="icon-badge">
            <Mic className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="font-display text-xl">Voice Expense Input</CardTitle>
            <CardDescription className="text-muted-foreground">
              Speak or type. Example: "Send 0.2 AVAX to meat shop"
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 relative">
        {!isSupported && (
          <div className="flex items-center gap-3 rounded-2xl bg-warning/10 border border-warning/20 p-4 text-sm text-warning">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>Voice input requires Chrome or Edge browser.</span>
          </div>
        )}

        <div className="relative group">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isListening
                ? "Listening... speak now"
                : "Type your expense or click the mic to speak"
            }
            className={`min-h-[140px] pr-12 rounded-2xl transition-all duration-300 resize-none text-base ${
              isListening ? "ring-2 ring-primary shadow-glow" : ""
            }`}
          />
          {isListening && (
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="text-xs font-medium text-destructive animate-pulse">REC</span>
              <div className="h-3 w-3 rounded-full bg-destructive animate-pulse" />
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button
            variant={isListening ? "destructive" : "outline"}
            onClick={toggleListening}
            disabled={!isSupported || isProcessing}
            className={`flex-1 rounded-2xl h-12 text-base font-medium ${
              isListening ? "animate-glow-pulse" : "hover:border-primary/50 hover:bg-primary/5"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="mr-2 h-5 w-5" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="mr-2 h-5 w-5" />
                {isSupported ? "Start Speaking" : "Not Supported"}
              </>
            )}
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={!text.trim() || isProcessing}
            className="flex-1 rounded-2xl h-12 text-base font-medium bg-gradient-primary hover:opacity-90 transition-opacity shadow-glow"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Process Expense
              </>
            )}
          </Button>
        </div>

        {isListening && (
          <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
            <div className="flex gap-1">
              <span className="w-1.5 h-4 bg-primary/60 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-6 bg-primary/80 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
              <span className="w-1.5 h-5 bg-primary/80 rounded-full animate-pulse" style={{ animationDelay: "450ms" }} />
              <span className="w-1.5 h-3 bg-primary/60 rounded-full animate-pulse" style={{ animationDelay: "600ms" }} />
            </div>
            <span>Listening...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}