import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, type, context } = await req.json();

    let systemPrompt = '';
    
    switch (type) {
      case 'continue':
        systemPrompt = 'You are a creative writing assistant. Continue the story naturally based on the context provided. Write 2-3 sentences that flow seamlessly from the existing text.';
        break;
      case 'improve':
        systemPrompt = 'You are an editor. Improve the given text by making it more engaging, fixing grammar, and enhancing clarity while maintaining the original voice and style.';
        break;
      case 'suggest':
        systemPrompt = 'You are a creative writing mentor. Provide 3 brief, actionable suggestions to improve the current writing. Focus on plot development, character depth, or narrative flow.';
        break;
      case 'brainstorm':
        systemPrompt = 'You are a creative brainstorming partner. Generate 5 creative ideas related to the prompt. Be imaginative and inspiring.';
        break;
      default:
        systemPrompt = 'You are a helpful writing assistant. Provide creative and constructive feedback.';
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Context: ${context}\n\nPrompt: ${prompt}` }
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    const suggestion = data.choices[0].message.content;

    return new Response(JSON.stringify({ suggestion }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in ai-writing-assistant function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});