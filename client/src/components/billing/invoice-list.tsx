import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { File, Download, Calendar, CreditCard } from "lucide-react";

interface InvoiceListProps {
  invoices?: any[];
  isLoading?: boolean;
  showDownloadAll?: boolean;
}

export default function InvoiceList({ invoices, isLoading, showDownloadAll }: InvoiceListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-accent/10 text-accent';
      case 'pending':
        return 'bg-chart-3/10 text-chart-3';
      case 'failed':
        return 'bg-destructive/10 text-destructive';
      case 'cancelled':
        return 'bg-muted/10 text-muted-foreground';
      default:
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  const handleDownload = (invoice: any) => {
    if (invoice.invoiceUrl) {
      window.open(invoice.invoiceUrl, '_blank');
    } else {
      // Simulate download - in real app this would generate/fetch PDF
      console.log('Download invoice:', invoice.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!invoices || invoices.length === 0) {
    return (
      <div className="text-center py-8">
        <File className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No invoices found</p>
        <p className="text-sm text-muted-foreground mt-1">
          Your invoices will appear here when you have an active subscription
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {invoices.map((invoice) => (
        <div key={invoice.id} className="p-6 flex items-center justify-between hover:bg-muted/20 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <File className="text-accent w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium" data-testid={`text-invoice-${invoice.id}-number`}>
                  {invoice.number}
                </p>
                <Badge 
                  className={`text-xs ${getStatusColor(invoice.status)}`}
                  data-testid={`badge-invoice-${invoice.id}-status`}
                >
                  {invoice.status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(invoice.createdAt).toLocaleDateString()}
                </span>
                {invoice.dueDate && (
                  <span>Due: {new Date(invoice.dueDate).toLocaleDateString()}</span>
                )}
                {invoice.paidAt && (
                  <span>Paid: {new Date(invoice.paidAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold" data-testid={`text-invoice-${invoice.id}-amount`}>
                ${invoice.amount}
              </p>
              <p className="text-sm text-muted-foreground">
                {invoice.currency?.toUpperCase() || 'USD'}
              </p>
            </div>
            
            <div className="flex gap-2">
              {invoice.status === 'pending' && (
                <Button 
                  variant="outline" 
                  size="sm"
                  className="text-primary border-primary hover:bg-primary hover:text-primary-foreground"
                  data-testid={`button-pay-invoice-${invoice.id}`}
                >
                  <CreditCard className="w-4 h-4 mr-1" />
                  Pay
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleDownload(invoice)}
                data-testid={`button-download-invoice-${invoice.id}`}
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
