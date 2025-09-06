import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, DollarSign, Ticket, PieChart, File, Download, Shield, Plus, CreditCard } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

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

  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["/api/subscription"],
    enabled: isAuthenticated,
  });

  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["/api/tickets"],
    enabled: isAuthenticated,
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["/api/invoices"],
    enabled: isAuthenticated,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/admin/analytics"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const currentPlan = subscription ? "Professional" : "No Plan";
  const monthlySpend = subscription ? "$89.99" : "$0.00";
  const openTickets = tickets?.filter((t: any) => t.status === 'open' || t.status === 'in_progress')?.length || 0;
  const recentTickets = tickets?.slice(0, 3) || [];
  const recentInvoices = invoices?.slice(0, 3) || [];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Dashboard"
          description="Welcome back! Here's what's happening with your account."
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Plan</p>
                    <p className="text-2xl font-bold" data-testid="text-current-plan">{currentPlan}</p>
                    <p className="text-xs text-accent">
                      {subscription ? "Active until Dec 2024" : "No active subscription"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Crown className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Monthly Spend</p>
                    <p className="text-2xl font-bold" data-testid="text-monthly-spend">{monthlySpend}</p>
                    <p className="text-xs text-accent">+12% from last month</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-chart-2 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Support Tickets</p>
                    <p className="text-2xl font-bold" data-testid="text-support-tickets">{openTickets}</p>
                    <p className="text-xs text-muted-foreground">
                      {openTickets === 1 ? "1 pending response" : `${openTickets} pending responses`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <Ticket className="text-chart-3 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Usage</p>
                    <p className="text-2xl font-bold" data-testid="text-usage">73%</p>
                    <p className="text-xs text-muted-foreground">of monthly limit</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                    <PieChart className="text-chart-4 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Subscription Management */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle>Available Plans</CardTitle>
                  <p className="text-sm text-muted-foreground">Choose the plan that best fits your needs</p>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-border rounded-lg p-4">
                      <div className="text-center">
                        <h3 className="font-semibold text-lg">Starter</h3>
                        <div className="mt-2">
                          <span className="text-3xl font-bold">$29</span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">Perfect for small teams</p>
                      </div>
                      <ul className="mt-4 space-y-2">
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          Up to 5 users
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          10GB storage
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          Email support
                        </li>
                      </ul>
                      <Button 
                        className="w-full mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                        data-testid="button-select-starter"
                      >
                        Select Plan
                      </Button>
                    </div>
                    
                    <div className="border-2 border-primary rounded-lg p-4 relative">
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                        <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
                          Current
                        </span>
                      </div>
                      <div className="text-center">
                        <h3 className="font-semibold text-lg">Professional</h3>
                        <div className="mt-2">
                          <span className="text-3xl font-bold">$89</span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">For growing businesses</p>
                      </div>
                      <ul className="mt-4 space-y-2">
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          Up to 25 users
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          100GB storage
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          Priority support
                        </li>
                      </ul>
                      <Button className="w-full mt-4" data-testid="button-current-plan">
                        Current Plan
                      </Button>
                    </div>
                    
                    <div className="border border-border rounded-lg p-4">
                      <div className="text-center">
                        <h3 className="font-semibold text-lg">Enterprise</h3>
                        <div className="mt-2">
                          <span className="text-3xl font-bold">$199</span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">For large organizations</p>
                      </div>
                      <ul className="mt-4 space-y-2">
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          Unlimited users
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          1TB storage
                        </li>
                        <li className="flex items-center text-sm">
                          <span className="text-accent mr-2">✓</span>
                          24/7 phone support
                        </li>
                      </ul>
                      <Button 
                        className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90"
                        data-testid="button-upgrade-enterprise"
                      >
                        Upgrade
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Recent Billing History */}
              <Card>
                <CardHeader className="border-b border-border">
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent Invoices</CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => window.location.href = '/billing'}
                      data-testid="link-view-all-invoices"
                    >
                      View all
                    </Button>
                  </div>
                </CardHeader>
                <div className="divide-y divide-border">
                  {invoicesLoading ? (
                    <div className="p-6 text-center">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                    </div>
                  ) : recentInvoices.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground">
                      No invoices found
                    </div>
                  ) : (
                    recentInvoices.map((invoice: any) => (
                      <div key={invoice.id} className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                            <File className="text-accent w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium" data-testid={`text-invoice-${invoice.number}`}>
                              {invoice.number}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(invoice.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${invoice.amount}</p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.status === 'paid' 
                              ? 'bg-accent/10 text-accent' 
                              : 'bg-destructive/10 text-destructive'
                          }`}>
                            {invoice.status}
                          </span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`button-download-invoice-${invoice.id}`}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
            
            {/* Support Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => window.location.href = '/support'}
                    data-testid="button-create-ticket"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Support Ticket
                  </Button>
                  <Button 
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    data-testid="button-update-payment"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Update Payment Method
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-download-invoices"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download All Invoices
                  </Button>
                </CardContent>
              </Card>
              
              {/* Recent Support Tickets */}
              <Card>
                <CardHeader className="border-b border-border">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Recent Tickets</CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => window.location.href = '/support'}
                      data-testid="link-view-all-tickets"
                    >
                      View all
                    </Button>
                  </div>
                </CardHeader>
                <div className="divide-y divide-border">
                  {ticketsLoading ? (
                    <div className="p-4 text-center">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                    </div>
                  ) : recentTickets.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      No tickets found
                    </div>
                  ) : (
                    recentTickets.map((ticket: any) => (
                      <div key={ticket.id} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium" data-testid={`text-ticket-${ticket.id}`}>
                            #{ticket.id.slice(0, 8)}
                          </span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            ticket.status === 'open' 
                              ? 'bg-chart-3/10 text-chart-3'
                              : ticket.status === 'resolved'
                              ? 'bg-accent/10 text-accent'
                              : 'bg-muted/10 text-muted-foreground'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2" data-testid={`text-ticket-subject-${ticket.id}`}>
                          {ticket.subject}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </Card>
              
              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-6 bg-primary rounded flex items-center justify-center">
                      <span className="text-white text-xs font-bold">VISA</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium" data-testid="text-payment-card">•••• •••• •••• 4242</p>
                      <p className="text-xs text-muted-foreground">Expires 12/25</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-update-payment-method"
                  >
                    Update Payment Method
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Admin Panel Preview */}
          {user?.isAdmin && (
            <Card>
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="text-primary w-5 h-5" />
                      Admin Panel
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">Quick overview of system status</p>
                  </div>
                  <Button 
                    onClick={() => window.location.href = '/admin/analytics'}
                    data-testid="button-full-admin-panel"
                  >
                    Full Admin Panel
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {analyticsLoading ? (
                  <div className="text-center">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary" data-testid="text-total-users">
                        {analytics?.totalUsers || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Users</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent" data-testid="text-active-subscriptions">
                        {analytics?.activeSubscriptions || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Active Subscriptions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-chart-3" data-testid="text-pending-tickets">
                        {analytics?.pendingTickets || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Pending Tickets</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-chart-2" data-testid="text-monthly-revenue">
                        ${analytics?.monthlyRevenue?.toFixed(2) || '0.00'}
                      </div>
                      <div className="text-sm text-muted-foreground">Monthly Revenue</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
