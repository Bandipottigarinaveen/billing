import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import MockCheckoutForm from "@/components/subscription/mock-checkout-form";
import { CheckCircle, Crown, Zap, Shield } from "lucide-react";

export default function Subscriptions() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/plans"],
    enabled: isAuthenticated,
  });

  const { data: currentSubscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["/api/subscription"],
    enabled: isAuthenticated,
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest("POST", "/api/create-subscription", { planId });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        // Direct success, no checkout needed for demo
        queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });
        toast({
          title: "Success! 🎉",
          description: "Your subscription has been activated!",
          variant: "default",
        });
      } else {
        setSelectedPlanId(data.subscriptionId);
        setShowCheckout(true);
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const handleSelectPlan = (planId: string) => {
    if (currentSubscription?.status === 'active') {
      // Handle plan change/upgrade
      toast({
        title: "Plan Change",
        description: "Contact support to change your plan.",
        variant: "default",
      });
      return;
    }
    
    const plan = plans?.find((p: any) => p.id === planId);
    setSelectedPlan(plan);
    setSelectedPlanId(planId);
    setShowCheckout(true);
  };

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'starter':
        return <Zap className="w-6 h-6" />;
      case 'professional':
        return <Crown className="w-6 h-6" />;
      case 'enterprise':
        return <Shield className="w-6 h-6" />;
      default:
        return <Crown className="w-6 h-6" />;
    }
  };

  const isPlanCurrent = (planId: string) => {
    return currentSubscription?.planId === planId && currentSubscription?.status === 'active';
  };

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Subscriptions"
          description="Manage your subscription plans and billing preferences."
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Current Subscription Status */}
          {currentSubscription && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="text-primary w-5 h-5" />
                  Current Subscription
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold" data-testid="text-current-subscription-plan">
                      {currentSubscription.plan?.name || 'Unknown Plan'}
                    </p>
                    <p className="text-muted-foreground">
                      Status: <Badge 
                        variant={currentSubscription.status === 'active' ? 'default' : 'destructive'}
                        data-testid="badge-subscription-status"
                      >
                        {currentSubscription.status}
                      </Badge>
                    </p>
                    {currentSubscription.currentPeriodEnd && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {currentSubscription.cancelAtPeriodEnd 
                          ? `Cancels on ${new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}`
                          : `Renews on ${new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}`
                        }
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${currentSubscription.plan?.price || '0'}</p>
                    <p className="text-muted-foreground text-sm">/month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Available Plans */}
          <Card>
            <CardHeader>
              <CardTitle>Available Plans</CardTitle>
              <p className="text-muted-foreground">Choose the plan that best fits your needs</p>
            </CardHeader>
            <CardContent>
              {plansLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {plans?.map((plan: any) => {
                    const isCurrent = isPlanCurrent(plan.id);
                    const isPopular = plan.name.toLowerCase() === 'professional';
                    
                    return (
                      <Card 
                        key={plan.id} 
                        className={`relative ${isCurrent ? 'border-2 border-primary' : ''} ${
                          isPopular && !isCurrent ? 'border-2 border-accent' : ''
                        }`}
                      >
                        {isCurrent && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <Badge className="bg-primary text-primary-foreground">
                              Current Plan
                            </Badge>
                          </div>
                        )}
                        {isPopular && !isCurrent && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <Badge className="bg-accent text-accent-foreground">
                              Most Popular
                            </Badge>
                          </div>
                        )}
                        
                        <CardHeader className="text-center">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                            <div className="text-primary">
                              {getPlanIcon(plan.name)}
                            </div>
                          </div>
                          <CardTitle className="text-xl" data-testid={`text-plan-name-${plan.id}`}>
                            {plan.name}
                          </CardTitle>
                          <div className="mt-2">
                            <span className="text-3xl font-bold" data-testid={`text-plan-price-${plan.id}`}>
                              ${plan.price}
                            </span>
                            <span className="text-muted-foreground">/month</span>
                          </div>
                          {plan.description && (
                            <p className="text-sm text-muted-foreground mt-2">
                              {plan.description}
                            </p>
                          )}
                        </CardHeader>
                        
                        <CardContent>
                          <ul className="space-y-2 mb-6">
                            {plan.features?.map((feature: string, index: number) => (
                              <li key={index} className="flex items-center text-sm">
                                <CheckCircle className="text-accent w-4 h-4 mr-2 flex-shrink-0" />
                                <span>{feature}</span>
                              </li>
                            )) || (
                              <>
                                <li className="flex items-center text-sm">
                                  <CheckCircle className="text-accent w-4 h-4 mr-2" />
                                  {plan.maxUsers ? `Up to ${plan.maxUsers} users` : 'Unlimited users'}
                                </li>
                                <li className="flex items-center text-sm">
                                  <CheckCircle className="text-accent w-4 h-4 mr-2" />
                                  {plan.storage || '100GB storage'}
                                </li>
                                <li className="flex items-center text-sm">
                                  <CheckCircle className="text-accent w-4 h-4 mr-2" />
                                  {plan.support || 'Email support'}
                                </li>
                              </>
                            )}
                          </ul>
                          
                          <Button 
                            className={`w-full ${
                              isCurrent 
                                ? 'bg-muted text-muted-foreground cursor-not-allowed' 
                                : isPopular 
                                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                : 'bg-secondary text-secondary-foreground hover:bg-secondary/90'
                            }`}
                            onClick={() => handleSelectPlan(plan.id)}
                            disabled={isCurrent || createSubscriptionMutation.isPending}
                            data-testid={`button-select-plan-${plan.id}`}
                          >
                            {createSubscriptionMutation.isPending 
                              ? 'Processing...' 
                              : isCurrent 
                              ? 'Current Plan' 
                              : 'Select Plan'
                            }
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Features Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Compare Plans</CardTitle>
              <p className="text-muted-foreground">See what's included with each plan</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 font-medium">Feature</th>
                      <th className="text-center py-3 font-medium">Starter</th>
                      <th className="text-center py-3 font-medium">Professional</th>
                      <th className="text-center py-3 font-medium">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-3 font-medium">Users</td>
                      <td className="text-center py-3">Up to 5</td>
                      <td className="text-center py-3">Up to 25</td>
                      <td className="text-center py-3">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-medium">Storage</td>
                      <td className="text-center py-3">10GB</td>
                      <td className="text-center py-3">100GB</td>
                      <td className="text-center py-3">1TB</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-medium">Support</td>
                      <td className="text-center py-3">Email</td>
                      <td className="text-center py-3">Priority</td>
                      <td className="text-center py-3">24/7 Phone</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-medium">API Access</td>
                      <td className="text-center py-3">Basic</td>
                      <td className="text-center py-3">Full</td>
                      <td className="text-center py-3">Full + Premium</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-medium">Analytics</td>
                      <td className="text-center py-3">-</td>
                      <td className="text-center py-3">Advanced</td>
                      <td className="text-center py-3">Advanced + Custom</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Checkout Modal */}
      {showCheckout && selectedPlanId && (
        <MockCheckoutForm 
          planName={selectedPlan?.name || "Plan"}
          planPrice={selectedPlan?.price || "0"}
          onSuccess={() => {
            createSubscriptionMutation.mutate(selectedPlanId!);
            setShowCheckout(false);
            setSelectedPlanId(null);
            setSelectedPlan(null);
          }}
          onCancel={() => {
            setShowCheckout(false);
            setSelectedPlanId(null);
            setSelectedPlan(null);
          }}
        />
      )}
    </div>
  );
}
