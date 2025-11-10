import { cn } from "../lib/utils";
import type { ReactNode } from "react";
import { ParticleCard } from "./ParticleCard";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  enableTilt?: boolean;
  enableMagnetism?: boolean;
  clickEffect?: boolean;
  glowColor?: string;
  particleCount?: number;
}

export const GlassCard = ({
  children,
  className,
  hover = false,
  enableTilt = true,
  enableMagnetism = true,
  clickEffect = true,
  glowColor = "147, 51, 234", // Using the primary color from the existing design
  particleCount = 8,
}: GlassCardProps) => {
  return (
    <ParticleCard
      className={cn(
        "relative rounded-2xl p-6",
        "bg-card/40 backdrop-blur-glass",
        "border border-glass-border/50",
        "shadow-glass",
        hover && "transition-all duration-300 hover:shadow-glow hover:scale-[1.02]",
        className
      )}
      enableTilt={enableTilt}
      enableMagnetism={enableMagnetism}
      clickEffect={clickEffect}
      glowColor={glowColor}
      particleCount={particleCount}
    >
      {children}
    </ParticleCard>
  );
};