import {
  BatteryCharging,
  Cable,
  Camera,
  Drone,
  Gamepad2,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  Mouse,
  Router,
  Smartphone,
  Speaker,
  Tablet,
  Tv,
  Watch,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";
import type { IconKey } from "@/lib/types";

export const iconMap: Record<IconKey, LucideIcon> = {
  phone: Smartphone,
  headphones: Headphones,
  earbuds: Headphones,
  speaker: Speaker,
  watch: Watch,
  laptop: Laptop,
  tablet: Tablet,
  gamepad: Gamepad2,
  camera: Camera,
  drone: Drone,
  keyboard: Keyboard,
  mouse: Mouse,
  charger: BatteryCharging,
  cable: Cable,
  monitor: Monitor,
  router: Router,
  tv: Tv,
};

type Props = {
  icon: IconKey;
  color: string;
  className?: string;
  /** Rotates the composition slightly, used for alternate gallery angles. */
  angle?: number;
  size?: "sm" | "md" | "lg";
};

/**
 * Placeholder product "photo": a studio-style backdrop with the product glyph in the variant color.
 * Swap for <Image src={product.image}> once images live in Supabase Storage.
 */
export function ProductArt({ icon, color, className, angle = 0, size = "md" }: Props) {
  const Icon = iconMap[icon];
  return (
    <div
      className={clsx("relative grid place-items-center overflow-hidden bg-[#f4f4f2]", className)}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 40%, ${color}22 0%, transparent 60%), linear-gradient(180deg, #f7f7f5 0%, #ecece8 100%)`,
      }}
    >
      <div
        className="absolute bottom-[14%] h-[6%] w-[46%] rounded-[50%] bg-black/10 blur-md"
        aria-hidden
      />
      <Icon
        aria-hidden
        strokeWidth={size === "sm" ? 1.4 : 1.1}
        className={clsx(
          "relative drop-shadow-[0_18px_18px_rgba(0,0,0,0.18)] transition-transform duration-500",
          size === "sm" && "h-1/2 w-1/2",
          size === "md" && "h-[52%] w-[52%]",
          size === "lg" && "h-[58%] w-[58%]",
        )}
        style={{ color, transform: `rotate(${angle}deg)` }}
      />
    </div>
  );
}
