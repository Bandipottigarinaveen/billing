import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, UserPlus, Search, Crown, CreditCard } from "lucide-react";

export default function AdminUsers() {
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

  if (isLoading || !isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const headerActions = (
    <div className="flex items-center gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input 
          placeholder="Search users..." 
          className="pl-10 w-64"
          data-testid="input-search-users"
        />
      </div>
      <Button data-testid="button-invite-user">
        <UserPlus className="w-4 h-4 mr-2" />
        Invite User
      </Button>
    </div>
  );

  // Mock user data for demonstration - in real app this would come from API
  const mockUsers = [
    {
      id: "1",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      profileImageUrl: null,
      isAdmin: false,
      subscription: { plan: { name: "Professional", price: "89.99" }, status: "active" },
      createdAt: "2024-01-15T00:00:00Z",
      lastLogin: "2024-01-20T00:00:00Z"
    },
    {
      id: "2",
      firstName: "Jane",
      lastName: "Smith",
      email: "jane@example.com",
      profileImageUrl: null,
      isAdmin: true,
      subscription: { plan: { name: "Enterprise", price: "199.00" }, status: "active" },
      createdAt: "2024-01-10T00:00:00Z",
      lastLogin: "2024-01-21T00:00:00Z"
    }
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="User Management"
          description="Manage user accounts, subscriptions, and permissions."
          actions={headerActions}
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* User Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold" data-testid="text-total-users">
                      {analytics?.totalUsers || 0}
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
                    <p className="text-2xl font-bold" data-testid="text-active-subscriptions">
                      {analytics?.activeSubscriptions || 0}
                    </p>
                    <p className="text-xs text-chart-2">Currently paying</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Admin Users</p>
                    <p className="text-2xl font-bold" data-testid="text-admin-users">2</p>
                    <p className="text-xs text-muted-foreground">With admin access</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <Crown className="text-chart-3 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">New This Week</p>
                    <p className="text-2xl font-bold" data-testid="text-new-users">8</p>
                    <p className="text-xs text-accent">Recently joined</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <UserPlus className="text-accent w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Users List */}
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <p className="text-muted-foreground">Manage user accounts and subscriptions</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockUsers.map((userData) => (
                  <div 
                    key={userData.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={userData.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {userData.firstName?.[0]}{userData.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold" data-testid={`text-user-${userData.id}-name`}>
                            {userData.firstName} {userData.lastName}
                          </h4>
                          {userData.isAdmin && (
                            <Badge variant="secondary" data-testid={`badge-user-${userData.id}-admin`}>
                              <Crown className="w-3 h-3 mr-1" />
                              Admin
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`text-user-${userData.id}-email`}>
                          {userData.email}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Joined {new Date(userData.createdAt).toLocaleDateString()} • 
                          Last login {new Date(userData.lastLogin).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {userData.subscription ? (
                          <>
                            <p className="font-medium" data-testid={`text-user-${userData.id}-plan`}>
                              {userData.subscription.plan.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              ${userData.subscription.plan.price}/month
                            </p>
                            <Badge 
                              variant={userData.subscription.status === 'active' ? 'default' : 'destructive'}
                              className="text-xs"
                              data-testid={`badge-user-${userData.id}-subscription`}
                            >
                              {userData.subscription.status}
                            </Badge>
                          </>
                        ) : (
                          <>
                            <p className="text-sm text-muted-foreground">No subscription</p>
                            <Badge variant="outline" className="text-xs">
                              Free
                            </Badge>
                          </>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          data-testid={`button-edit-user-${userData.id}`}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                          data-testid={`button-suspend-user-${userData.id}`}
                        >
                          Suspend
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Empty state if no users */}
                {mockUsers.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No users found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
