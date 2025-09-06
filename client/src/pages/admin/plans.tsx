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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Settings } from "lucide-react";

const planFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  price: z.string().min(1, "Price is required"),
  stripePriceId: z.string().optional(),
  maxUsers: z.string().optional(),
  storage: z.string().optional(),
  support: z.string().optional(),
});

type PlanFormData = z.infer<typeof planFormSchema>;

export default function AdminPlans() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);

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

  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/plans"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  const form = useForm<PlanFormData>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      stripePriceId: "",
      maxUsers: "",
      storage: "",
      support: "",
    },
  });

  const createPlanMutation = useMutation({
    mutationFn: async (data: PlanFormData) => {
      const planData = {
        ...data,
        price: parseFloat(data.price),
        maxUsers: data.maxUsers ? parseInt(data.maxUsers) : undefined,
        features: [
          data.maxUsers ? `Up to ${data.maxUsers} users` : 'Unlimited users',
          data.storage || '100GB storage',
          data.support || 'Email support'
        ].filter(Boolean),
      };
      const response = await apiRequest("POST", "/api/plans", planData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
      toast({
        title: "Plan Created",
        description: "The new plan has been created successfully.",
      });
      form.reset();
      setIsCreateModalOpen(false);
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

  const onSubmit = (data: PlanFormData) => {
    createPlanMutation.mutate(data);
  };

  if (isLoading || !isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const headerActions = (
    <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-plan">
          <Plus className="w-4 h-4 mr-2" />
          Create Plan
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Plan</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Plan Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Professional" data-testid="input-plan-name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="For growing businesses" data-testid="textarea-plan-description" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (USD)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="89.99" data-testid="input-plan-price" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="stripePriceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stripe Price ID</FormLabel>
                  <FormControl>
                    <Input placeholder="price_1234567890" data-testid="input-stripe-price-id" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="maxUsers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Users</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="25" data-testid="input-max-users" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="storage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Storage</FormLabel>
                    <FormControl>
                      <Input placeholder="100GB" data-testid="input-storage" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="support"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Support Level</FormLabel>
                  <FormControl>
                    <Input placeholder="Priority support" data-testid="input-support" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsCreateModalOpen(false)}
                data-testid="button-cancel-create-plan"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1"
                disabled={createPlanMutation.isPending}
                data-testid="button-save-plan"
              >
                {createPlanMutation.isPending ? 'Creating...' : 'Create Plan'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Manage Plans"
          description="Create and manage subscription plans for your service."
          actions={headerActions}
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Plans Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Plans</p>
                    <p className="text-2xl font-bold" data-testid="text-total-plans">
                      {plans?.length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Active plans</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Settings className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Price</p>
                    <p className="text-2xl font-bold" data-testid="text-average-price">
                      ${plans?.length ? (plans.reduce((sum: number, plan: any) => sum + parseFloat(plan.price), 0) / plans.length).toFixed(2) : '0.00'}
                    </p>
                    <p className="text-xs text-muted-foreground">Per month</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Settings className="text-chart-2 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Price Range</p>
                    <p className="text-2xl font-bold" data-testid="text-price-range">
                      {plans?.length ? 
                        `$${Math.min(...plans.map((p: any) => parseFloat(p.price)))}-${Math.max(...plans.map((p: any) => parseFloat(p.price)))}` 
                        : '$0-0'
                      }
                    </p>
                    <p className="text-xs text-muted-foreground">Min - Max</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Settings className="text-accent w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Plans List */}
          <Card>
            <CardHeader>
              <CardTitle>All Plans</CardTitle>
              <p className="text-muted-foreground">Manage your subscription plans and pricing</p>
            </CardHeader>
            <CardContent>
              {plansLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : plans?.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No plans created yet.</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setIsCreateModalOpen(true)}
                    data-testid="button-create-first-plan"
                  >
                    Create Your First Plan
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {plans?.map((plan: any) => (
                    <Card key={plan.id} className="relative">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg" data-testid={`text-plan-${plan.id}-name`}>
                            {plan.name}
                          </CardTitle>
                          <Badge 
                            variant={plan.isActive ? 'default' : 'secondary'}
                            data-testid={`badge-plan-${plan.id}-status`}
                          >
                            {plan.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <div className="text-center mt-4">
                          <span className="text-3xl font-bold" data-testid={`text-plan-${plan.id}-price`}>
                            ${plan.price}
                          </span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        {plan.description && (
                          <p className="text-sm text-muted-foreground text-center">
                            {plan.description}
                          </p>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 mb-4">
                          {plan.features?.map((feature: string, index: number) => (
                            <div key={index} className="flex items-center text-sm">
                              <span className="text-accent mr-2">✓</span>
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                        
                        {plan.stripePriceId && (
                          <p className="text-xs text-muted-foreground mb-4">
                            Stripe ID: {plan.stripePriceId}
                          </p>
                        )}
                        
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => setEditingPlan(plan)}
                            data-testid={`button-edit-plan-${plan.id}`}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                            data-testid={`button-delete-plan-${plan.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
