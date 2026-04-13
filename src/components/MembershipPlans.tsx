import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface MembershipPlansProps {
  onSelectPlan: (tier: 'free' | 'starter' | 'pro' | 'premium') => void;
  currentTier?: 'free' | 'starter' | 'pro' | 'premium';
}

const MembershipPlans = ({ onSelectPlan, currentTier = 'free' }: MembershipPlansProps) => {
  const { toast } = useToast();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const plans = [
    {
      tier: 'starter' as const,
      name: 'Starter Writer',
      price: '$9',
      description: 'Perfect entry point with 14 day free trial',
      features: [
        '3 Novel Projects',
        '50,000 words per project',
        'Enhanced AI suggestions (20/month)',
        'Premium export formats',
        'Priority cloud storage',
        'Basic chapter organization',
        '14 day free trial'
      ],
      icon: <Sparkles className="w-5 h-5" />,
      popular: true,
      buttonText: 'Start Free Trial'
    },
    {
      tier: 'pro' as const,
      name: 'Professional Writer',
      price: '$39',
      description: 'For serious authors ready to complete their novels',
      features: [
        '5 Novel Projects',
        '100,000 words per project',
        'Advanced AI suggestions (50/month)',
        'Premium export formats',
        'Priority cloud storage',
        'Chapter organization',
        'Character development tools',
        'Plot timeline tracker'
      ],
      icon: <Crown className="w-6 h-6" />,
      popular: true,
      buttonText: 'Upgrade to Pro'
    },
    {
      tier: 'premium' as const,
      name: 'Master Author',
      price: '$69',
      description: 'Everything you need for unlimited novel creation',
      features: [
        'Unlimited Novel Projects',
        '100,000 words per project',
        'Unlimited AI suggestions',
        'All export formats',
        'Unlimited cloud storage',
        'Advanced collaboration tools',
        'Publishing guidance',
        'Priority support',
        'Beta feature access',
        'Custom AI training'
      ],
      icon: <Sparkles className="w-6 h-6" />,
      popular: false,
      buttonText: 'Go Premium'
    }
  ];

  const handlePlanSelection = async (tier: 'starter' | 'pro' | 'premium') => {
    setLoadingTier(tier);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        toast({
          title: "Sign Up Required",
          description: "Please create an account to upgrade your plan.",
          variant: "default",
        });
        return;
      }

      toast({
        title: "Processing...",
        description: "Setting up your PayPal checkout...",
      });

      const { data, error } = await supabase.functions.invoke('paypal-checkout', {
        body: { tier },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (error) {
        toast({
          title: "Checkout Error",
          description: error.message || "Failed to start checkout process",
          variant: "destructive",
        });
        return;
      }

      if (data?.url) {
        toast({
          title: "Redirecting...",
          description: "Opening PayPal checkout in new window...",
        });
        window.open(data.url, '_blank');
      } else {
        toast({
          title: "Checkout Error", 
          description: "No checkout URL received from server",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <div className="py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">Choose Your Writing Journey</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Whether you're just starting or you're a seasoned author, we have the perfect plan to support your creative process
        </p>
      </div>

      {/* Paid Plans Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <Card 
            key={plan.tier} 
            className={`relative border-2 transition-all duration-300 hover:shadow-lg ${
              currentTier === plan.tier
                ? 'border-primary bg-primary/10 shadow-[var(--shadow-elegant)]'
                : 'border-border hover:border-primary/50'
            }`}
          >
            {currentTier === plan.tier && (
              <Badge 
                className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600 text-white"
              >
                Your Plan
              </Badge>
            )}
            {plan.popular && currentTier !== plan.tier && (
              <Badge 
                className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground"
              >
                Most Popular
              </Badge>
            )}

            <CardHeader className="text-center pb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 bg-primary text-primary-foreground">
                {plan.icon}
              </div>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <div className="flex items-baseline justify-center">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-1">/month</span>
              </div>
              <CardDescription className="text-sm">{plan.description}</CardDescription>
            </CardHeader>

            <CardContent>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-primary mr-3 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                className="w-full"
                variant={currentTier === plan.tier ? "secondary" : "default"}
                onClick={() => {
                  if (currentTier !== plan.tier) {
                    handlePlanSelection(plan.tier);
                  }
                }}
                disabled={currentTier === plan.tier || loadingTier !== null}
              >
                {loadingTier === plan.tier && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {currentTier === plan.tier ? 'Current Plan' : plan.buttonText}
              </Button>
              
              {plan.tier === 'starter' && (
                <p className="text-xs text-muted-foreground text-center mt-3">
                  No credit card required for 14-day trial. Cancel anytime.
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center mt-12">
        <p className="text-sm text-muted-foreground">
          All plans include automatic saves, cloud sync, and access to our writing community
        </p>
      </div>
    </div>
  );
};

export default MembershipPlans;