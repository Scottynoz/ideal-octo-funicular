import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { 
  Lightbulb, 
  Edit, 
  ArrowRight, 
  Brain,
  Sparkles,
  Loader2
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AIWritingAssistantProps {
  content: string;
  onSuggestionApply: (suggestion: string) => void;
  userTier: 'free' | 'starter' | 'pro' | 'premium';
}

const AIWritingAssistant: React.FC<AIWritingAssistantProps> = ({
  content,
  onSuggestionApply,
  userTier
}) => {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const getSuggestion = async (type: string, prompt?: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-writing-assistant', {
        body: { 
          prompt: prompt || `Please ${type} this text`,
          type,
          context: content.slice(-1000) // Last 1000 characters for context
        }
      });

      if (error) throw error;

      if (data.suggestion) {
        setSuggestions(prev => [data.suggestion, ...prev.slice(0, 4)]);
        toast({
          title: "AI Suggestion Generated",
          description: `${type} suggestion ready`,
        });
      }
    } catch (error) {
      console.error('AI suggestion error:', error);
      toast({
        title: "Error",
        description: "Failed to generate suggestion",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomPrompt = () => {
    if (!customPrompt.trim()) return;
    getSuggestion('custom', customPrompt);
    setCustomPrompt('');
  };

  const quickActions = [
    { 
      type: 'continue', 
      label: 'Continue Story', 
      icon: ArrowRight, 
      description: 'Add 2-3 sentences to continue the narrative'
    },
    { 
      type: 'improve', 
      label: 'Improve Text', 
      icon: Edit, 
      description: 'Enhance grammar, style, and clarity'
    },
    { 
      type: 'suggest', 
      label: 'Get Suggestions', 
      icon: Lightbulb, 
      description: 'Receive creative writing tips'
    },
    { 
      type: 'brainstorm', 
      label: 'Brainstorm Ideas', 
      icon: Brain, 
      description: 'Generate creative plot ideas'
    }
  ];

  const tierLimits = {
    free: 3,
    starter: 10,
    pro: 20,
    premium: Infinity
  };

  const dailyUsage = suggestions.length; // Simple usage tracking
  const canUseAI = dailyUsage < tierLimits[userTier];

  return (
    <Card className="w-full">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">AI Writing Assistant</h3>
          </div>
          <Badge variant={canUseAI ? "default" : "secondary"}>
            {userTier.toUpperCase()} - {dailyUsage}/{tierLimits[userTier] === Infinity ? '∞' : tierLimits[userTier]}
          </Badge>
        </div>

        {!canUseAI && (
          <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
            You've reached your daily AI assistance limit. Upgrade for more suggestions!
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action) => (
            <Button
              key={action.type}
              variant="outline"
              size="sm"
              onClick={() => getSuggestion(action.type)}
              disabled={isLoading || !canUseAI || !content.trim()}
              className="flex items-center gap-2 h-auto p-3 text-left justify-start"
            >
              <action.icon className="w-4 h-4 flex-shrink-0" />
              <div>
                <div className="font-medium text-sm">{action.label}</div>
                <div className="text-xs text-muted-foreground">{action.description}</div>
              </div>
            </Button>
          ))}
        </div>

        <Separator />

        <div className="space-y-2">
          <Textarea
            placeholder="Ask AI anything about your writing..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="min-h-[60px]"
          />
          <Button
            onClick={handleCustomPrompt}
            disabled={isLoading || !canUseAI || !customPrompt.trim()}
            className="w-full"
            size="sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              'Get Custom Suggestion'
            )}
          </Button>
        </div>

        {suggestions.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Recent Suggestions</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <div key={index} className="p-3 bg-muted rounded-lg space-y-2">
                    <p className="text-sm">{suggestion}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSuggestionApply(suggestion)}
                      className="w-full"
                    >
                      Apply Suggestion
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default AIWritingAssistant;