import { useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PenTool, BookOpen, Users, Crown, Sparkles, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from '@supabase/supabase-js';
import Dashboard from '@/components/Dashboard';
import WritingWorkspace from '@/components/WritingWorkspace';
import MembershipPlans from '@/components/MembershipPlans';
import AIChatbot from '@/components/AIChatbot';
import Footer from '@/components/Footer';
import Auth from './Auth';

const Index = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'workspace'>('landing');
  const [userTier, setUserTier] = useState<'free' | 'starter' | 'pro' | 'premium'>('free');
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        // Fetch user profile data and subscription when user signs in
        if (session?.user) {
          fetchUserProfile(session.user.id);
          checkSubscription();
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (session?.user) {
        fetchUserProfile(session.user.id);
        checkSubscription();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('membership_tier')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (profile) {
        setUserTier(profile.membership_tier as 'free' | 'starter' | 'pro' | 'premium');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const checkSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) throw error;
      
      setSubscriptionData(data);
      if (data?.subscription_tier) {
        setUserTier(data.subscription_tier);
        
        // Update profile with subscription tier
        if (user?.id) {
          await supabase
            .from('profiles')
            .update({ membership_tier: data.subscription_tier })
            .eq('user_id', user.id);
        }
      }
    } catch (error) {
      // Silently handle subscription check errors to avoid UI disruption
      // This is not critical for app functionality
      setUserTier('free'); // Fallback to free tier
    }
  };

  const handleManageSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      
      if (error) throw error;
      
      if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Error",
        description: "Failed to open subscription management. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentView('landing');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/30 flex items-center justify-center">
        <div className="text-center">
          <img 
            src="/lovable-uploads/6eb7eb27-7c99-4348-a380-56e94681acef.png" 
            alt="MythoScript.pro Logo" 
            className="w-48 h-48 mx-auto mb-4 animate-pulse"
          />
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading MythoScript.pro...</p>
        </div>
      </div>
    );
  }

  // Show auth page if user is not logged in AND not on landing page with pricing
  if (!user && currentView !== 'landing') {
    return <Auth onAuthSuccess={() => setCurrentView('dashboard')} />;
  }

  if (currentView === 'dashboard') {
    return <Dashboard 
      onNavigateToWorkspace={(projectId: string) => {
        setCurrentProjectId(projectId);
        setCurrentView('workspace');
      }} 
      userTier={userTier} 
      onSignOut={handleSignOut} 
    />;
  }

  if (currentView === 'workspace') {
    return <WritingWorkspace 
      projectId={currentProjectId} 
      onBackToDashboard={() => setCurrentView('dashboard')} 
      userTier={userTier} 
      onSignOut={handleSignOut} 
    />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/30">
      {/* Header with Sign Out */}
      <header className="absolute top-0 right-0 z-50 p-4">
        <Button variant="outline" onClick={handleSignOut}>
          Sign Out
        </Button>
      </header>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <Badge variant="secondary" className="mb-4 px-4 py-1">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Novel Creation
            </Badge>
            <div className="flex items-center justify-center mb-6">
              <img 
                src="/lovable-uploads/6eb7eb27-7c99-4348-a380-56e94681acef.png" 
                alt="MythoScript.pro Logo" 
                className="h-32 w-auto"
              />
            </div>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              The complete AI-powered writing platform for authors at every stage. From idea to publication, 
              write up to 100,000 words with intelligent assistance that never leaves you stuck.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button 
                size="lg" 
                onClick={() => setCurrentView('dashboard')}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <PenTool className="w-5 h-5 mr-2" />
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Everything You Need to Write Your Novel</h2>
          <p className="text-lg text-muted-foreground">Professional-grade tools designed for serious writers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="border-2 hover:border-primary/50 transition-colors duration-300">
            <CardHeader>
              <PenTool className="w-10 h-10 text-primary mb-4" />
              <CardTitle>AI Writing Assistant</CardTitle>
              <CardDescription>
                Intelligent suggestions, plot development, and character creation powered by advanced AI
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors duration-300">
            <CardHeader>
              <BookOpen className="w-10 h-10 text-primary mb-4" />
              <CardTitle>100K Word Capacity</CardTitle>
              <CardDescription>
                Write full-length novels with robust document handling and automatic cloud saves
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors duration-300">
            <CardHeader>
              <Users className="w-10 h-10 text-primary mb-4" />
              <CardTitle>Publishing Tools</CardTitle>
              <CardDescription>
                Format, export, and prepare your manuscript for traditional or self-publishing
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Subscription Status */}
        {subscriptionData && subscriptionData.subscribed && (
          <div className="text-center mb-8">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-green-800 dark:text-green-200 font-medium">
                Active {subscriptionData.subscription_tier} subscription
              </p>
              {subscriptionData.subscription_end && (
                <p className="text-green-600 dark:text-green-300 text-sm mt-1">
                  Renews on {new Date(subscriptionData.subscription_end).toLocaleDateString()}
                </p>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleManageSubscription}
                className="mt-2"
              >
                Manage Subscription
              </Button>
            </div>
          </div>
        )}

        {/* Membership Plans */}
        <MembershipPlans 
          onSelectPlan={(tier) => {
            setUserTier(tier);
            if (tier !== 'free') {
              setTimeout(() => checkSubscription(), 2000);
            }
          }} 
          currentTier={userTier}
        />
      </div>

      {/* AI Chatbot */}
      <AIChatbot />
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;