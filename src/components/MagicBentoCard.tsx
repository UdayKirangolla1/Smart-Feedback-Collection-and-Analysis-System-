import { ReactNode } from "react";
import { ParticleCard } from "./MagicBento";

interface MagicBentoCardProps {
  children: ReactNode;
  className?: string;
  enableTilt?: boolean;
  enableMagnetism?: boolean;
  clickEffect?: boolean;
  glowColor?: string;
}

export const MagicBentoCard = ({
  children,
  className = "",
  enableTilt = true,
  enableMagnetism = true,
  clickEffect = true,
  glowColor = "147, 51, 234", // Using the primary color from the existing design
}: MagicBentoCardProps) => {
  return (
    <ParticleCard
      className={className}
      enableTilt={enableTilt}
      enableMagnetism={enableMagnetism}
      clickEffect={clickEffect}
      glowColor={glowColor}
      particleCount={8}
    >
      {children}
    </ParticleCard>
  );
};