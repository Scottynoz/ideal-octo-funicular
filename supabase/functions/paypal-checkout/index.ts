import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PAYPAL-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");

    logStep("User authenticated", { userId: user.id, email: user.email });

    let tier;
    try {
      const body = await req.json();
      tier = body.tier;
      logStep("Received tier", { tier });
    } catch (jsonError) {
      logStep("JSON parsing failed", { error: jsonError.message });
      throw new Error("Invalid request body - expected JSON with tier field");
    }
    
    if (!tier) {
      throw new Error("Missing tier in request body");
    }

    // PayPal price mapping
    const priceMap = {
      starter: "9.00",
      pro: "39.00", 
      premium: "69.00"
    };

    const price = priceMap[tier as keyof typeof priceMap];
    if (!price) throw new Error("Invalid tier");

    const clientId = Deno.env.get("PAYPAL_CLIENT_ID");
    const clientSecret = Deno.env.get("PAYPAL_CLIENT_SECRET");
    
    if (!clientId || !clientSecret) {
      throw new Error("PayPal credentials not configured");
    }

    logStep("Getting PayPal access token");

    // Get PayPal access token
    const authResponse = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const authData = await authResponse.json();
    const accessToken = authData.access_token;

    logStep("Creating PayPal payment", { tier, price });

    // Create PayPal payment (not subscription since we don't have plan IDs set up)
    const paymentResponse = await fetch("https://api-m.sandbox.paypal.com/v1/payments/payment", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "sale",
        payer: {
          payment_method: "paypal",
        },
        transactions: [{
          amount: {
            total: price,
            currency: "USD",
          },
          description: `MythoScript.pro ${tier.charAt(0).toUpperCase() + tier.slice(1)} Plan`,
          item_list: {
            items: [{
              name: `${tier.charAt(0).toUpperCase() + tier.slice(1)} Plan`,
              description: `Monthly subscription to MythoScript.pro ${tier} plan`,
              quantity: "1",
              price: price,
              currency: "USD"
            }]
          }
        }],
        redirect_urls: {
          return_url: `${req.headers.get("origin") || "https://mythoscript.pro"}/success?plan=${tier}`,
          cancel_url: `${req.headers.get("origin") || "https://mythoscript.pro"}/cancel`,
        },
      }),
    });

    if (!paymentResponse.ok) {
      const errorData = await paymentResponse.json();
      logStep("Payment creation failed", errorData);
      throw new Error(`PayPal payment creation failed: ${errorData.message || 'Unknown error'}`);
    }

    const paymentData = await paymentResponse.json();
    logStep("Payment created", { paymentId: paymentData.id });

    const approvalUrl = paymentData.links.find((link: any) => link.rel === "approval_url")?.href;
    
    if (!approvalUrl) {
      throw new Error("No approval URL found in PayPal response");
    }

    return new Response(JSON.stringify({ url: approvalUrl }), {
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