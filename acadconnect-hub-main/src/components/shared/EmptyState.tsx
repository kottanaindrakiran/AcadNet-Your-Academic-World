import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState = ({ icon, title, description, actionLabel, onAction }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
      {icon || <Inbox className="w-8 h-8 text-muted-foreground" />}
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground mb-4 max-w-xs">{description}</p>
    {actionLabel && onAction && (
      <Button onClick={onAction} className="rounded-lg">{actionLabel}</Button>
    )}
  </div>
);

export default EmptyState;
