import Link from "next/link";
import { FiArrowRight, FiMessageSquare, FiShield } from "react-icons/fi";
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

const CATEGORY_STYLES = {
  Oncology: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200/80",
    dot: "bg-purple-500",
  },
  "General Pharma": {
    bg: "bg-blue-50",
    text: "text-[#0F4C81]",
    border: "border-blue-200/80",
    dot: "bg-[#0F4C81]",
  },
  Surgical: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200/80",
    dot: "bg-rose-500",
  },
};

const getCleanStrength = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (trimmed.length <= 22) return trimmed;
  // Match common pharmaceutical strength patterns (e.g., "125mg", "250 mg", "60,000 IU", "10ml")
  const match = trimmed.match(/\b\d+[\d,.]*\s*(mg|mcg|g|ml|iu|k|iu\/ml)\b/i);
  if (match) return match[0];
  const first = trimmed.split(/[,.;]/)[0];
  if (first && first.length <= 22) return first;
  return "";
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
  const strength = getCleanStrength(product?.strength || product?.packaging || "");
  const category =
    typeof product?.category === "string"
      ? product.category
      : getTitle(product?.category?.name) || product?.category || "";

  const imageSrc =
    product?.image && !Array.isArray(product.image)
      ? product.image
      : getProductImageSrc(product);

  const catStyle =
    CATEGORY_STYLES[category] || {
      bg: "bg-blue-50",
      text: "text-[#0F4C81]",
      border: "border-blue-200/80",
      dot: "bg-[#0F4C81]",
    };

  const productHref = product?.slug ? `/product/${product.slug}` : null;

  return (
    <article
      className={`ilmic-product-card group relative bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_20px_35px_-10px_rgba(15,76,129,0.18)] hover:-translate-y-1.5 hover:border-[#0F4C81]/35 transition-all duration-300 flex flex-col h-full min-w-0 ${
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

      {/* Top Accent Line on hover */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#0F4C81]/15 to-transparent group-hover:via-[#0F4C81] transition-all duration-500 shrink-0" />

      {/* Dedicated Image Wrapper with Studio Backdrop */}
      <div className="relative w-full border-b border-slate-100 shrink-0 overflow-hidden bg-gradient-to-b from-slate-50/90 via-slate-50/60 to-white">
        <ProductImage
          src={imageSrc}
          alt={title}
          aspectRatioClass="aspect-[4/3] h-[200px] sm:h-[220px]"
          paddingClass="p-6 sm:p-7"
          bgClass="bg-transparent"
          className="group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Top Floating Badge Row */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          {category ? (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-xs backdrop-blur-sm ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`} />
              {category}
            </span>
          ) : <span />}

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/95 text-slate-600 border border-slate-200/80 shadow-xs backdrop-blur-sm">
            <FiShield className="w-2.5 h-2.5 text-emerald-600" /> WHO-GMP
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="ilmic-product-card__content flex flex-col flex-1 p-5 sm:p-6 min-w-0">
        {/* Medicine Dosage Badges */}
        <div className="ilmic-product-card__badges flex flex-wrap items-center gap-1.5 mb-2.5">
          <span className="inline-flex items-center min-h-[22px] px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
            {dosageForm}
          </span>
          {strength ? (
            <span className="inline-flex items-center min-h-[22px] px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0F4C81] border border-blue-100/80 text-[10px] font-bold uppercase tracking-wider">
              {strength}
            </span>
          ) : null}
        </div>

        {/* Product Title */}
        <h3 className="ilmic-product-card__title font-extrabold text-slate-900 text-base sm:text-lg leading-snug group-hover:text-[#0F4C81] transition-colors break-words line-clamp-1 min-h-[1.75rem] mb-1">
          {title}
        </h3>

        {/* Manufacturer */}
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
          <span className="truncate">{manufacturer}</span>
        </p>

        {/* Active Composition Box (Structured, Human-designed) */}
        <div className="bg-[#F8FAFC] border border-slate-200/70 rounded-xl p-3 my-2 flex-1 min-h-[4.5rem] flex flex-col justify-center">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-0.5">
            Active Composition
          </span>
          <p className="ilmic-product-card__composition text-slate-700 font-medium leading-relaxed text-xs break-words line-clamp-2">
            {composition || "Pharmaceutical grade specialty formulation"}
          </p>
        </div>

        {/* Sourcing & Trust Strip */}
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 pt-2 pb-3.5 border-t border-slate-100/90 mt-1">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full text-[10px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Pan-India & Export Ready
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Bulk Orders
          </span>
        </div>

        {/* Action Buttons */}
        <div className="ilmic-product-card__actions relative z-20 flex items-center gap-2 mt-auto pt-3 border-t border-slate-100">
          {onEnquire && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEnquire(product);
              }}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-[#0F4C81] to-[#165a96] hover:from-[#0d3b66] hover:to-[#124d80] text-white text-xs font-bold uppercase tracking-wider shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex-1 shrink-0"
            >
              <FiMessageSquare className="w-3.5 h-3.5 shrink-0" /> Send Enquiry
            </button>
          )}
          {productHref && (
            <Link
              href={productHref}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-[#0F4C81] text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shrink-0 relative z-20"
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
