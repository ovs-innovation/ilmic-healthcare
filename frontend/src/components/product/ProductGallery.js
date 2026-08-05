import React, { useState, useMemo, useEffect } from "react";
import { FiChevronLeft, FiChevronRight, FiPackage } from "react-icons/fi";

const ProductGallery = ({ images = [], title = "Medicine Product" }) => {
  // Deduplicate images and filter out null/empty strings/objects
  const cleanImages = useMemo(() => {
    if (!images) return [];
    const list = Array.isArray(images) ? images : [images];
    const filtered = list
      .map((img) => {
        if (!img) return null;
        if (typeof img === "string") return img.trim();
        if (typeof img === "object") return (img.secure_url || img.url || img.src || "").trim();
        return null;
      })
      .filter((src) => Boolean(src && src.length > 0));
    return Array.from(new Set(filtered));
  }, [images]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [mainImgError, setMainImgError] = useState(false);
  const [mainLoaded, setMainLoaded] = useState(false);
  const [thumbStartIdx, setThumbStartIdx] = useState(0);

  // Reset active index if cleanImages changes or index out of range
  useEffect(() => {
    setActiveIdx(0);
    setThumbStartIdx(0);
    setMainImgError(false);
    setMainLoaded(false);
  }, [cleanImages]);

  const currentImage = cleanImages[activeIdx] || cleanImages[0];
  const totalCount = cleanImages.length;
  const hasMultiple = totalCount > 1;

  const handlePrev = () => {
    if (!hasMultiple) return;
    setActiveIdx((prev) => {
      const nextIdx = prev === 0 ? totalCount - 1 : prev - 1;
      adjustThumbScroll(nextIdx);
      return nextIdx;
    });
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    setActiveIdx((prev) => {
      const nextIdx = prev === totalCount - 1 ? 0 : prev + 1;
      adjustThumbScroll(nextIdx);
      return nextIdx;
    });
  };

  const adjustThumbScroll = (idx) => {
    if (idx < thumbStartIdx) {
      setThumbStartIdx(idx);
    } else if (idx >= thumbStartIdx + 4) {
      setThumbStartIdx(idx - 3);
    }
  };

  const selectThumbnail = (idx) => {
    setActiveIdx(idx);
    setMainLoaded(false);
    setMainImgError(false);
  };

  const visibleThumbs = useMemo(() => {
    if (!hasMultiple) return [];
    return cleanImages.slice(thumbStartIdx, thumbStartIdx + 4).map((src, offset) => ({
      src,
      originalIndex: thumbStartIdx + offset,
    }));
  }, [cleanImages, thumbStartIdx, hasMultiple]);

  const canScrollUp = thumbStartIdx > 0;
  const canScrollDown = thumbStartIdx + 4 < totalCount;

  return (
    <div className="product-gallery-container flex flex-col xl:flex-row gap-3.5 items-center justify-center w-full min-w-0 mx-auto">
      {/* Vertical Thumbnails (XL Large Screens) */}
      {hasMultiple && (
        <div className="hidden xl:flex flex-col items-center gap-2 shrink-0">
          {totalCount > 4 && (
            <button
              type="button"
              onClick={() => setThumbStartIdx((prev) => Math.max(0, prev - 1))}
              disabled={!canScrollUp}
              aria-label="Scroll thumbnails up"
              className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-ilmic-blue disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all"
            >
              <FiChevronLeft className="w-3.5 h-3.5 rotate-90" />
            </button>
          )}

          <div className="flex flex-col gap-2">
            {visibleThumbs.map(({ src, originalIndex }) => {
              const isActive = originalIndex === activeIdx;
              return (
                <button
                  key={`v-thumb-${originalIndex}-${src}`}
                  type="button"
                  onClick={() => selectThumbnail(originalIndex)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectThumbnail(originalIndex);
                    }
                  }}
                  aria-label={`View ${title} image ${originalIndex + 1}`}
                  aria-pressed={isActive}
                  className={`relative w-[64px] h-[64px] rounded-xl overflow-hidden bg-white border-2 transition-all p-1 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-ilmic-blue/40 ${
                    isActive
                      ? "border-ilmic-blue shadow-md scale-[1.03]"
                      : "border-slate-200/80 hover:border-slate-300 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${title} thumbnail ${originalIndex + 1}`}
                    loading="lazy"
                    className="w-full h-full object-contain object-center"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </button>
              );
            })}
          </div>

          {totalCount > 4 && (
            <button
              type="button"
              onClick={() => setThumbStartIdx((prev) => Math.min(totalCount - 4, prev + 1))}
              disabled={!canScrollDown}
              aria-label="Scroll thumbnails down"
              className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-ilmic-blue disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all"
            >
              <FiChevronRight className="w-3.5 h-3.5 rotate-90" />
            </button>
          )}
        </div>
      )}

      {/* Main Image Stage - Dynamic Flex-1 Container */}
      <div className="relative w-full flex-1 min-w-0 h-[340px] sm:h-[400px] lg:h-[460px] xl:h-[480px] max-w-[460px] bg-slate-50/70 border border-slate-200/80 rounded-[18px] p-4 sm:p-5 overflow-hidden flex items-center justify-center shadow-sm">
        {/* Skeleton while main image is loading */}
        {currentImage && !mainImgError && !mainLoaded && (
          <div className="absolute inset-0 bg-slate-200/60 animate-pulse z-10" />
        )}

        {/* Counter Badge */}
        {hasMultiple && (
          <div className="absolute top-3 right-3 z-20 bg-slate-900/75 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm select-none">
            {activeIdx + 1} / {totalCount}
          </div>
        )}

        {/* Previous & Next Arrow Controls */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-700 hover:text-ilmic-blue flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <FiChevronLeft className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-700 hover:text-ilmic-blue flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <FiChevronRight className="w-4.5 h-4.5" />
            </button>
          </>
        )}

        {currentImage && !mainImgError ? (
          <img
            src={currentImage}
            alt={title}
            loading={activeIdx === 0 ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setMainLoaded(true)}
            onError={() => setMainImgError(true)}
            className={`w-full h-full object-contain object-center transition-all duration-300 ${
              mainLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-300 gap-2 select-none">
            <FiPackage className="w-12 h-12 stroke-[1.5]" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              No Image Available
            </span>
          </div>
        )}
      </div>

      {/* Horizontal Thumbnails (Below Stage on < XL Screens) */}
      {hasMultiple && (
        <div className="flex xl:hidden items-center justify-center gap-2 w-full mt-1.5">
          {totalCount > 4 && (
            <button
              type="button"
              onClick={() => setThumbStartIdx((prev) => Math.max(0, prev - 1))}
              disabled={!canScrollUp}
              aria-label="Scroll thumbnails left"
              className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-ilmic-blue disabled:opacity-30 disabled:cursor-not-allowed shadow-sm shrink-0"
            >
              <FiChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
            {visibleThumbs.map(({ src, originalIndex }) => {
              const isActive = originalIndex === activeIdx;
              return (
                <button
                  key={`h-thumb-${originalIndex}-${src}`}
                  type="button"
                  onClick={() => selectThumbnail(originalIndex)}
                  aria-label={`View ${title} image ${originalIndex + 1}`}
                  aria-pressed={isActive}
                  className={`relative w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-white border-2 transition-all p-1 flex items-center justify-center shrink-0 ${
                    isActive
                      ? "border-ilmic-blue shadow-md scale-[1.02]"
                      : "border-slate-200/80 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${title} thumbnail ${originalIndex + 1}`}
                    loading="lazy"
                    className="w-full h-full object-contain object-center"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </button>
              );
            })}
          </div>

          {totalCount > 4 && (
            <button
              type="button"
              onClick={() => setThumbStartIdx((prev) => Math.min(totalCount - 4, prev + 1))}
              disabled={!canScrollDown}
              aria-label="Scroll thumbnails right"
              className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-ilmic-blue disabled:opacity-30 disabled:cursor-not-allowed shadow-sm shrink-0"
            >
              <FiChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
