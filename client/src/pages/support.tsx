import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import TicketList from "@/components/support/ticket-list";
import TicketForm from "@/components/support/ticket-form";
import CreateTicketModal from "@/components/modals/create-ticket-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, MessageSquare, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default function Support() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);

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

  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["/api/tickets"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const openTickets = tickets?.filter((ticket: any) => ticket.status === 'open')?.length || 0;
  const inProgressTickets = tickets?.filter((ticket: any) => ticket.status === 'in_progress')?.length || 0;
  const resolvedTickets = tickets?.filter((ticket: any) => ticket.status === 'resolved')?.length || 0;
  const totalTickets = tickets?.length || 0;

  const headerActions = (
    <Button 
      onClick={() => setShowCreateModal(true)}
      data-testid="button-create-support-ticket"
    >
      <Plus className="w-4 h-4 mr-2" />
      Create Ticket
    </Button>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Support"
          description="Get help with your account, billing, or technical issues."
          actions={headerActions}
        />
        
        <div className="p-6 space-y-6 fade-in">
          {/* Support Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Open Tickets</p>
                    <p className="text-2xl font-bold" data-testid="text-open-tickets">
                      {openTickets}
                    </p>
                    <p className="text-xs text-chart-3">Awaiting response</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <AlertCircle className="text-chart-3 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                    <p className="text-2xl font-bold" data-testid="text-in-progress-tickets">
                      {inProgressTickets}
                    </p>
                    <p className="text-xs text-primary">Being worked on</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Clock className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Resolved</p>
                    <p className="text-2xl font-bold" data-testid="text-resolved-tickets">
                      {resolvedTickets}
                    </p>
                    <p className="text-xs text-accent">Successfully closed</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <CheckCircle className="text-accent w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Tickets</p>
                    <p className="text-2xl font-bold" data-testid="text-total-tickets">
                      {totalTickets}
                    </p>
                    <p className="text-xs text-muted-foreground">All time</p>
                  </div>
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <MessageSquare className="text-chart-2 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Help Section */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Help</CardTitle>
              <p className="text-muted-foreground">Common questions and resources</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-start"
                  data-testid="button-billing-help"
                >
                  <h4 className="font-semibold">Billing Questions</h4>
                  <p className="text-sm text-muted-foreground mt-1">Payment methods, invoices, and subscription changes</p>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-start"
                  data-testid="button-account-help"
                >
                  <h4 className="font-semibold">Account Issues</h4>
                  <p className="text-sm text-muted-foreground mt-1">Login problems, profile updates, and security</p>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-start"
                  data-testid="button-technical-help"
                >
                  <h4 className="font-semibold">Technical Support</h4>
                  <p className="text-sm text-muted-foreground mt-1">Feature questions, bugs, and integration help</p>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Support Tickets */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Your Support Tickets</CardTitle>
                  <p className="text-muted-foreground">Track the status of your support requests</p>
                </CardHeader>
                <CardContent className="p-0">
                  <TicketList 
                    tickets={tickets} 
                    isLoading={ticketsLoading} 
                  />
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Create New Ticket</CardTitle>
                  <p className="text-muted-foreground">Submit a new support request</p>
                </CardHeader>
                <CardContent>
                  <TicketForm onSuccess={() => {
                    toast({
                      title: "Ticket Created",
                      description: "Your support ticket has been submitted.",
                    });
                  }} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Create Ticket Modal */}
      <CreateTicketModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
