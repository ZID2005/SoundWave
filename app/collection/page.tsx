"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiLayers } from "react-icons/fi";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { dummyProducts } from "@/lib/products";
import AnimatedRays from "@/components/AnimatedRays";
import PerspectiveCarousel, { PerspectiveCarouselItem } from "@/components/PerspectiveCarousel";
import CircularGallery from "@/components/CircularGallery";

// ── Static Experimental/Unreleased Showcase Items ─────────────────────────────
const STATIC_EXPERIMENTAL_ITEMS: PerspectiveCarouselItem[] = [
  {
    src: "/images/showcase/tube-prototype.png",
    title: "Monoblock Tube Amp Prototype",
    isCatalogue: false,
  },
  {
    src: "/images/showcase/copper-dac.png",
    title: "Obsidian Copper DAC Concept",
    isCatalogue: false,
  },
  {
    src: "/images/showcase/planar-prototype.png",
    title: "Planar Ribbon Loudspeaker Prototype",
    isCatalogue: false,
  },
];

const TOTAL_SLIDES_CAPACITY = 30;

function buildInitialItems(): PerspectiveCarouselItem[] {
  const initialCatalogue: PerspectiveCarouselItem[] = dummyProducts.map((p) => ({
    id: p.id,
    src: p.image,
    title: p.name,
    href: `/products/${p.id}`,
    isCatalogue: true,
  }));

  const combined = [...initialCatalogue, ...STATIC_EXPERIMENTAL_ITEMS];
  const padded: PerspectiveCarouselItem[] = [...combined];
  while (padded.length < TOTAL_SLIDES_CAPACITY) {
    padded.push({
      title: "",
      isPlaceholder: true,
    });
  }
  return padded.slice(0, TOTAL_SLIDES_CAPACITY);
}

export default function CollectionPage() {
  const [carouselItems, setCarouselItems] = useState<PerspectiveCarouselItem[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode, setViewMode] = useState<"perspective" | "circular">("perspective");
  const [isHovered, setIsHovered] = useState(false);

  // Client-side initialization to guarantee smooth hydration & rendering
  useEffect(() => {
    setCarouselItems(buildInitialItems());

    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Asynchronously enhance items if custom Firestore products or showcaseItems exist
  useEffect(() => {
    let isMounted = true;

    async function syncFirestoreData() {
      let catalogueProducts: PerspectiveCarouselItem[] = [];
      let experimentalItems: PerspectiveCarouselItem[] = [];

      try {
        if (db) {
          const snapshot = await getDocs(collection(db, "products"));
          if (!snapshot.empty) {
            snapshot.docs.forEach((doc: any) => {
              const data = doc.data();
              if (data.image && data.name) {
                catalogueProducts.push({
                  id: doc.id,
                  src: data.image,
                  title: data.name,
                  href: `/products/${doc.id}`,
                  isCatalogue: true,
                });
              }
            });
          }
        }
      } catch (err) {
        console.warn("Firestore products fetch fallback:", err);
      }

      if (catalogueProducts.length === 0) {
        catalogueProducts = dummyProducts.map((p) => ({
          id: p.id,
          src: p.image,
          title: p.name,
          href: `/products/${p.id}`,
          isCatalogue: true,
        }));
      }

      try {
        if (db) {
          const expSnapshot = await getDocs(collection(db, "showcaseItems"));
          if (!expSnapshot.empty) {
            expSnapshot.docs.forEach((doc: any) => {
              const data = doc.data();
              if (data.image && data.name) {
                experimentalItems.push({
                  id: doc.id,
                  src: data.image,
                  title: data.name,
                  isCatalogue: false,
                });
              }
            });
          }
        }
      } catch (err) {
        console.warn("Firestore showcaseItems fetch fallback:", err);
      }

      if (experimentalItems.length === 0) {
        experimentalItems = STATIC_EXPERIMENTAL_ITEMS;
      }

      const combined = [...catalogueProducts, ...experimentalItems];
      const paddedItems: PerspectiveCarouselItem[] = [...combined];
      while (paddedItems.length < TOTAL_SLIDES_CAPACITY) {
        paddedItems.push({
          title: "",
          isPlaceholder: true,
        });
      }

      if (isMounted) {
        setCarouselItems(paddedItems.slice(0, TOTAL_SLIDES_CAPACITY));
      }
    }

    syncFirestoreData();

    return () => {
      isMounted = false;
    };
  }, []);

  const galleryImages = carouselItems
    .filter((item) => item.src && !item.isPlaceholder)
    .map((item) => item.src!);

  return (
    <AnimatedRays className="h-screen w-full bg-black overflow-hidden relative">
      {/* View Toggle Button in Bottom-Right Corner */}
      <div className="absolute bottom-6 right-6 sm:right-10 z-30 flex flex-col items-center">
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 5, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-10 px-3 py-1 text-xs font-sans font-medium text-white bg-black/80 backdrop-blur-md rounded-full border border-[#C9A84C]/40 shadow-xl whitespace-nowrap pointer-events-none"
            >
              Switch View
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          aria-label="Switch Carousel View"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => setViewMode((prev) => (prev === "perspective" ? "circular" : "perspective"))}
          className="size-10 rounded-full bg-white/5 backdrop-blur-xl border border-[#C9A84C]/30 text-[#C9A84C] flex items-center justify-center transition-all duration-300 hover:border-[#C9A84C] hover:bg-white/10 hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
        >
          <motion.div
            animate={{ rotate: viewMode === "circular" ? 180 : 0 }}
            transition={{ duration: 0.4, ease: "backOut" }}
          >
            <FiLayers className="size-5" />
          </motion.div>
        </button>
      </div>

      {/* Full-viewport Carousel Showcase Section */}
      <div className="w-full h-full relative">
        {carouselItems.length > 0 && (
          <AnimatePresence mode="wait">
            {viewMode === "perspective" ? (
              <motion.div
                key="perspective"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="h-full w-full"
              >
                <PerspectiveCarousel
                  items={carouselItems}
                  loop={true}
                  showControls={true}
                  showDots={true}
                  slideWidth={isMobile ? 180 : 260}
                  rotationStep={isMobile ? 35 : 55}
                  inactiveScale={0.82}
                  imageClassName="rounded-[16px] border border-[#C9A84C]/15 shadow-2xl object-cover hover:border-[#C9A84C]/40 transition-colors"
                  labelClassName="text-[13px] font-medium text-white bg-black/60 backdrop-blur-md rounded-[20px] px-3.5 py-1 tracking-wide font-sans mt-2 shadow-lg border border-white/5"
                  controlsClassName="bg-white/5 backdrop-blur-xl border border-white/10 text-white shadow-2xl py-1.5 px-3"
                  className="h-full w-full"
                />
              </motion.div>
            ) : (
              <motion.div
                key="circular"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="h-full w-full"
              >
                <CircularGallery
                  images={galleryImages}
                  count={isMobile ? 80 : 150}
                  radius={isMobile ? 280 : 400}
                  itemWidth={isMobile ? 35 : 45}
                  itemHeight={isMobile ? 48 : 60}
                  autoRotate={true}
                  autoRotateSpeed={3}
                  showPreview={true}
                  parallax={true}
                  className="h-full w-full"
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </AnimatedRays>
  );
}
