import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [plan, setPlan] = useState<string>('');

  useEffect(() => {
    const planParam = searchParams.get('plan');
    const paymentId = searchParams.get('paymentId');
    const payerId = searchParams.get('PayerID');
    
    if (planParam) {
      setPlan(planParam);
      
      // If we have payment details, update the user's membership tier
      if (paymentId && payerId) {
        updateMembershipTier(planParam);
      }
    }
  }, [searchParams]);

  const updateMembershipTier = async (tier: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      // Update the user's profile with the new membership tier
      const { error } = await supabase
        .from('profiles')
        .update({ membership_tier: tier })
        .eq('user_id', session.user.id);

      if (error) {
        console.error('Error updating membership tier:', error);
      }
    } catch (error) {
      console.error('Error updating membership tier:', error);
    }
  };

  const planNames = {
    starter: 'Starter Writer',
    pro: 'Professional Writer', 
    premium: 'Master Author'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/30 flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center">
        <CardHeader>
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-700">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {plan && (
            <div>
              <p className="text-muted-foreground mb-2">You've successfully upgraded to:</p>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {planNames[plan as keyof typeof planNames] || plan}
              </Badge>
            </div>
          )}
          
          <p className="text-muted-foreground">
            Your subscription is now active! You can start using all the premium features immediately.
          </p>
          
          <div className="pt-4">
            <Button asChild className="w-full">
              <Link to="/">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;