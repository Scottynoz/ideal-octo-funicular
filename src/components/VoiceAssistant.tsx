import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Mic, MicOff, Volume2, MessageCircle } from 'lucide-react';
import { RealtimeChat } from '@/utils/RealtimeAudio';

interface VoiceAssistantProps {
  onSpeakingChange: (speaking: boolean) => void;
  className?: string;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ 
  onSpeakingChange, 
  className = '' 
}) => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [chatRef, setChatRef] = useState<RealtimeChat | null>(null);
  const [conversationState, setConversationState] = useState<'idle' | 'listening' | 'speaking'>('idle');

  const handleMessage = useCallback((event: any) => {
    // Debug logging - can be removed in production
    if (process.env.NODE_ENV === 'development') {
      console.log('Received message:', event);
    }
    
    // Handle different event types
    if (event.type === 'response.audio.delta') {
      onSpeakingChange(true);
      setConversationState('speaking');
    } else if (event.type === 'response.audio.done') {
      onSpeakingChange(false);
      setConversationState('idle');
    } else if (event.type === 'input_audio_buffer.speech_started') {
      setConversationState('listening');
    } else if (event.type === 'input_audio_buffer.speech_stopped') {
      setConversationState('idle');
    }
  }, [onSpeakingChange]);

  const startConversation = async () => {
    setIsLoading(true);
    try {
      const realtimeChat = new RealtimeChat(handleMessage);
      await realtimeChat.init();
      setChatRef(realtimeChat);
      setIsConnected(true);
      
      toast({
        title: "Voice Assistant Connected",
        description: "You can now speak naturally with your AI writing assistant",
      });
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast({
        title: "Connection Error",
        description: error instanceof Error ? error.message : 'Failed to start voice assistant',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const endConversation = () => {
    chatRef?.disconnect();
    setChatRef(null);
    setIsConnected(false);
    setConversationState('idle');
    onSpeakingChange(false);
  };

  const sendTextMessage = async (message: string) => {
    if (!chatRef) return;
    
    try {
      await chatRef.sendMessage(message);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Message Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = () => {
    switch (conversationState) {
      case 'listening':
        return 'bg-blue-500';
      case 'speaking':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (conversationState) {
      case 'listening':
        return 'Listening...';
      case 'speaking':
        return 'Speaking...';
      default:
        return isConnected ? 'Ready' : 'Disconnected';
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageCircle className="w-5 h-5" />
          Voice Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Indicator */}
        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
          <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
          <span className="text-sm font-medium">{getStatusText()}</span>
          {isConnected && (
            <Badge variant="secondary" className="ml-auto">
              Connected
            </Badge>
          )}
        </div>

        {/* Controls */}
        <div className="space-y-2">
          {!isConnected ? (
            <Button 
              onClick={startConversation}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Volume2 className="w-4 h-4 mr-2 animate-pulse" />
                  Connecting...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Start Voice Chat
                </>
              )}
            </Button>
          ) : (
            <Button 
              onClick={endConversation}
              variant="destructive"
              className="w-full"
            >
              <MicOff className="w-4 h-4 mr-2" />
              End Conversation
            </Button>
          )}
        </div>

        {/* Quick Actions */}
        {isConnected && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-muted-foreground">Quick Commands:</div>
            <div className="grid gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => sendTextMessage("Help me continue this story")}
                className="text-xs"
              >
                Continue Story
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => sendTextMessage("Give me writing suggestions")}
                className="text-xs"
              >
                Get Suggestions
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => sendTextMessage("Read my latest paragraph back to me")}
                className="text-xs"
              >
                Read Text
              </Button>
            </div>
          </div>
        )}

        {/* Usage Tips */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div>💡 <strong>Tip:</strong> Speak naturally - the AI understands context</div>
          <div>🎤 <strong>Voice:</strong> Clear audio works best</div>
          <div>⚡ <strong>Commands:</strong> Try "help me write" or "read this back"</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default VoiceAssistant;