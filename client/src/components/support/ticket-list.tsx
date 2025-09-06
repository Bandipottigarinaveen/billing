import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Clock, CheckCircle, MessageSquare, Calendar, User } from "lucide-react";

interface TicketListProps {
  tickets?: any[];
  isLoading?: boolean;
  onTicketClick?: (ticket: any) => void;
}

export default function TicketList({ tickets, isLoading, onTicketClick }: TicketListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-chart-3/10 text-chart-3';
      case 'in_progress':
        return 'bg-primary/10 text-primary';
      case 'resolved':
        return 'bg-accent/10 text-accent';
      case 'closed':
        return 'bg-muted/10 text-muted-foreground';
      default:
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-destructive/10 text-destructive';
      case 'high':
        return 'bg-chart-3/10 text-chart-3';
      case 'medium':
        return 'bg-primary/10 text-primary';
      case 'low':
        return 'bg-muted/10 text-muted-foreground';
      default:
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-8">
        <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No support tickets found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <div 
          key={ticket.id}
          className={`flex items-center justify-between p-4 border border-border rounded-lg transition-colors ${
            onTicketClick ? 'hover:bg-muted/20 cursor-pointer' : ''
          }`}
          onClick={() => onTicketClick?.(ticket)}
          data-testid={`ticket-item-${ticket.id}`}
        >
          <div className="flex items-center gap-4 flex-1">
            <div className={`p-2 rounded-lg ${getStatusColor(ticket.status)}`}>
              {getStatusIcon(ticket.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold truncate" data-testid={`ticket-${ticket.id}-subject`}>
                  {ticket.subject}
                </h4>
                <Badge className={`text-xs ${getPriorityColor(ticket.priority)}`}>
                  {ticket.priority}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate mb-1">
                {ticket.description}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  #{ticket.id.slice(0, 8)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </span>
                {ticket.updatedAt !== ticket.createdAt && (
                  <span className="text-muted-foreground">
                    Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge 
              className={getStatusColor(ticket.status)}
              data-testid={`badge-ticket-${ticket.id}-status`}
            >
              {ticket.status.replace('_', ' ')}
            </Badge>
            {onTicketClick && (
              <Button variant="outline" size="sm">
                View
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
