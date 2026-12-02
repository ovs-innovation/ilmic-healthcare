import React, { useState, useEffect } from "react";
import { FiPackage } from "react-icons/fi";

const ProductImage = ({
  src,
  alt = "Medicine product package",
  className = "",
  wrapperClassName = "",
  aspectRatioClass = "aspect-[4/3]",
  paddingClass = "p-5 sm:p-6",
  bgClass = "bg-slate-50/80",
  loading = "lazy",
  fallbackSrc,
  priority = false,
  shrinkWrap = false,
  onClick,
}) => {
  const [imgError, setImgError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setImgError(false);
    setIsLoaded(false);
  }, [src]);

  const hasImage = Boolean(src && !imgError);

  return (
    <div
      onClick={onClick}
      className={`product-image-wrapper relative w-full overflow-hidden flex items-center justify-center ${aspectRatioClass} ${bgClass} ${paddingClass} ${wrapperClassName}`}
    >
      {/* Skeleton loader before load */}
      {hasImage && !isLoaded && (
        <div className="absolute inset-0 bg-slate-200/60 animate-pulse z-10" />
      )}

      {hasImage ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : loading}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            if (fallbackSrc && src !== fallbackSrc) {
              // Try fallbackSrc once before showing placeholder
              setImgError(false);
            } else {
              setImgError(true);
            }
          }}
          className={`${
            shrinkWrap
              ? "w-auto h-auto max-w-full max-h-full rounded-lg"
              : "w-full h-full"
          } object-contain object-center transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${className}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2 select-none">
          <FiPackage className="w-10 h-10 stroke-[1.5]" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {alt || "Product Image"}
          </span>
        </div>
      )}
    </div>
  );
};

export default ProductImage;
