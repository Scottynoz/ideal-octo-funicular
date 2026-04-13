import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PAYPAL-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseService = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Webhook received");
    
    // In a real implementation, you'd verify the PayPal webhook signature here
    const body = await req.json();
    logStep("Webhook body", body);

    // Handle payment completion
    if (body.event_type === "PAYMENT.SALE.COMPLETED") {
      const payment = body.resource;
      const description = payment.description || "";
      
      // Extract tier from description (e.g., "MythoScript.pro Starter Plan")
      let tier = 'free';
      if (description.toLowerCase().includes('starter')) tier = 'starter';
      else if (description.toLowerCase().includes('pro')) tier = 'pro';
      else if (description.toLowerCase().includes('premium')) tier = 'premium';
      
      logStep("Payment completed", { paymentId: payment.id, tier });
      
      // You would need to identify the user somehow - could be via custom field or PayPal payer email
      const payerEmail = payment.payer?.payer_info?.email;
      
      if (payerEmail && tier !== 'free') {
        // Update user's membership tier
        await supabaseService
          .from("profiles")
          .update({ membership_tier: tier })
          .eq("email", payerEmail);
          
        logStep("Updated user membership tier", { email: payerEmail, tier });
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    logStep("ERROR", { message: error.message });
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});