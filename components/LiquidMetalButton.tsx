"use client";

import React, { memo, forwardRef, useEffect, useState } from "react";
import { LiquidMetal as LiquidMetalShader } from "@paper-design/shaders-react";
import { cn } from "@/lib/utils";

// ============================================================================
// LiquidMetal - Base shader wrapper component with SSR protection
// ============================================================================

export interface LiquidMetalProps {
  /** Base background color of the liquid metal */
  colorBack?: string;
  /** Tint/highlight color for the chrome effect */
  colorTint?: string;
  /** Animation speed (0.1 - 2.0 recommended) */
  speed?: number;
  /** Pattern complexity/repetition (1 - 10) */
  repetition?: number;
  /** Wave distortion amount (0 - 1) */
  distortion?: number;
  /** Texture scale */
  scale?: number;
  /** Additional CSS classes */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

export const LiquidMetal = memo(function LiquidMetal({
  colorBack = "#C9A84C",
  colorTint = "#FFFFFF",
  speed = 0.5,
  repetition = 4,
  distortion = 0.2,
  scale = 1,
  className,
  style,
}: LiquidMetalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={cn("absolute inset-0 z-0 overflow-hidden", className)}
      style={style}
    >
      {mounted ? (
        <LiquidMetalShader
          colorBack={colorBack}
          colorTint={colorTint}
          speed={speed}
          repetition={repetition}
          distortion={distortion}
          softness={0}
          shiftRed={0.3}
          shiftBlue={-0.3}
          angle={45}
          shape="none"
          scale={scale}
          fit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(135deg, ${colorBack} 0%, ${colorTint} 100%)`,
          }}
        />
      )}
    </div>
  );
});

LiquidMetal.displayName = "LiquidMetal";

// ============================================================================
// LiquidMetalButton - Premium button with liquid metal border effect & readable text
// ============================================================================

export interface LiquidMetalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button content */
  children: React.ReactNode;
  /** Optional icon displayed on the left */
  icon?: React.ReactNode;
  /** Border width in pixels */
  borderWidth?: number;
  /** Configuration for the LiquidMetal shader */
  metalConfig?: Omit<LiquidMetalProps, "className" | "style">;
  /** Size variant */
  size?: "xs" | "sm" | "md" | "lg";
}

export const LiquidMetalButton = forwardRef<
  HTMLButtonElement,
  LiquidMetalButtonProps
>(
  (
    {
      children,
      icon,
      borderWidth = 2,
      metalConfig,
      size = "sm",
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      xs: "py-1 px-3 gap-1.5 text-xs font-bold tracking-wider",
      sm: "py-1.5 pl-3 pr-4 gap-2 text-xs md:text-sm font-bold tracking-wider",
      md: "py-2.5 pl-3.5 pr-6 gap-3 text-sm md:text-base font-bold tracking-wider",
      lg: "py-3.5 pl-4 pr-8 gap-4 text-base md:text-lg font-bold tracking-wider",
    };

    const iconSizes = {
      xs: "w-4 h-4 text-[10px]",
      sm: "w-5 h-5 text-xs",
      md: "w-7 h-7 text-sm",
      lg: "w-9 h-9 text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "relative group cursor-pointer border-none bg-transparent p-0 outline-none transition-all duration-300 active:scale-[0.97] hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none shrink-0",
          className
        )}
        {...props}
      >
        <div
          className="relative rounded-full overflow-hidden shadow-[0_4px_20px_rgba(201,168,76,0.35),0_0_12px_rgba(255,255,255,0.2)] transition-shadow duration-300 group-hover:shadow-[0_6px_28px_rgba(201,168,76,0.55),0_0_18px_rgba(255,255,255,0.35)]"
          style={{ padding: borderWidth }}
        >
          {/* Liquid Metal Border Layer */}
          <LiquidMetal
            colorBack={metalConfig?.colorBack ?? "#C9A84C"}
            colorTint={metalConfig?.colorTint ?? "#FFFFFF"}
            speed={metalConfig?.speed ?? 0.4}
            repetition={metalConfig?.repetition ?? 4}
            distortion={metalConfig?.distortion ?? 0.15}
            scale={metalConfig?.scale ?? 1}
            className="absolute inset-0 z-0 rounded-full"
          />

          {/* Inner Button Body — High contrast, readable, non-black inner container */}
          <div
            className={cn(
              "relative z-10 rounded-full flex items-center justify-center uppercase",
              "bg-[#14121A]/95 dark:bg-[#14121A]/95",
              "border border-white/15",
              "transition-colors duration-200",
              "group-hover:bg-[#1E1B26] group-hover:border-amber-400/40",
              sizeStyles[size]
            )}
          >
            {icon && (
              <div
                className={cn(
                  "rounded-full flex items-center justify-center shrink-0",
                  "bg-amber-400/20 text-[#FFD700]",
                  "border border-amber-400/30",
                  "shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]",
                  iconSizes[size]
                )}
              >
                {icon}
              </div>
            )}
            <span className="font-extrabold tracking-wider text-[#F8F5E6] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] group-hover:text-[#FFD700] transition-colors duration-200 whitespace-nowrap">
              {children}
            </span>
          </div>
        </div>
      </button>
    );
  }
);

LiquidMetalButton.displayName = "LiquidMetalButton";

export default LiquidMetalButton;
