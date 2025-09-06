import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import InvoiceList from "@/components/billing/invoice-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, CreditCard, Calendar, DollarSign } from "lucide-react";

export default function Billing() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["/api/invoices"],
    enabled: isAuthenticated,
  });

  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["/api/subscription"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const totalSpent = invoices?.reduce((sum: number, invoice: any) => 
    invoice.status === 'paid' ? sum + parseFloat(invoice.amount) : sum, 0
  ) || 0;

  const paidInvoices = invoices?.filter((invoice: any) => invoice.status === 'paid')?.length || 0;
  const pendingInvoices = invoices?.filter((invoice: any) => invoice.status !== 'paid')?.length || 0;

  const nextBillingDate = subscription?.currentPeriodEnd 
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
    : 'N/A';

  const headerActions = (
    <Button 
      onClick={() => {
        // Download all invoices logic would go here
        toast({
          title: "Download Started",
          description: "Your invoices are being prepared for download.",
        });
      }}
      data-testid="button-download-all-invoices"
    >
      <Download className="w-4 h-4 mr-2" />
      Download All
    </Button>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Billing History"
          description="View and manage your invoices and payment history."
          actions={headerActions}
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Billing Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                    <p className="text-2xl font-bold" data-testid="text-total-spent">
                      ${totalSpent.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">All time</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Paid Invoices</p>
                    <p className="text-2xl font-bold" data-testid="text-paid-invoices">
                      {paidInvoices}
                    </p>
                    <p className="text-xs text-accent">Successfully processed</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <CreditCard className="text-accent w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold" data-testid="text-pending-invoices">
                      {pendingInvoices}
                    </p>
                    <p className="text-xs text-muted-foreground">Requires attention</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <CreditCard className="text-chart-3 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Next Billing</p>
                    <p className="text-lg font-bold" data-testid="text-next-billing">
                      {nextBillingDate}
                    </p>
                    <p className="text-xs text-muted-foreground">Upcoming charge</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Calendar className="text-chart-2 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Current Subscription Info */}
          {subscription && (
            <Card>
              <CardHeader>
                <CardTitle>Current Subscription</CardTitle>
                <p className="text-muted-foreground">Your active billing plan and cycle</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold" data-testid="text-subscription-plan">
                      {subscription.plan?.name || 'Unknown Plan'}
                    </h3>
                    <p className="text-muted-foreground">
                      Status: <Badge 
                        variant={subscription.status === 'active' ? 'default' : 'destructive'}
                        data-testid="badge-subscription-status"
                      >
                        {subscription.status}
                      </Badge>
                    </p>
                    {subscription.currentPeriodStart && subscription.currentPeriodEnd && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Current period: {new Date(subscription.currentPeriodStart).toLocaleDateString()} - {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${subscription.plan?.price || '0'}</p>
                    <p className="text-muted-foreground text-sm">/month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Invoices List */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice History</CardTitle>
              <p className="text-muted-foreground">All your billing history and invoices</p>
            </CardHeader>
            <CardContent className="p-0">
              <InvoiceList 
                invoices={invoices} 
                isLoading={invoicesLoading} 
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
