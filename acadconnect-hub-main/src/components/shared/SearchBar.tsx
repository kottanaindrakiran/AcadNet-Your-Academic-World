import { Search, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  showFilter?: boolean;
  className?: string;
}

const SearchBar = ({ value, onChange, placeholder = "Search...", showFilter, className }: SearchBarProps) => (
  <div className={cn("relative flex items-center gap-2", className)}>
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        className="w-full h-10 pl-9 pr-8 bg-secondary rounded-lg text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-accent transition-all"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      )}
    </div>
    {showFilter && (
      <button className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
        <SlidersHorizontal className="w-4 h-4" />
      </button>
    )}
  </div>
);

export default SearchBar;
