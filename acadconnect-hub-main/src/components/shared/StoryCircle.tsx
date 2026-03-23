import { Plus } from "lucide-react";

interface StoryCircleProps {
  name: string;
  gradient: string;
  isAdd?: boolean;
  initials?: string;
}

const StoryCircle = ({ name, gradient, isAdd, initials }: StoryCircleProps) => (
  <div className="flex flex-col items-center gap-1 min-w-[70px]">
    <div className="relative w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-accent to-primary animate-pulse-ring">
      <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
        {isAdd ? (
          <Plus className="w-6 h-6 text-accent" />
        ) : (
          <div className="w-full h-full rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: gradient }}>
            {initials}
          </div>
        )}
      </div>
    </div>
    <span className="text-[11px] text-muted-foreground truncate max-w-[70px] text-center">{name}</span>
  </div>
);

export default StoryCircle;
