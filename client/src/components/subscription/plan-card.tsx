import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Crown, Zap, Shield } from "lucide-react";

interface PlanCardProps {
  plan: {
    id: string;
    name: string;
    description?: string;
    price: string;
    features?: string[];
    maxUsers?: number;
    storage?: string;
    support?: string;
  };
  isCurrentPlan?: boolean;
  isPopular?: boolean;
  onSelect?: (planId: string) => void;
  isLoading?: boolean;
}

export default function PlanCard({ 
  plan, 
  isCurrentPlan, 
  isPopular, 
  onSelect, 
  isLoading 
}: PlanCardProps) {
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

  const getFeatures = () => {
    if (plan.features && plan.features.length > 0) {
      return plan.features;
    }
    
    return [
      plan.maxUsers ? `Up to ${plan.maxUsers} users` : 'Unlimited users',
      plan.storage || '100GB storage',
      plan.support || 'Email support'
    ];
  };

  return (
    <Card 
      className={`relative ${
        isCurrentPlan ? 'border-2 border-primary' : ''
      } ${
        isPopular && !isCurrentPlan ? 'border-2 border-accent' : ''
      }`}
    >
      {isCurrentPlan && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground">
            Current Plan
          </Badge>
        </div>
      )}
      {isPopular && !isCurrentPlan && (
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
          {getFeatures().map((feature, index) => (
            <li key={index} className="flex items-center text-sm">
              <CheckCircle className="text-accent w-4 h-4 mr-2 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        
        <Button 
          className={`w-full ${
            isCurrentPlan 
              ? 'bg-muted text-muted-foreground cursor-not-allowed' 
              : isPopular 
              ? 'bg-primary text-primary-foreground hover:bg-primary/90'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/90'
          }`}
          onClick={() => onSelect?.(plan.id)}
          disabled={isCurrentPlan || isLoading}
          data-testid={`button-select-plan-${plan.id}`}
        >
          {isLoading 
            ? 'Processing...' 
            : isCurrentPlan 
            ? 'Current Plan' 
            : 'Select Plan'
          }
        </Button>
      </CardContent>
    </Card>
  );
}
