import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Terms = () => {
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
          <h1 className="text-4xl font-bold mb-2">Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Terms and Conditions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-3">Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using MythoScript.pro, you accept and agree to be bound by 
                the terms and provision of this agreement.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Service Description</h2>
              <p className="text-muted-foreground mb-4">
                MythoScript.pro is an AI-powered writing platform that helps authors create, 
                organize, and develop their novels and creative writing projects.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>AI-assisted writing tools and suggestions</li>
                <li>Document storage and organization</li>
                <li>Character and plot development features</li>
                <li>Export and formatting capabilities</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">User Responsibilities</h2>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Provide accurate account information</li>
                <li>Maintain the security of your account</li>
                <li>Use the service only for lawful purposes</li>
                <li>Respect intellectual property rights</li>
                <li>Do not share account credentials</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Content Ownership</h2>
              <p className="text-muted-foreground">
                You retain full ownership of all content you create using MythoScript.pro. 
                We do not claim any rights to your creative work. You are responsible for 
                backing up your content and complying with applicable copyright laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Subscription Terms</h2>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Monthly subscriptions auto-renew unless cancelled</li>
                <li>You can cancel your subscription at any time</li>
                <li>Refunds are handled according to our refund policy</li>
                <li>We reserve the right to modify pricing with notice</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Service Availability</h2>
              <p className="text-muted-foreground">
                While we strive for 99.9% uptime, we cannot guarantee uninterrupted service. 
                We may perform maintenance or updates that temporarily affect availability.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Limitation of Liability</h2>
              <p className="text-muted-foreground">
                MythoScript.pro shall not be liable for any indirect, incidental, special, 
                consequential, or punitive damages, including without limitation, loss of 
                profits, data, or use.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Contact Information</h2>
              <p className="text-muted-foreground">
                For questions about these Terms of Service, contact us at{" "}
                <a href="mailto:support@mythoscript.pro" className="text-primary hover:underline">
                  support@mythoscript.pro
                </a>
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Terms;