import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import {
  FiSend,
  FiPhoneCall,
  FiMapPin,
  FiGlobe,
  FiShield,
  FiPackage,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { FaHandshake } from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, A11y } from "swiper/modules";
import { ILMIC_LOGO } from "@utils/ilmicDefaults";
import { getProductImageSrc } from "@utils/productImage";
import ProductServices from "@services/ProductServices";
import "swiper/css";

const HERO_BRAND_SHOWCASE = [
  {
    key: "ezock",
    tabLabel: "EZOCK 40",
    matchTerms: ["ezock"],
    fallbackTitle: "EZOCK 40",
    fallbackSlug: "ezock-40",
    fallbackComposition: "Enzalutamide Capsules 40 mg",
    fallbackCategory: "Oncology",
    fallbackForm: "Capsule",
    fallbackStrength: "40 mg",
    fallbackImage: null,
  },
  {
    key: "cuptain",
    tabLabel: "CUPTAIN 500",
    matchTerms: ["cuptain"],
    fallbackTitle: "CUPTAIN 500",
    fallbackSlug: "cuptain-500",
    fallbackComposition: "Capecitabine Tablets IP 500 mg",
    fallbackCategory: "Oncology",
    fallbackForm: "Tablet",
    fallbackStrength: "500 mg",
    fallbackImage: null,
  },
  {
    key: "pacmic",
    tabLabel: "PACMIC 300",
    matchTerms: ["pacmic"],
    fallbackTitle: "PACMIC 300MG",
    fallbackSlug: "pacmic-300",
    fallbackComposition: "Paclitaxel 300 mg / 50 ml IP Injection",
    fallbackCategory: "Oncology",
    fallbackForm: "Injection",
    fallbackStrength: "300 mg",
    fallbackImage: "/products/pacmic-300.png",
  },
  {
    key: "ctuxil",
    tabLabel: "CTUXIL 500",
    matchTerms: ["ctuxil"],
    fallbackTitle: "CTUXIL 500",
    fallbackSlug: "ctuxil-500",
    fallbackComposition: "Cefuroxime Axetil 500 mg Tablets",
    fallbackCategory: "General Pharma",
    fallbackForm: "Tablet",
    fallbackStrength: "500 mg",
    fallbackImage: "/products/ctuxil-500.png",
  },
];

const getLocalizedText = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.en || Object.values(val)[0] || "";
};

const hasExplicitProductImage = (product) => {
  if (!product) return false;
  if (Array.isArray(product.image)) return product.image.some((img) => Boolean(img));
  if (typeof product.image === "string") return product.image.trim().length > 0;
  return false;
};

const getCleanBadgeStrength = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (trimmed.length <= 20) return trimmed;
  const match = trimmed.match(/\b\d+[\d,.]*\s*(mg|mcg|g|ml|iu|k|iu\/ml)\b/i);
  return match ? match[0] : "";
};

const findShowcaseProduct = (pool, matchTerms) =>
  pool.find((product) => {
    const searchText = `${getLocalizedText(product?.title)} ${product?.name || ""} ${product?.slug || ""}`.toLowerCase();
    return matchTerms.some((term) => searchText.includes(term));
  });

const BUBBLES = Array.from({ length: 8 }, (_, idx) => {
  const sizes = [18, 24, 32, 40];
  const size = sizes[idx % sizes.length];
  const left = (idx * 11 + 8) % 90;
  const duration = 18 + (idx % 5) * 3;
  const delay = idx * 0.7;
  const driftX = (idx % 2 === 0 ? 28 : -28) + (idx % 3) * 5;
  const hasIcon = idx % 4 === 0 ? "cross" : idx % 5 === 0 ? "shield" : null;
  return { idx, size, left, duration, delay, driftX, hasIcon };
});

const cleanTitleLine2 = (text) => {
  if (!text) return "";
  let clean = text;
  if (clean.includes("•")) {
    clean = clean.split("•")[0].trim();
  }
  if (clean.includes("2021") || clean.includes("Since 2021")) {
    clean = "Across India & Overseas.";
  }
  if (!clean.endsWith(".") && clean.length > 0) {
    clean += ".";
  }
  return clean;
};

const getHeadline = (slide) => {
  const t1 = slide?.titleLine1 || "";
  const th = slide?.titleHighlight || "";
  let t2 = slide?.titleLine2 || "";
  let tt = slide?.titleText || "";

  if (t2.includes("•")) {
    t2 = t2.split("•")[0].trim();
  }
  if (t2.includes("2021") || t2.includes("Since 2021")) {
    t2 = "Across India & Overseas.";
  }
  if (tt.includes("•")) {
    tt = tt.split("•")[0].trim();
  }
  if (tt.includes("2021") || tt.includes("Since 2021")) {
    tt = "Trusted Pharmaceutical Exporter & Supplier Across India & Overseas.";
  }

  if (t1 && th) {
    return `${t1} ${th}${t2 ? ` ${t2}` : "."}`;
  }
  return tt || "Trusted Pharmaceutical Exporter & Supplier Across India & Overseas.";
};

const TourismHero = ({
  slides = [],
  showcaseProducts = [],
  slide,
  ctaPrimary,
  ctaSecondary,
  onEnquiry,
  phone,
}) => {
  const heroSlides = slides.length ? slides : slide ? [slide] : [];
  const [current, setCurrent] = useState(0);
  const [extraProducts, setExtraProducts] = useState([]);
  const [brokenImages, setBrokenImages] = useState({});
  const [activeBrandIndex, setActiveBrandIndex] = useState(0);
  const brandSwiperRef = useRef(null);

  const slideCount = heroSlides.length;
  const activeSlide = heroSlides[current] || heroSlides[0];

  const goTo = useCallback(
    (index) => {
      if (!slideCount) return;
      setCurrent((index + slideCount) % slideCount);
    },
    [slideCount],
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (slideCount <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slideCount);
    }, 6000);
    return () => clearInterval(timer);
  }, [slideCount]);

  useEffect(() => {
    const initialPool = Array.isArray(showcaseProducts) ? showcaseProducts : [];
    const missingAny = HERO_BRAND_SHOWCASE.some(
      (def) => !findShowcaseProduct(initialPool, def.matchTerms),
    );
    if (!missingAny) return undefined;

    let active = true;
    ProductServices.getAllProducts({ limit: 80 })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.products || [];
        if (list.length > 0) {
          setExtraProducts(list);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [showcaseProducts]);

  const brandSlides = useMemo(() => {
    const pool = [
      ...(Array.isArray(showcaseProducts) ? showcaseProducts : []),
      ...extraProducts,
    ];

    return HERO_BRAND_SHOWCASE.map((def) => {
      const matched = findShowcaseProduct(pool, def.matchTerms);
      const rawCategory =
        typeof matched?.category === "string"
          ? matched.category
          : getLocalizedText(matched?.category?.name) || "";
      const categoryLabel =
        rawCategory && rawCategory.toLowerCase() !== "hero products"
          ? rawCategory
          : def.fallbackCategory;
      const imageSrc = hasExplicitProductImage(matched)
        ? getProductImageSrc(matched)
        : def.fallbackImage;

      return {
        key: def.key,
        tabLabel: def.tabLabel,
        title: getLocalizedText(matched?.title) || matched?.name || def.fallbackTitle,
        slug: matched?.slug || def.fallbackSlug,
        composition:
          matched?.composition ||
          getLocalizedText(matched?.description) ||
          def.fallbackComposition,
        category: categoryLabel,
        dosageForm: matched?.dosageForm || matched?.form || def.fallbackForm,
        strength:
          getCleanBadgeStrength(matched?.strength || matched?.packaging || "") ||
          def.fallbackStrength,
        manufacturer: matched?.manufacturer || "ILMIC Health Care Pvt. Ltd.",
        image: brokenImages[def.key] ? def.fallbackImage : imageSrc,
        fallbackImage: def.fallbackImage,
      };
    });
  }, [showcaseProducts, extraProducts, brokenImages]);

  if (!activeSlide) return null;

  const tel = (phone || "+91 88102 72080").replace(/\s/g, "");
  const headline = getHeadline(activeSlide);

  return (
    <section className="ilmic-ref-hero relative overflow-hidden bg-white">
      <style>{`
        @keyframes auroraFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes blobFloat1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(120px, -80px) rotate(120deg); }
        }
        @keyframes blobFloat2 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-140px, 90px) rotate(-120deg); }
        }
        @keyframes blobFloat3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(80px, -110px) scale(1.12); }
        }
        @keyframes blobFloat4 {
          0%, 100% { transform: translate(0, 0) rotate(0deg) scale(1); }
          50% { transform: translate(-90px, -70px) rotate(90deg) scale(0.9); }
        }
        @keyframes particleDrift {
          0% { transform: translateY(150px) translateX(0) scale(1); opacity: 0; }
          10% { opacity: 0.55; }
          90% { opacity: 0.55; }
          100% { transform: translateY(-150px) translateX(30px) scale(0.7); opacity: 0; }
        }
        @keyframes pulseGlowPoint {
          0%, 100% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.5); opacity: 0.85; }
        }
        @keyframes dnaRotation {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.05); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes hexGridScroll {
          0% { background-position: 0 0; }
          100% { background-position: 80px 40px; }
        }
        @keyframes iconFloatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(15deg); }
        }
        @keyframes moleculeRotateFloat {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-15px, 20px) rotate(10deg); }
        }
        @keyframes ecgPulseLine {
          0% { stroke-dashoffset: 1200; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes raysMovement {
          0% { background-position: 0% 0%; }
          100% { background-position: 200px 100px; }
        }
        @keyframes glassPanelsFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(8deg); }
        }
        .hero-aurora-bg {
          background: linear-gradient(135deg, #FFFFFF 65%, #FAF7FF 80%, #F5FAFF 90%, #FFFFFF 100%);
          background-size: 400% 400%;
          animation: auroraFlow 32s ease-in-out infinite;
        }
        .hero-hex-grid {
          background-image: 
            linear-gradient(30deg, rgba(37, 99, 235, 0.02) 12%, transparent 12.5%, transparent 87%, rgba(37, 99, 235, 0.02) 87.5%, rgba(37, 99, 235, 0.02)),
            linear-gradient(150deg, rgba(37, 99, 235, 0.02) 12%, transparent 12.5%, transparent 87%, rgba(37, 99, 235, 0.02) 87.5%, rgba(37, 99, 235, 0.02)),
            linear-gradient(270deg, rgba(37, 99, 235, 0.02) 12%, transparent 12.5%, transparent 87%, rgba(37, 99, 235, 0.02) 87.5%, rgba(37, 99, 235, 0.02));
          background-size: 40px 70px;
          animation: hexGridScroll 50s linear infinite;
        }
        .hero-noise-texture {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          opacity: 0.015;
        }
        .hero-light-rays {
          background: repeating-linear-gradient(60deg, transparent, transparent 60px, rgba(255, 255, 255, 0.12) 60px, rgba(255, 255, 255, 0.12) 120px);
          animation: raysMovement 45s linear infinite;
        }
        .animate-blob-1-fast {
          animation: blobFloat1 18s ease-in-out infinite alternate;
        }
        .animate-blob-2-med {
          animation: blobFloat2 24s ease-in-out infinite alternate;
        }
        .animate-blob-3-slow {
          animation: blobFloat3 30s ease-in-out infinite alternate;
        }
        .animate-blob-4-extraslow {
          animation: blobFloat4 36s ease-in-out infinite alternate;
        }
        .animate-particle-1 { animation: particleDrift 14s linear infinite; }
        .animate-particle-2 { animation: particleDrift 18s linear infinite 2s; }
        .animate-particle-3 { animation: particleDrift 22s linear infinite 4s; }
        .animate-particle-4 { animation: particleDrift 20s linear infinite 1s; }
        .animate-particle-5 { animation: particleDrift 26s linear infinite 5s; }
        .animate-pulse-glow-point {
          animation: pulseGlowPoint 3s ease-in-out infinite;
          transform-origin: center;
        }
        .animate-dna-rotation {
          animation: dnaRotation 40s linear infinite;
        }
        .animate-icon-float-1 {
          animation: iconFloatSlow 12s ease-in-out infinite;
        }
        .animate-icon-float-2 {
          animation: iconFloatSlow 15s ease-in-out infinite 2s;
        }
        .animate-molecule-float {
          animation: moleculeRotateFloat 16s ease-in-out infinite;
        }
        .animate-ecg-pulse-line {
          stroke-dasharray: 240 600;
          animation: ecgPulseLine 12s linear infinite;
        }
        .animate-glass-panels {
          animation: glassPanelsFloat 20s ease-in-out infinite alternate;
        }
        @keyframes bubbleFloat {
          0% { transform: translateY(115vh) translateX(0); opacity: 0; }
          10% { opacity: 0.85; }
          90% { opacity: 0.85; }
          100% { transform: translateY(-15vh) translateX(var(--bubble-drift-x, 25px)); opacity: 0; }
        }
        @keyframes bubbleWobble {
          0%, 100% { transform: scale(1) rotate(0deg); }
          33% { transform: scale(1.08, 0.92) rotate(2deg); }
          66% { transform: scale(0.92, 1.08) rotate(-2deg); }
        }
        .ilmic-hero-showcase-swiper.swiper {
          width: 100%;
          height: 100%;
          position: relative;
          inset: auto;
        }
        .ilmic-hero-showcase-swiper .swiper-slide {
          width: 100%;
          height: 100%;
          position: relative;
        }
      `}</style>

      {/* Layer 1: Large animated Aurora Gradient background */}
      <div className="absolute inset-0 hero-aurora-bg z-0 pointer-events-none" />

      {/* Layer 2: Large blurred colorful blobs (Drifting at independent speeds/angles) */}
      {/* Blue Blob - Top Left */}
      <div className="absolute top-[-15%] left-[-15%] w-[45vw] h-[45vw] rounded-full bg-[#2563EB]/[0.08] blur-[140px] animate-blob-1-fast pointer-events-none z-0" />
      {/* Purple Blob - Top Right */}
      <div className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#8B5CF6]/[0.07] blur-[150px] animate-blob-2-med pointer-events-none z-0" />
      {/* Cyan Blob - Bottom Left */}
      <div className="absolute bottom-[-15%] left-[-15%] w-[45vw] h-[45vw] rounded-full bg-[#06B6D4]/[0.08] blur-[130px] animate-blob-3-slow pointer-events-none z-0" />
      {/* Gold Blob - Bottom Right */}
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#FBBF24]/[0.06] blur-[150px] animate-blob-4-extraslow pointer-events-none z-0" />
      {/* Soft Pink Blob - Center Right */}
      <div className="absolute top-[20%] right-[5%] w-[40vw] h-[40vw] rounded-full bg-[#EC4899]/[0.06] blur-[140px] animate-blob-3-slow pointer-events-none z-0" />

      {/* Layer 3: Floating glowing particles (Drifting & Staggered) */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute w-2.5 h-2.5 rounded-full bg-[#2563EB]/40 blur-[0.5px] left-[15%] bottom-[10%] animate-particle-1" />
        <div className="absolute w-2.5 h-2.5 rounded-full bg-[#8B5CF6]/50 blur-[0.5px] left-[45%] bottom-[30%] animate-particle-2" />
        <div className="absolute w-3 h-3 rounded-full bg-[#06B6D4]/40 left-[75%] bottom-[20%] animate-particle-3" />
        <div className="absolute w-2 h-2 rounded-full bg-[#EC4899]/50 blur-[0.5px] left-[30%] top-[25%] animate-particle-4" />
        <div className="absolute w-2.5 h-2.5 rounded-full bg-[#FBBF24]/40 left-[85%] top-[15%] animate-particle-5" />
      </div>

      {/* Layer 4: Medical Network Constellation Nodes */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.40] pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg" aria-hidden>
        <g stroke="rgba(37, 99, 235, 0.15)" strokeWidth="1.2">
          <line x1="10%" y1="15%" x2="22%" y2="28%" strokeDasharray="3 3" />
          <line x1="22%" y1="28%" x2="15%" y2="48%" />
          <line x1="15%" y1="48%" x2="5%" y2="60%" />
        </g>
        <g stroke="rgba(139, 92, 246, 0.15)" strokeWidth="1.2">
          <line x1="85%" y1="12%" x2="94%" y2="28%" />
          <line x1="94%" y1="28%" x2="88%" y2="48%" strokeDasharray="4 4" />
        </g>
        <g className="animate-pulse-glow-point">
          <circle cx="10%" cy="15%" r="4" fill="#2563EB" />
          <circle cx="22%" cy="28%" r="6.5" fill="#8B5CF6" />
          <circle cx="15%" cy="48%" r="4.5" fill="#06B6D4" />
          <circle cx="5%" cy="60%" r="4" fill="#14B8A6" />
          <circle cx="85%" cy="12%" r="4" fill="#8B5CF6" />
          <circle cx="94%" cy="28%" r="6" fill="#FBBF24" />
          <circle cx="88%" cy="48%" r="4.5" fill="#EC4899" />
        </g>
      </svg>

      {/* Layer 5: Large Faint Rotating DNA Helix outline */}
      <div className="absolute top-[10%] left-[2%] w-24 h-48 opacity-[0.035] animate-dna-rotation pointer-events-none z-0">
        <svg viewBox="0 0 50 100" fill="none" stroke="#2563EB" strokeWidth="2.5" className="w-full h-full">
          <path d="M10 10 C 25 30, 25 70, 10 90 M40 10 C 25 30, 25 70, 40 90 M10 10 L40 10 M10 30 L40 30 M15 50 L35 50 M10 70 L40 70 M10 90 L40 90" />
        </svg>
      </div>

      {/* Layer 6: Hexagon Pattern Grid scrolling very slowly */}
      <div className="absolute inset-0 hero-hex-grid z-0 pointer-events-none opacity-80" />

      {/* Layer 7: Medical Cross Icons floating */}
      <div className="absolute top-[8%] left-[18%] w-6 h-6 opacity-[0.08] animate-icon-float-1 pointer-events-none z-0">
        <svg viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          <path d="M19 12H5M12 19V5" />
        </svg>
      </div>
      <div className="absolute bottom-[25%] right-[28%] w-8 h-8 opacity-[0.06] animate-icon-float-2 pointer-events-none z-0">
        <svg viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          <path d="M19 12H5M12 19V5" />
        </svg>
      </div>

      {/* Layer 8: Molecule Structures floating */}
      <div className="absolute top-[40%] right-[22%] w-10 h-10 opacity-[0.07] animate-molecule-float pointer-events-none z-0">
        <svg viewBox="0 0 24 24" fill="none" stroke="#06B6D4" strokeWidth="2" className="w-full h-full">
          <circle cx="12" cy="12" r="3" /><circle cx="19" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" />
          <line x1="12" y1="12" x2="19" y2="5" /><line x1="12" y1="12" x2="5" y2="19" /><line x1="12" y1="12" x2="19" y2="19" />
        </svg>
      </div>
      <div className="absolute bottom-[15%] left-[28%] w-12 h-12 opacity-[0.06] animate-molecule-float pointer-events-none z-0" style={{ animationDelay: "1.5s" }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#14B8A6" strokeWidth="2" className="w-full h-full">
          <circle cx="12" cy="12" r="3" /><circle cx="19" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" />
          <line x1="12" y1="12" x2="19" y2="5" /><line x1="12" y1="12" x2="5" y2="19" /><line x1="12" y1="12" x2="19" y2="19" />
        </svg>
      </div>

      {/* Layer 9: ECG Heartbeat Line running along the bottom */}
      <div className="absolute bottom-[8%] left-0 right-0 h-16 opacity-[0.05] pointer-events-none z-0">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="w-full h-full" stroke="#2563EB" strokeWidth="2" fill="none">
          <path d="M 0 50 L 300 50 L 310 20 L 320 80 L 330 40 L 340 55 L 350 50 L 650 50 L 660 20 L 670 80 L 680 40 L 690 55 L 700 50 L 1000 50" className="animate-ecg-pulse-line" />
        </svg>
      </div>

      {/* Layer 10: Soft diagonal light rays */}
      <div className="absolute inset-0 hero-light-rays z-0 pointer-events-none opacity-40" />

      {/* Layer 11: Floating translucent glass panels */}
      <div className="absolute top-[25%] left-[8%] w-32 h-32 rounded-2xl border border-white/30 bg-white/5 backdrop-blur-[6px] shadow-sm animate-glass-panels pointer-events-none z-0" />
      <div className="absolute bottom-[20%] right-[10%] w-40 h-40 rounded-3xl border border-white/20 bg-white/3 backdrop-blur-[8px] shadow-md animate-glass-panels pointer-events-none z-0" style={{ animationDelay: "2s" }} />

      {/* Layer 12: Super subtle paper/noise overlay texture to give depth */}
      <div className="absolute inset-0 hero-noise-texture z-0 pointer-events-none" />

      {/* Layer 13: Floating Glass Bubbles with High Gloss Glares (z-index 4 - in front) */}
      <div className="absolute inset-0 z-[4] pointer-events-none overflow-hidden">
        {BUBBLES.map((b) => (
          <div
            key={b.idx}
            className="absolute pointer-events-none"
            style={{
              width: `${b.size}px`,
              height: `${b.size}px`,
              left: `${b.left}%`,
              bottom: '-10%',
              animation: `bubbleFloat ${b.duration}s linear infinite`,
              animationDelay: `${b.delay}s`,
              '--bubble-drift-x': `${b.driftX}px`,
              opacity: 0,
            }}
          >
            <div 
              className="relative w-full h-full rounded-full border border-white/60 backdrop-blur-[12px] flex items-center justify-center"
              style={{
                background: "radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.1) 40%, rgba(255, 255, 255, 0) 80%)",
                boxShadow: "inset 0 0 15px rgba(255, 255, 255, 0.7), inset 0 4px 8px rgba(255, 255, 255, 0.35), 0 4px 20px rgba(255, 255, 255, 0.15)",
                animation: "bubbleWobble 4s ease-in-out infinite",
              }}
            >
              {/* Highlight Glare - High Opacity Crescent top-left reflection */}
              <div className="absolute top-[10%] left-[10%] w-[28%] h-[28%] rounded-full bg-gradient-to-br from-white to-white/0 pointer-events-none" />
              
              {/* Highlight Glare - Specular dot glare */}
              <div className="absolute top-[18%] left-[18%] w-[12%] h-[12%] rounded-full bg-white opacity-[0.95] pointer-events-none" />

              {/* Highlight Glare - Subtle bottom reflection */}
              <div className="absolute bottom-[10%] right-[10%] w-[20%] h-[20%] rounded-full bg-white/30 blur-[0.5px] pointer-events-none" />

              {b.hasIcon === 'cross' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="#FF7AB8" strokeWidth="3.5" className="w-[35%] h-[35%] opacity-80 relative z-10">
                  <path d="M19 12H5M12 19V5" />
                </svg>
              )}
              {b.hasIcon === 'shield' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="#5AA9FF" strokeWidth="2.5" className="w-[35%] h-[35%] opacity-80 relative z-10">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10 pt-4 sm:pt-5 pb-10 sm:pb-12 lg:pt-5 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-8 items-center">
          <div className="max-w-[560px] w-full order-2 lg:order-1">
            <div className="ilmic-hero-carousel__copy" key={`copy-${current}`}>
              <p className="text-[13px] sm:text-[14.5px] font-black uppercase tracking-[0.2em] text-ilmic-blue mb-2.5">
                {activeSlide.tagline || "ILMIC HEALTH CARE PVT. LTD."}
              </p>

              {activeSlide.titleLine1 && activeSlide.titleHighlight ? (
                <h1 className="text-[1.85rem] sm:text-[2.35rem] lg:text-[2.55rem] font-extrabold text-[#0c2d4a] leading-[1.18] tracking-tight mb-3">
                  {activeSlide.titleLine1}{" "}
                  <span className="text-ilmic-blue">{activeSlide.titleHighlight}</span>{" "}
                  {cleanTitleLine2(activeSlide.titleLine2)}
                </h1>
              ) : (
                <h1 className="text-[1.85rem] sm:text-[2.35rem] lg:text-[2.55rem] font-extrabold text-[#0c2d4a] leading-[1.18] tracking-tight mb-3">
                  {headline}
                </h1>
              )}

              <p className="text-[14.5px] sm:text-[15.5px] text-[#526e82] leading-relaxed mb-4 max-w-[520px]">
                {activeSlide.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] sm:text-[13.5px] font-semibold text-[#1a3a52] mb-5">
              {(activeSlide.cities || "Global Supply · International Export · WHO-GMP Assured")
                .split("·")
                .map((label) => label.trim())
                .filter(Boolean)
                .map((label) => (
                  <span key={label} className="inline-flex items-center gap-1.5">
                    {label.toLowerCase().includes("global") ||
                    label.toLowerCase().includes("worldwide") ||
                    label.toLowerCase().includes("export") ? (
                      <FiGlobe className="w-3.5 h-3.5 text-ilmic-blue" />
                    ) : label.toLowerCase().includes("years") ||
                      label.toLowerCase().includes("client") ||
                      label.toLowerCase().includes("who-gmp") ? (
                      <FiShield className="w-3.5 h-3.5 text-ilmic-blue" />
                    ) : (
                      <FiMapPin className="w-3.5 h-3.5 text-ilmic-blue" />
                    )}
                    {label}
                  </span>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
              {ctaPrimary && (
                <button
                  type="button"
                  onClick={onEnquiry}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-ilmic-blue text-white text-[13.5px] font-bold hover:bg-ilmic-blue/90 w-full sm:w-auto shadow-sm"
                >
                  <FiSend className="w-4 h-4" />
                  {ctaPrimary.text}
                </button>
              )}
              {ctaSecondary && (
                <button
                  type="button"
                  onClick={onEnquiry}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white border border-[#b8d4e8] text-ilmic-blue text-[13.5px] font-bold hover:bg-[#f0f7fc] w-full sm:w-auto"
                >
                  {activeSlide.theme === "handshake" ? (
                    <FaHandshake className="w-4 h-4" />
                  ) : (
                    <FiSend className="w-4 h-4" />
                  )}
                  {ctaSecondary.text}
                </button>
              )}
              <a
                href={`tel:${tel}`}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white border border-[#b8d4e8] text-[#1a3a52] text-[13.5px] font-bold hover:border-ilmic-blue hover:text-ilmic-blue w-full sm:w-auto"
              >
                <FiPhoneCall className="w-4 h-4 text-ilmic-blue" />
                Call Now
              </a>
            </div>

          </div>

          <div className="flex justify-center lg:justify-end order-1 lg:order-2 w-full">
            <div className="relative w-full max-w-[545px] mx-auto lg:mx-0">
              <div className="ilmic-ref-hero__frame ilmic-ref-hero__frame--compact relative">
                <div className="ilmic-ref-hero__accent" aria-hidden />

                <div className="ilmic-ref-hero__image-wrap ilmic-ref-hero__image-wrap--branded">
                  <Swiper
                    modules={[Autoplay, A11y]}
                    onSwiper={(swiper) => {
                      brandSwiperRef.current = swiper;
                    }}
                    onSlideChange={(swiper) => {
                      setActiveBrandIndex(swiper.realIndex ?? 0);
                    }}
                    autoplay={{
                      delay: 3800,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }}
                    loop={true}
                    speed={750}
                    className="ilmic-hero-showcase-swiper w-full h-full"
                  >
                    {brandSlides.map((item, idx) => (
                      <SwiperSlide key={item.key} className="w-full h-full">
                        <div className="h-full w-full flex flex-col justify-between gap-2 bg-gradient-to-br from-white via-[#F7FAFE] to-[#EAF3FC] pl-6 sm:pl-8 pr-3 sm:pr-4 py-2.5 sm:py-3">
                          {/* Top ILMIC Company Branding Header */}
                          <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#E1EDF8]">
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={ILMIC_LOGO}
                                alt="ILMIC Health Care Pvt. Ltd."
                                className="!h-6 sm:!h-7 !w-auto max-w-[84px] object-contain shrink-0"
                              />
                              <div className="min-w-0 leading-tight border-l border-[#D5E4F3] pl-2">
                                <p className="text-[10.5px] sm:text-[11.5px] font-extrabold text-[#0B2948] truncate">
                                  ILMIC Health Care
                                </p>
                                <p className="text-[8px] sm:text-[8.5px] font-bold uppercase tracking-[0.13em] text-[#14599B] truncate">
                                  Own-Brand Range
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] sm:text-[9px] font-bold uppercase tracking-[0.07em] bg-[#E8F2FC] text-[#0B2948] border border-[#C5DCF2]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#14599B]" />
                                {item.category}
                              </span>
                              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-[0.06em] bg-white text-[#0B2948] border border-[#D5E5F2]">
                                <FiShield className="w-2.5 h-2.5 text-[#14599B]" />
                                WHO-GMP
                              </span>
                            </div>
                          </div>

                          {/* Center Packaging Pedestal */}
                          <div className="flex-1 min-h-0 flex items-center justify-center">
                            <Link
                              href={`/product/${item.slug}`}
                              className="relative w-full h-full rounded-xl bg-white border border-[#DFECF7] shadow-[0_4px_18px_-8px_rgba(20,89,155,0.12)] flex items-center justify-center p-1.5 sm:p-2 overflow-hidden group/box"
                            >
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background:
                                    "radial-gradient(circle at center, rgba(20,89,155,0.045) 0%, transparent 72%)",
                                }}
                                aria-hidden
                              />
                              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#647D99] bg-[#F6FAFE] border border-[#E5EFF8] absolute top-2 left-2.5 z-10">
                                ILMIC Flagship
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-widest text-[#14599B] bg-[#F3F8FD] border border-[#DFECF7] absolute top-2 right-2.5 z-10">
                                0{idx + 1} / 0{brandSlides.length}
                              </span>

                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={`${item.title} — ${item.composition}`}
                                  loading={idx === 0 ? "eager" : "lazy"}
                                  onError={() => {
                                    setBrokenImages((prev) => ({
                                      ...prev,
                                      [item.key]: true,
                                    }));
                                  }}
                                  className="relative z-10 !w-auto !h-auto max-w-full max-h-[155px] sm:max-h-[182px] lg:max-h-[205px] !object-contain object-center transition-transform duration-500 ease-out group-hover/box:scale-[1.04]"
                                />
                              ) : (
                                <div className="relative z-10 flex flex-col items-center justify-center text-[#14599B]/55 gap-1">
                                  <FiPackage className="w-9 h-9 stroke-[1.5]" />
                                  <span className="text-[11px] font-extrabold tracking-wide text-[#0B2948]">
                                    {item.title}
                                  </span>
                                </div>
                              )}
                            </Link>
                          </div>

                          {/* Bottom Product Info Strip */}
                          <div className="shrink-0 bg-white rounded-xl border border-[#DCE8F4] shadow-[0_4px_14px_-4px_rgba(11,41,72,0.08)] px-3 py-2 flex items-center justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <h3 className="text-[13.5px] sm:text-[14.5px] font-extrabold text-[#0B2948] leading-tight truncate">
                                  {item.title}
                                </h3>
                                {item.dosageForm && (
                                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider bg-[#F3F8FD] text-[#0B2948] border border-[#DFECF7] shrink-0">
                                    {item.dosageForm}
                                  </span>
                                )}
                                {item.strength && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider bg-[#EBF4FC] text-[#14599B] border border-[#D2E4F5] shrink-0">
                                    {item.strength}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] sm:text-[11.5px] text-[#5A7394] truncate mt-0.5 leading-snug">
                                {item.composition}
                              </p>
                            </div>

                            <Link
                              href={`/product/${item.slug}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14599B] hover:bg-[#0B2948] text-white text-[10.5px] font-bold tracking-wide transition-colors shadow-sm shrink-0 whitespace-nowrap"
                            >
                              <span>View</span>
                              <FiArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>

                {/* Minimal Dot & Arrow Indicators */}
                <div className="mt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => brandSwiperRef.current?.slidePrev()}
                    aria-label="Previous ILMIC medicine slide"
                    className="w-6 h-6 rounded-full bg-white/90 hover:bg-[#14599B] text-[#0B2948] hover:text-white border border-[#C8DDF0] flex items-center justify-center transition-colors shadow-sm"
                  >
                    <FiChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {brandSlides.map((item, idx) => {
                      const isActive = activeBrandIndex === idx;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-label={`Show ${item.title}`}
                          onClick={() => {
                            if (brandSwiperRef.current?.slideToLoop) {
                              brandSwiperRef.current.slideToLoop(idx);
                            } else {
                              brandSwiperRef.current?.slideTo?.(idx);
                            }
                          }}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isActive
                              ? "w-6 bg-[#14599B]"
                              : "w-2 bg-[#B5CFE8] hover:bg-[#7AA7D6]"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => brandSwiperRef.current?.slideNext()}
                    aria-label="Next ILMIC medicine slide"
                    className="w-6 h-6 rounded-full bg-white/90 hover:bg-[#14599B] text-[#0B2948] hover:text-white border border-[#C8DDF0] flex items-center justify-center transition-colors shadow-sm"
                  >
                    <FiChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TourismHero;
