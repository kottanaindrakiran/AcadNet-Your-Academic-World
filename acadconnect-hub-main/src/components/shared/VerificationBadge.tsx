import { cn } from "@/lib/utils";

const VerificationBadge = ({ className }: { className?: string }) => (
  <svg className={cn("inline-block w-4 h-4", className)} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="hsl(207, 62%, 47%)" />
    <path d="M8 12l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default VerificationBadge;
