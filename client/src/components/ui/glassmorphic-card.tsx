import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassmorphicCardProps {
  children: ReactNode;
  variant?: "default" | "orange";
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function GlassmorphicCard({ 
  children, 
  variant = "default", 
  className, 
  hover = false,
  onClick 
}: GlassmorphicCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl p-4",
        variant === "default" && "glassmorphic",
        variant === "orange" && "glassmorphic-orange",
        hover && "card-3d",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
