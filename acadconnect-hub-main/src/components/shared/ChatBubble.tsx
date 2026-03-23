import { cn } from "@/lib/utils";

interface ChatBubbleProps {
  content: string;
  time: string;
  isSent: boolean;
}

const ChatBubble = ({ content, time, isSent }: ChatBubbleProps) => (
  <div className={cn("flex mb-2", isSent ? "justify-end" : "justify-start")}>
    <div className={cn("max-w-[75%] px-3 py-2 rounded-2xl text-sm", isSent ? "bg-accent text-accent-foreground rounded-br-md" : "bg-secondary text-secondary-foreground rounded-bl-md")}>
      <p>{content}</p>
      <p className={cn("text-[10px] mt-1", isSent ? "text-white/70" : "text-muted-foreground")}>{time}</p>
    </div>
  </div>
);

export default ChatBubble;
