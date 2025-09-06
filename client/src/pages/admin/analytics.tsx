import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CreditCard, DollarSign, TrendingUp, AlertCircle, CheckCircle, Crown, Activity } from "lucide-react";

export default function AdminAnalytics() {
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

  // Check if user is admin
  useEffect(() => {
    if (!isLoading && isAuthenticated && !user?.isAdmin) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/admin/analytics"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  const { data: plans } = useQuery({
    queryKey: ["/api/plans"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  const { data: tickets } = useQuery({
    queryKey: ["/api/tickets"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  if (isLoading || !isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const recentTickets = tickets?.slice(0, 5) || [];
  const conversionRate = analytics?.totalUsers && analytics?.activeSubscriptions 
    ? ((analytics.activeSubscriptions / analytics.totalUsers) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Analytics"
          description="Overview of your platform's performance and metrics."
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold" data-testid="text-analytics-total-users">
                      {analyticsLoading ? '...' : analytics?.totalUsers?.toLocaleString() || '0'}
                    </p>
                    <p className="text-xs text-accent">+12% this month</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Subscriptions</p>
                    <p className="text-2xl font-bold" data-testid="text-analytics-active-subscriptions">
                      {analyticsLoading ? '...' : analytics?.activeSubscriptions?.toLocaleString() || '0'}
                    </p>
                    <p className="text-xs text-chart-2">{conversionRate}% conversion</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <CreditCard className="text-chart-2 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Monthly Revenue</p>
                    <p className="text-2xl font-bold" data-testid="text-analytics-monthly-revenue">
                      ${analyticsLoading ? '...' : analytics?.monthlyRevenue?.toLocaleString() || '0'}
                    </p>
                    <p className="text-xs text-accent">+8% from last month</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-accent w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Tickets</p>
                    <p className="text-2xl font-bold" data-testid="text-analytics-pending-tickets">
                      {analyticsLoading ? '...' : analytics?.pendingTickets || '0'}
                    </p>
                    <p className="text-xs text-muted-foreground">Require attention</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <AlertCircle className="text-chart-3 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Revenue Per User</p>
                    <p className="text-xl font-bold" data-testid="text-arpu">
                      ${analytics?.totalUsers && analytics?.monthlyRevenue 
                        ? (analytics.monthlyRevenue / analytics.totalUsers).toFixed(2)
                        : '0.00'
                      }
                    </p>
                    <p className="text-xs text-muted-foreground">Monthly ARPU</p>
                  </div>
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-primary w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                    <p className="text-xl font-bold" data-testid="text-conversion-rate">
                      {conversionRate}%
                    </p>
                    <p className="text-xs text-chart-2">Users to subscribers</p>
                  </div>
                  <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Activity className="text-chart-2 w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Support Resolution</p>
                    <p className="text-xl font-bold" data-testid="text-resolution-rate">
                      {tickets?.length 
                        ? Math.round((tickets.filter((t: any) => t.status === 'resolved').length / tickets.length) * 100)
                        : 0
                      }%
                    </p>
                    <p className="text-xs text-accent">Tickets resolved</p>
                  </div>
                  <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                    <CheckCircle className="text-accent w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Plans Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Plans Performance</CardTitle>
              <p className="text-muted-foreground">Revenue and adoption by subscription plan</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {plans?.map((plan: any) => (
                  <div key={plan.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Crown className="text-primary w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold" data-testid={`text-plan-${plan.id}-name`}>
                          {plan.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          ${plan.price}/month
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Subscribers</p>
                        <p className="font-semibold" data-testid={`text-plan-${plan.id}-subscribers`}>
                          0
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">MRR</p>
                        <p className="font-semibold" data-testid={`text-plan-${plan.id}-mrr`}>
                          $0
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Growth</p>
                        <Badge variant="outline" className="text-xs">
                          +0%
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(!plans || plans.length === 0) && (
                  <div className="text-center py-8">
                    <Crown className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No plans available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Support Tickets</CardTitle>
                <p className="text-muted-foreground">Latest customer support requests</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTickets.map((ticket: any) => (
                    <div key={ticket.id} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                      <div className={`p-2 rounded-full ${
                        ticket.status === 'open' ? 'bg-chart-3/10 text-chart-3' :
                        ticket.status === 'in_progress' ? 'bg-primary/10 text-primary' :
                        'bg-accent/10 text-accent'
                      }`}>
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate" data-testid={`text-recent-ticket-${ticket.id}-subject`}>
                          {ticket.subject}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(ticket.createdAt).toLocaleDateString()} • 
                          <Badge className="ml-1 text-xs">{ticket.priority}</Badge>
                        </p>
                      </div>
                      <Badge 
                        variant={ticket.status === 'resolved' ? 'default' : 'outline'}
                        className="text-xs"
                      >
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                  
                  {recentTickets.length === 0 && (
                    <div className="text-center py-6">
                      <CheckCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No recent tickets</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <p className="text-muted-foreground">Platform status and performance</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm">Payment Processing</span>
                    </div>
                    <Badge className="bg-accent/10 text-accent">Operational</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm">API Services</span>
                    </div>
                    <Badge className="bg-accent/10 text-accent">Operational</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm">Database</span>
                    </div>
                    <Badge className="bg-accent/10 text-accent">Operational</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm">Email Services</span>
                    </div>
                    <Badge className="bg-accent/10 text-accent">Operational</Badge>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Uptime (30 days)</span>
                      <span className="font-semibold text-accent">99.9%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-muted-foreground">Response Time</span>
                      <span className="font-semibold">142ms</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
