import { Button } from "@/components/ui/button";
import { Bell, Plus } from "lucide-react";

interface HeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export default function Header({ title, description, actions }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground" data-testid="header-title">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-1" data-testid="header-description">
              {description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            className="relative text-muted-foreground hover:text-foreground p-2"
            data-testid="button-notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
          </Button>
          <div className="h-8 w-px bg-border"></div>
          {actions || (
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-default-action"
            >
              <Plus className="w-4 h-4 mr-2" />
              Quick Action
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
