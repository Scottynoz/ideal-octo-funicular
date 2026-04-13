import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, PenTool, Sparkles, Users, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link to="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <h1 className="text-4xl font-bold mb-2">About MythoScript.pro</h1>
          <p className="text-muted-foreground">Empowering writers with AI-powered creativity</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="w-6 h-6 text-primary" />
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                MythoScript.pro was created to democratize novel writing by providing powerful, 
                AI-assisted tools that help writers of all levels bring their stories to life. 
                We believe every story deserves to be told, and technology should empower creativity, 
                not replace it.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                What Makes Us Different
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-semibold">AI-Powered Assistance</h3>
                  <p className="text-sm text-muted-foreground">
                    Our advanced AI helps with plot development, character creation, and 
                    writing suggestions while preserving your unique voice.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold">100,000 Word Capacity</h3>
                  <p className="text-sm text-muted-foreground">
                    Write full-length novels without word limits, with robust document 
                    management and cloud synchronization.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold">Publishing Ready</h3>
                  <p className="text-sm text-muted-foreground">
                    Export your work in professional formats ready for traditional 
                    publishers or self-publishing platforms.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold">Writer-Centric Design</h3>
                  <p className="text-sm text-muted-foreground">
                    Built by writers, for writers. Every feature is designed to enhance 
                    your creative process, not complicate it.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                Our Community
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Join thousands of writers who have already discovered the power of AI-assisted 
                writing. From first-time novelists to published authors, our community spans 
                all genres and experience levels.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-primary/10 rounded-lg">
                  <div className="text-2xl font-bold text-primary">10,000+</div>
                  <div className="text-sm text-muted-foreground">Active Writers</div>
                </div>
                <div className="p-4 bg-primary/10 rounded-lg">
                  <div className="text-2xl font-bold text-primary">50M+</div>
                  <div className="text-sm text-muted-foreground">Words Written</div>
                </div>
                <div className="p-4 bg-primary/10 rounded-lg">
                  <div className="text-2xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">Published Works</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-primary" />
                Our Story
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Founded in 2024, MythoScript.pro emerged from the recognition that while AI 
                technology was advancing rapidly, writers needed tools that enhanced their 
                creativity rather than replacing it. Our team of developers, writers, and 
                AI specialists worked together to create a platform that understands the 
                unique challenges of novel writing.
              </p>
              <p className="text-muted-foreground">
                We're constantly evolving our platform based on user feedback and the latest 
                advances in AI technology, always keeping the writer's creative process at 
                the heart of everything we do.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Have questions, feedback, or need support? We'd love to hear from you.
              </p>
              <div className="space-y-2">
                <p>
                  <strong>Support:</strong>{" "}
                  <a href="mailto:support@mythoscript.pro" className="text-primary hover:underline">
                    support@mythoscript.pro
                  </a>
                </p>
                <p>
                  <strong>General:</strong>{" "}
                  <a href="mailto:hello@mythoscript.pro" className="text-primary hover:underline">
                    hello@mythoscript.pro
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default About;