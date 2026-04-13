import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { VoiceRecorder, blobToBase64 } from '@/utils/VoiceRecorder';
import { supabase } from '@/integrations/supabase/client';

interface VoiceInterfaceProps {
  onTranscription: (text: string) => void;
  onAudioGenerated: (audioUrl: string) => void;
  className?: string;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ 
  onTranscription, 
  onAudioGenerated, 
  className = '' 
}) => {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const recorderRef = useRef<VoiceRecorder | null>(null);

  const handleDataAvailable = async (audioBlob: Blob) => {
    setIsProcessing(true);
    try {
      const base64Audio = await blobToBase64(audioBlob);
      
      const { data, error } = await supabase.functions.invoke('voice-to-text', {
        body: { audio: base64Audio }
      });

      if (error) throw error;

      if (data.text) {
        onTranscription(data.text);
        toast({
          title: "Voice recorded",
          description: "Text transcribed successfully",
        });
      }
    } catch (error) {
      console.error('Transcription error:', error);
      toast({
        title: "Error",
        description: "Failed to transcribe audio",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleError = (error: Error) => {
    console.error('Recording error:', error);
    toast({
      title: "Recording Error",
      description: error.message,
      variant: "destructive",
    });
    setIsRecording(false);
  };

  const startRecording = async () => {
    try {
      recorderRef.current = new VoiceRecorder(handleDataAvailable, handleError);
      await recorderRef.current.startRecording();
      setIsRecording(true);
      toast({
        title: "Recording started",
        description: "Speak now...",
      });
    } catch (error) {
      handleError(error as Error);
    }
  };

  const stopRecording = () => {
    if (recorderRef.current) {
      recorderRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const generateSpeech = async (text: string) => {
    if (!text.trim()) return;

    setIsGeneratingAudio(true);
    try {
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text: text.trim() }
      });

      if (error) throw error;

      if (data.audioContent) {
        const audioBlob = new Blob(
          [Uint8Array.from(atob(data.audioContent), c => c.charCodeAt(0))],
          { type: 'audio/mpeg' }
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        onAudioGenerated(audioUrl);
        
        // Play the audio immediately
        const audio = new Audio(audioUrl);
        audio.play();
        
        toast({
          title: "Audio generated",
          description: "Playing generated speech",
        });
      }
    } catch (error) {
      console.error('Speech generation error:', error);
      toast({
        title: "Error",
        description: "Failed to generate speech",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        variant={isRecording ? "destructive" : "outline"}
        size="sm"
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className="flex items-center gap-2"
      >
        {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        {isProcessing ? 'Processing...' : isRecording ? 'Stop' : 'Record'}
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          const selection = window.getSelection()?.toString();
          if (selection) {
            generateSpeech(selection);
          } else {
            toast({
              title: "No text selected",
              description: "Select some text to convert to speech",
              variant: "destructive",
            });
          }
        }}
        disabled={isGeneratingAudio}
        className="flex items-center gap-2"
      >
        {isGeneratingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        {isGeneratingAudio ? 'Generating...' : 'Speak Text'}
      </Button>
    </div>
  );
};

export default VoiceInterface;