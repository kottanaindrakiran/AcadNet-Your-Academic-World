import { cn } from "@/lib/utils";

interface StepProgressBarProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

const StepProgressBar = ({ currentStep, totalSteps }: StepProgressBarProps) => {
  const progress = ((currentStep) / totalSteps) * 100;

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground">Step {currentStep + 1} of {totalSteps}</span>
        <span className="text-xs font-medium text-accent">{Math.round(progress)}%</span>
      </div>
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};

export default StepProgressBar;
