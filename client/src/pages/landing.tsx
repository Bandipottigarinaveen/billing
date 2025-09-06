import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Users, Headphones, Shield, CheckCircle, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <CreditCard className="text-primary-foreground w-4 h-4" />
            </div>
            <span className="font-semibold text-lg">BillingPro</span>
          </div>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-5xl font-bold mb-6 text-foreground">
            Streamlined Billing & Support Management
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Manage subscriptions, process payments, and provide excellent customer support all in one integrated platform.
          </p>
          <div className="flex gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-get-started"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground">Comprehensive tools for billing and customer management</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="text-primary w-6 h-6" />
                </div>
                <CardTitle className="text-lg">Subscription Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Flexible plans, automated billing, and seamless upgrades/downgrades
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="text-accent w-6 h-6" />
                </div>
                <CardTitle className="text-lg">Secure Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Stripe integration with PCI compliance and fraud protection
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Headphones className="text-chart-3 w-6 h-6" />
                </div>
                <CardTitle className="text-lg">Support System</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Integrated ticketing system with priority management
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="text-chart-4 w-6 h-6" />
                </div>
                <CardTitle className="text-lg">Admin Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Comprehensive analytics and user management tools
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-muted-foreground">Choose the plan that fits your business needs</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Starter</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">$29</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">Perfect for small teams</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">Up to 5 users</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">10GB storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">Email support</span>
                  </div>
                </div>
                <Button 
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  onClick={() => window.location.href = '/api/login'}
                  data-testid="button-select-starter"
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            <Card className="relative border-2 border-primary">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
                  Most Popular
                </span>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Professional</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">$89</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">For growing businesses</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">Up to 25 users</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">100GB storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">Priority support</span>
                  </div>
                </div>
                <Button 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => window.location.href = '/api/login'}
                  data-testid="button-select-professional"
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Enterprise</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">$199</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">For large organizations</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">Unlimited users</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">1TB storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-accent w-4 h-4" />
                    <span className="text-sm">24/7 phone support</span>
                  </div>
                </div>
                <Button 
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                  onClick={() => window.location.href = '/api/login'}
                  data-testid="button-select-enterprise"
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-3xl font-bold mb-4 text-primary-foreground">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-8">
            Join thousands of businesses using BillingPro to manage their subscriptions and support.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-start-free-trial"
            className="bg-card text-foreground hover:bg-card/90"
          >
            Start Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <CreditCard className="text-primary-foreground w-4 h-4" />
              </div>
              <span className="font-semibold">BillingPro</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 BillingPro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
