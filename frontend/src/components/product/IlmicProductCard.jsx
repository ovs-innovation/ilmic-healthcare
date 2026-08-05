import Link from "next/link";
import { FiArrowRight, FiMessageSquare } from "react-icons/fi";
import { getProductImageSrc } from "@utils/productImage";
import ProductImage from "@components/ui/ProductImage";

const getTitle = (obj) => {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj.en || Object.values(obj)[0] || "";
};

const getDescription = (obj) => {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj.en || Object.values(obj)[0] || "";
};

const CATEGORY_COLORS = {
  Oncology: { bg: "bg-ilmic-blue-light", text: "text-ilmic-blue-darker", border: "border-ilmic-border" },
  "General Pharma": { bg: "bg-blue-100", text: "text-ilmic-blue", border: "border-ilmic-border" },
  Surgical: { bg: "bg-blue-50", text: "text-ilmic-blue-dark", border: "border-ilmic-border" },
};

const IlmicProductCard = ({
  product,
  onEnquire,
  layout = "tile",
  className = "",
}) => {
  const title = getTitle(product?.title) || product?.name || "Product";
  const composition =
    product?.composition || getDescription(product?.description) || "";
  const dosageForm = product?.dosageForm || product?.form || "Medicine";
  const manufacturer = product?.manufacturer || "ILMIC Health Care";
  const strength = product?.strength || product?.packaging || "";
  const category =
    typeof product?.category === "string"
      ? product.category
      : getTitle(product?.category?.name) || product?.category || "";

  const price = Number(product?.price || product?.prices?.price || 0);
  const originalPrice = Number(product?.originalPrice ?? product?.prices?.originalPrice ?? 0);
  const showOriginalPrice = originalPrice > price;

  const imageSrc =
    product?.image && !Array.isArray(product.image)
      ? product.image
      : getProductImageSrc(product);

  const catStyle =
    CATEGORY_COLORS[category] || {
      bg: "bg-ilmic-blue-light",
      text: "text-ilmic-blue",
      border: "border-ilmic-border",
    };

  const productHref = product?.slug ? `/product/${product.slug}` : null;

  return (
    <article
      className={`ilmic-product-card group relative bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-[0_15px_35px_rgba(15,58,102,0.12)] hover:-translate-y-1.5 hover:border-ilmic-blue/40 transition-all duration-300 flex flex-col h-full min-w-0 ${
        productHref ? "cursor-pointer" : ""
      } ${className}`}
    >
      {productHref && (
        <Link
          href={productHref}
          className="absolute inset-0 z-10 rounded-2xl"
          aria-label={`View details for ${title}`}
        />
      )}

      {/* Dedicated Image Wrapper - Controlled height/aspect ratio */}
      <div className="relative w-full border-b border-slate-100 shrink-0 overflow-hidden">
        <ProductImage
          src={imageSrc}
          alt={title}
          aspectRatioClass="aspect-[4/3] h-[200px] sm:h-[220px]"
          paddingClass="p-5 sm:p-6"
          bgClass="bg-slate-50/90"
          className="group-hover:scale-[1.03] transition-transform duration-500"
        />

        {category && (
          <span
            className={`ilmic-product-card__category absolute top-3 left-3 z-20 max-w-[calc(100%-1.5rem)] px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wide border truncate ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
          >
            {category}
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="ilmic-product-card__content flex flex-col flex-1 p-5 sm:p-6 min-w-0">
        {/* Medicine Badges */}
        <div className="ilmic-product-card__badges flex flex-wrap items-center gap-1.5 mb-3">
          <span className="inline-flex items-center min-h-[22px] px-2.5 py-0.5 rounded-full bg-ilmic-blue-light text-ilmic-blue text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
            {dosageForm}
          </span>
          {strength ? (
            <span className="inline-flex items-center min-h-[22px] px-2.5 py-0.5 rounded-full bg-ilmic-blue-soft text-ilmic-text text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
              {strength}
            </span>
          ) : null}
          {price > 0 ? (
            <span className="inline-flex items-center gap-1.5 min-h-[22px] px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] sm:text-[10px] font-black tracking-wider">
              ₹{price.toLocaleString("en-IN")}
              {showOriginalPrice && (
                <span className="line-through text-slate-400 font-semibold text-[8px]">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </span>
          ) : (
            <span className="inline-flex items-center min-h-[22px] px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
              Price: On Enquiry
            </span>
          )}
        </div>

        {/* Product Title (Max 2 lines) */}
        <h3 className="ilmic-product-card__title font-black text-slate-800 text-base sm:text-lg leading-snug group-hover:text-ilmic-blue transition-colors break-words line-clamp-2 min-h-[2.75rem] mb-1.5">
          {title}
        </h3>

        {/* Manufacturer */}
        <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 truncate">
          {manufacturer}
        </p>

        {/* Composition (Max 2 lines line-clamp) */}
        {composition ? (
          <p className="ilmic-product-card__composition text-slate-500 leading-relaxed text-xs sm:text-sm break-words line-clamp-2 min-h-[2.5rem] mb-3">
            {composition}
          </p>
        ) : (
          <div className="min-h-[2.5rem] mb-3" />
        )}

        {/* Price Display */}
        <div className="flex items-baseline justify-between gap-2 my-2.5">
          {price > 0 ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-black text-[#0F4C81]">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {showOriginalPrice && (
                <span className="text-xs text-slate-400 line-through font-semibold">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md uppercase tracking-wider">
              Price on Request
            </span>
          )}
        </div>

        {/* Action Buttons (Aligned at bottom via margin-top: auto) */}
        <div className="ilmic-product-card__actions relative z-20 flex flex-col sm:flex-row gap-2 mt-auto pt-4 border-t border-slate-100">
          {onEnquire && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEnquire(product);
              }}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 py-2 rounded-xl bg-ilmic-blue hover:bg-ilmic-blue-dark text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer w-full sm:flex-1 shrink-0"
            >
              <FiMessageSquare className="w-3.5 h-3.5 shrink-0" /> Send Enquiry
            </button>
          )}
          {productHref && (
            <Link
              href={productHref}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 py-2 rounded-xl bg-[#0F3A66] hover:bg-[#0b294a] text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer w-full sm:w-auto shrink-0 relative z-20"
            >
              View Details <FiArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default IlmicProductCard;
