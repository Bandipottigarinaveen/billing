import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, CheckCircle } from "lucide-react";

interface UpgradePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan?: {
    name: string;
    price: string;
  };
  newPlan?: {
    name: string;
    price: string;
  };
  onConfirm?: () => void;
}

export default function UpgradePlanModal({ 
  isOpen, 
  onClose, 
  currentPlan, 
  newPlan,
  onConfirm 
}: UpgradePlanModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would process the plan upgrade
      await new Promise(resolve => setTimeout(resolve, 2000));
      onConfirm?.();
      onClose();
    } catch (error) {
      console.error('Plan upgrade failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentPlan || !newPlan) {
    return null;
  }

  const currentPrice = parseFloat(currentPlan.price);
  const newPrice = parseFloat(newPlan.price);
  const difference = newPrice - currentPrice;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowUp className="w-5 h-5" />
            Confirm Plan Upgrade
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ArrowUp className="text-accent w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold mb-2" data-testid="text-upgrade-title">
              Upgrade to {newPlan.name}
            </h3>
            <p className="text-muted-foreground">
              You'll be charged ${newPrice}/month starting next billing cycle
            </p>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Current Plan ({currentPlan.name})</span>
              <span className="text-sm">${currentPlan.price}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">New Plan ({newPlan.name})</span>
              <span className="text-sm">${newPlan.price}</span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between items-center font-medium">
                <span>Monthly Difference</span>
                <span className="text-accent" data-testid="text-price-difference">
                  +${difference.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Plan Benefits */}
          <div className="space-y-3">
            <h4 className="font-medium">What you'll get:</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-accent" />
                <span>Immediate access to {newPlan.name} features</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-accent" />
                <span>Prorated billing for current period</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-accent" />
                <span>Cancel anytime without penalty</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1"
              onClick={onClose}
              disabled={isLoading}
              data-testid="button-cancel-upgrade"
            >
              Cancel
            </Button>
            <Button 
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={handleConfirm}
              disabled={isLoading}
              data-testid="button-confirm-upgrade"
            >
              {isLoading ? 'Processing...' : 'Confirm Upgrade'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
