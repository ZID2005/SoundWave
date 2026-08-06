"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface AnimatedRaysProps {
  /** Additional CSS classes */
  className?: string;
  /** Optional children to render over the background */
  children?: React.ReactNode;
}

export function AnimatedRays({
  className = "",
  children,
}: AnimatedRaysProps) {
  const stripeColor = "rgba(201, 168, 76, 0.15)";
  const stripes = `repeating-linear-gradient(
    100deg,
    ${stripeColor} 0%,
    ${stripeColor} 7%,
    transparent 10%,
    transparent 12%,
    ${stripeColor} 16%
  )`;

  const rainbow = `repeating-linear-gradient(
    100deg,
    #C9A84C 10%,
    #8a6f2f 15%,
    #C9A84C 20%,
    #e8d4a0 25%,
    #C9A84C 30%
  )`;

  return (
    <section className={cn("relative w-full h-screen overflow-hidden bg-black", className)}>
      {/* Aurora Background — matches original .hero */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `${stripes}, ${rainbow}`,
          backgroundSize: "300%, 200%",
          backgroundPosition: "50% 50%, 50% 50%",
          filter: "blur(10px) opacity(50%) saturate(200%)",
          maskImage: "radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)",
        }}
      >
        {/* Animated overlay — matches original .hero::after */}
        <div
          className="absolute inset-0 animate-aurora-bg"
          style={{
            backgroundImage: `${stripes}, ${rainbow}`,
            backgroundSize: "200%, 100%",
            backgroundAttachment: "fixed",
            mixBlendMode: "difference",
          }}
        />
      </div>

      {children && (
        <div className="relative z-10 w-full h-full flex flex-col">
          {children}
        </div>
      )}
    </section>
  );
}

export default AnimatedRays;
