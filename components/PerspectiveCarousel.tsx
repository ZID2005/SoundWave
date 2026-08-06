"use client";

import * as React from "react";
import { motion, type Transition } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiArrowUpRight, FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export interface PerspectiveCarouselItem {
  src?: string;
  title: string;
  alt?: string;
  id?: string;
  href?: string;
  isCatalogue?: boolean;
  isPlaceholder?: boolean;
}

export interface PerspectiveCarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: PerspectiveCarouselItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  loop?: boolean;
  slideWidth?: number;
  rotationStep?: number;
  inactiveScale?: number;
  transition?: Transition;
  showControls?: boolean;
  showDots?: boolean;
  viewportClassName?: string;
  slideClassName?: string;
  imageClassName?: string;
  labelClassName?: string;
  controlsClassName?: string;
}

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  bounce: 0.12,
  duration: 1.4,
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function PerspectiveCarousel({
  items,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  loop = false,
  slideWidth = 240,
  rotationStep = 55,
  inactiveScale = 0.85,
  transition = DEFAULT_TRANSITION,
  showControls = true,
  showDots = true,
  viewportClassName,
  slideClassName,
  imageClassName,
  labelClassName,
  controlsClassName,
  className,
  onKeyDown,
  tabIndex,
  ...props
}: PerspectiveCarouselProps) {
  const router = useRouter();
  const maxIndex = Math.max(0, items.length - 1);
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(() =>
    clamp(defaultActiveIndex, 0, maxIndex)
  );
  const currentIndex = clamp(activeIndex ?? uncontrolledIndex, 0, maxIndex);
  const safeSlideWidth = Math.max(96, slideWidth);
  const safeInactiveScale = clamp(inactiveScale, 0.5, 1);

  const selectSlide = React.useCallback(
    (nextIndex: number) => {
      if (!items.length) {
        return;
      }

      const resolvedIndex = loop
        ? (nextIndex + items.length) % items.length
        : clamp(nextIndex, 0, maxIndex);

      if (activeIndex === undefined) {
        setUncontrolledIndex(resolvedIndex);
      }

      onActiveIndexChange?.(resolvedIndex);
    },
    [activeIndex, items.length, loop, maxIndex, onActiveIndexChange]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectSlide(currentIndex - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectSlide(currentIndex + 1);
    }
  };

  if (!items.length) {
    return null;
  }

  const isPreviousDisabled = !loop && currentIndex === 0;
  const isNextDisabled = !loop && currentIndex === maxIndex;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Perspective image carousel"
      tabIndex={tabIndex ?? 0}
      onKeyDown={handleKeyDown}
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
      {...props}
    >
      <div
        className={cn("absolute inset-0 overflow-hidden", viewportClassName)}
        style={{ perspective: "1200px" }}
      >
        <motion.div
          className="absolute left-1/2 top-[47%] flex w-fit -translate-y-1/2 items-center"
          animate={{ x: -(currentIndex * safeSlideWidth + safeSlideWidth / 2) }}
          transition={transition}
        >
          {items.map((item, index) => {
            const isActive = currentIndex === index;

            return (
              <div
                key={`${item.title}-${item.src || "placeholder"}-${index}`}
                className="shrink-0"
                style={{ width: safeSlideWidth, perspective: "1200px" }}
              >
                <motion.div
                  className={cn(
                    "flex w-full flex-col items-center gap-3 will-change-transform",
                    slideClassName
                  )}
                  animate={{
                    rotateY: (currentIndex - index) * rotationStep,
                    scale: isActive ? 1 : safeInactiveScale,
                  }}
                  transition={transition}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="relative aspect-[3/4] w-full">
                    {item.isPlaceholder ? (
                      <button
                        type="button"
                        aria-label="Empty showcase slot"
                        className="h-full w-full rounded-xl bg-[#1a1a1a] border border-dashed border-white/10 flex items-center justify-center cursor-pointer transition-colors hover:border-[#C9A84C]/40 shadow-xl"
                        onClick={() => selectSlide(index)}
                      >
                        <FiPlus className="size-6 text-[#C9A84C]/70" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Show ${item.title}`}
                        aria-current={isActive ? "true" : undefined}
                        className="relative h-full w-full cursor-pointer block overflow-hidden rounded-xl"
                        onClick={() => selectSlide(index)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.src}
                          alt={item.alt ?? item.title}
                          draggable={false}
                          className={cn(
                            "h-full w-full select-none rounded-xl object-cover shadow-xl",
                            imageClassName
                          )}
                        />
                      </button>
                    )}

                    {/* Arrow overlay for active catalogue products */}
                    {item.isCatalogue && item.href && (
                      <motion.button
                        type="button"
                        aria-label={`View details for ${item.title}`}
                        className="absolute bottom-3 right-3 size-[36px] z-20 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-[#C9A84C]/40 text-white hover:text-[#C9A84C] hover:border-[#C9A84C] transition-colors shadow-lg cursor-pointer"
                        animate={{
                          opacity: isActive ? 1 : 0,
                          scale: isActive ? 1 : 0.8,
                          pointerEvents: isActive ? "auto" : "none",
                        }}
                        transition={{ duration: 0.3 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.href) {
                            router.push(item.href);
                          }
                        }}
                      >
                        <FiArrowUpRight className="size-4" />
                      </motion.button>
                    )}
                  </div>

                  <motion.p
                    className={cn(
                      "whitespace-nowrap text-sm min-h-[28px] flex items-center justify-center",
                      labelClassName
                    )}
                    animate={{
                      filter: isActive ? "blur(0px)" : "blur(2px)",
                      opacity: isActive && !item.isPlaceholder && item.title ? 1 : 0,
                    }}
                    transition={transition}
                  >
                    {item.isPlaceholder ? "" : item.title}
                  </motion.p>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {showControls && (
        <div
          className={cn(
            "absolute inset-x-4 bottom-6 z-10 mx-auto flex w-fit items-center justify-center gap-3 rounded-full border border-neutral-800 bg-neutral-900/95 p-1.5 shadow-xl backdrop-blur-md",
            controlsClassName
          )}
        >
          <button
            type="button"
            aria-label="Show previous slide"
            disabled={isPreviousDisabled}
            className="inline-flex size-9 items-center justify-center rounded-full border-none bg-neutral-950 text-white shadow-sm transition-all hover:scale-110 hover:bg-neutral-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
            onClick={() => selectSlide(currentIndex - 1)}
          >
            <FiChevronLeft className="size-4" />
          </button>

          <div className="px-3 select-none">
            <p className="text-sm font-bold text-neutral-400" aria-live="polite">
              <span className="text-white italic font-semibold">
                {currentIndex + 1}
              </span>{" "}
              <span className="px-1 opacity-40">/</span> {items.length}
            </p>
          </div>

          <button
            type="button"
            aria-label="Show next slide"
            disabled={isNextDisabled}
            className="inline-flex size-9 items-center justify-center rounded-full border-none bg-neutral-950 text-white shadow-sm transition-all hover:scale-110 hover:bg-neutral-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
            onClick={() => selectSlide(currentIndex + 1)}
          >
            <FiChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default PerspectiveCarousel;
