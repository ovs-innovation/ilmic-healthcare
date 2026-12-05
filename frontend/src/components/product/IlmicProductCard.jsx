import Link from "next/link";
import { FiArrowRight, FiGlobe, FiMessageSquare, FiPackage, FiShield } from "react-icons/fi";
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
    bg: "bg-[#E8F2FC]",
    text: "text-[#0B2948]",
    border: "border-[#C5DCF2]",
    dot: "bg-[#14599B]",
  },
  "General Pharma": {
    bg: "bg-white",
    text: "text-[#14599B]",
    border: "border-[#C7DDF2]",
    dot: "bg-[#14599B]",
  },
  Surgical: {
    bg: "bg-[#EFF4F9]",
    text: "text-[#0B2948]",
    border: "border-[#CBD9E7]",
    dot: "bg-[#0B2948]",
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
  const showWhoGmp = product?.whoGmp !== false;

  const imageSrc =
    product?.image && !Array.isArray(product.image)
      ? product.image
      : getProductImageSrc(product);

  const catStyle =
    CATEGORY_STYLES[category] || {
      bg: "bg-[#EBF4FA]",
      text: "text-[#14599B]",
      border: "border-[#C7DDF2]",
      dot: "bg-[#14599B]",
    };

  const productHref = product?.slug ? `/product/${product.slug}` : null;

  const renderBadgeRow = () => (
    <div className="flex items-center justify-between gap-2 min-h-[26px]">
      {category ? (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.07em] border shadow-sm ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`} />
          {category}
        </span>
      ) : (
        <span />
      )}

      {showWhoGmp && (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9.5px] font-bold uppercase tracking-[0.06em] bg-white text-[#0B2948] border border-[#D5E5F2] shadow-sm">
          <FiShield className="w-3 h-3 text-[#14599B] shrink-0" /> WHO-GMP
        </span>
      )}
    </div>
  );

  const renderActions = (compact = false) => {
    const bothActions = Boolean(onEnquire && productHref);

    return (
      <div
        className={`ilmic-product-card__actions relative z-20 ${
          compact
            ? "flex items-center gap-2"
            : bothActions
            ? "grid grid-cols-2 gap-2"
            : "flex items-center"
        }`}
      >
        {onEnquire && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEnquire(product);
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-xl bg-[#14599B] hover:bg-[#0B2948] text-white font-bold uppercase shadow-sm hover:shadow transition-all duration-200 cursor-pointer whitespace-nowrap min-w-0 ${
              compact
                ? "h-9 px-3 flex-1 text-[11px] tracking-[0.05em]"
                : `h-9 sm:h-10 px-2 text-[10px] sm:text-[10.5px] tracking-[0.02em] ${
                    bothActions ? "w-full" : "flex-1"
                  }`
            }`}
          >
            <FiMessageSquare className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">Send Enquiry</span>
          </button>
        )}
        {productHref && (
          <Link
            href={productHref}
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center justify-center gap-1 rounded-xl bg-white hover:bg-[#F3F8FD] border border-[#C7DDF2] hover:border-[#14599B] text-[#0B2948] hover:text-[#14599B] font-bold uppercase transition-all duration-200 cursor-pointer whitespace-nowrap group/details relative z-20 min-w-0 ${
              compact
                ? `h-9 px-3 text-[11px] tracking-[0.05em] ${
                    onEnquire ? "shrink-0" : "flex-1"
                  }`
                : `h-9 sm:h-10 px-2 text-[10px] sm:text-[10.5px] tracking-[0.02em] ${
                    bothActions ? "w-full" : "flex-1"
                  }`
            }`}
          >
            <span className="truncate">View Details</span>
            <FiArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 transition-transform duration-200 group-hover/details:translate-x-0.5" />
          </Link>
        )}
      </div>
    );
  };

  if (layout === "compact") {
    return (
      <article
        className={`ilmic-product-card group relative bg-white rounded-[18px] border border-[#D8E7F5] overflow-hidden shadow-[0_2px_12px_-2px_rgba(11,41,72,0.05)] hover:shadow-[0_14px_30px_-8px_rgba(20,89,155,0.14)] hover:-translate-y-0.5 hover:border-[#14599B]/55 transition-all duration-300 ease-out flex flex-col sm:flex-row w-full h-full min-w-0 ${
          productHref ? "cursor-pointer" : ""
        } ${className}`}
      >
        {productHref && (
          <Link
            href={productHref}
            className="absolute inset-0 z-10 rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14599B]"
            aria-label={`View details for ${title}`}
          />
        )}

        {/* Left Packaging Gallery Well */}
        <div className="sm:w-[205px] md:w-[220px] bg-gradient-to-b from-[#F4F8FD] to-[#F9FCFF] border-b sm:border-b-0 sm:border-r border-[#E4EFF9] p-3.5 shrink-0 flex items-center justify-center">
          <div className="w-full h-[175px] sm:h-full sm:min-h-[205px] rounded-xl bg-white border border-[#E1EDF8] p-2.5 flex items-center justify-center overflow-hidden shadow-[0_1px_4px_rgba(11,41,72,0.03)] group-hover:border-[#C5DDF2] transition-colors duration-300">
            <ProductImage
              src={imageSrc}
              alt={title}
              aspectRatioClass="h-full"
              paddingClass="p-0"
              bgClass="bg-transparent"
              wrapperClassName="w-full h-full"
              shrinkWrap
              className="group-hover:scale-[1.035] transition-transform duration-500 ease-out"
            />
          </div>
        </div>

        {/* Right Structured Specification Column */}
        <div className="ilmic-product-card__content flex-1 min-w-0 p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="mb-2.5">{renderBadgeRow()}</div>

            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155] text-[10px] font-bold uppercase tracking-wider">
                {dosageForm}
              </span>
              {strength ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#EBF4FA] text-[#14599B] border border-[#D5E5F2] text-[10px] font-bold uppercase tracking-wider">
                  {strength}
                </span>
              ) : null}
            </div>

            <h3 className="ilmic-product-card__title font-extrabold text-[#0B2948] text-base sm:text-[17px] leading-snug tracking-[-0.01em] group-hover:text-[#14599B] transition-colors break-words line-clamp-1">
              {title}
            </h3>

            <p className="text-[10.5px] font-semibold text-[#5A7394] uppercase tracking-[0.06em] mt-0.5 mb-2.5 truncate">
              {manufacturer}
            </p>

            <div className="bg-[#F5F9FD] border border-[#E1ECF7] rounded-xl px-3 py-2 mb-3">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#5A7394] block mb-0.5">
                Active Composition
              </span>
              <p className="ilmic-product-card__composition text-[#1E293B] font-medium leading-relaxed text-xs break-words line-clamp-2">
                {composition || "Pharmaceutical grade specialty formulation"}
              </p>
            </div>
          </div>

          <div className="mt-auto pt-2.5 border-t border-[#EDF4FA] flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#0B2948] truncate">
                <FiGlobe className="w-3 h-3 text-[#14599B] shrink-0" />
                <span className="truncate">Global Supply</span>
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-[#14599B] uppercase tracking-wider shrink-0">
                <FiPackage className="w-3 h-3 shrink-0" />
                <span>Bulk Orders</span>
              </span>
            </div>

            {renderActions(true)}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`ilmic-product-card group relative bg-white rounded-[18px] border border-[#D8E7F5] overflow-hidden shadow-[0_2px_12px_-2px_rgba(11,41,72,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(20,89,155,0.15)] hover:-translate-y-1 hover:border-[#14599B]/55 transition-all duration-300 ease-out flex flex-col w-full h-full min-w-0 ${
        productHref ? "cursor-pointer" : ""
      } ${className}`}
    >
      {productHref && (
        <Link
          href={productHref}
          className="absolute inset-0 z-10 rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14599B]"
          aria-label={`View details for ${title}`}
        />
      )}

      {/* Top Showcase Stage: Badges Header + Framed Gallery Well */}
      <div className="bg-gradient-to-b from-[#F4F8FD] to-[#F9FCFF] border-b border-[#E4EFF9] px-4 pt-3.5 pb-4 shrink-0">
        <div className="mb-2.5">{renderBadgeRow()}</div>

        {/* Crisp Framed White Packaging Well */}
        <div className="w-full h-[188px] sm:h-[204px] rounded-xl bg-white border border-[#E1EDF8] p-2.5 sm:p-3 flex items-center justify-center overflow-hidden shadow-[0_1px_4px_rgba(11,41,72,0.03)] group-hover:border-[#C5DDF2] transition-colors duration-300">
          <ProductImage
            src={imageSrc}
            alt={title}
            aspectRatioClass="h-full"
            paddingClass="p-0"
            bgClass="bg-transparent"
            wrapperClassName="w-full h-full"
            shrinkWrap
            className="group-hover:scale-[1.035] transition-transform duration-500 ease-out"
          />
        </div>
      </div>

      {/* Product Specification Content */}
      <div className="ilmic-product-card__content flex flex-col flex-1 p-4 xl:p-5 min-w-0">
        {/* Dosage Form & Strength */}
        <div className="ilmic-product-card__badges flex flex-wrap items-center gap-1.5 min-h-[24px] mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold uppercase tracking-wider">
            {dosageForm}
          </span>
          {strength ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EBF4FA] text-[#14599B] border border-[#D5E5F2] text-[10.5px] font-bold uppercase tracking-wider">
              {strength}
            </span>
          ) : null}
        </div>

        {/* Product Name */}
        <h3 className="ilmic-product-card__title font-extrabold text-[#0B2948] text-base sm:text-[17.5px] leading-snug tracking-[-0.01em] group-hover:text-[#14599B] transition-colors break-words line-clamp-1 mb-0.5">
          {title}
        </h3>

        {/* Manufacturer Attribution */}
        <p className="text-[11px] font-semibold text-[#5A7394] uppercase tracking-[0.06em] mb-3 truncate">
          {manufacturer}
        </p>

        {/* Active Composition Information Panel */}
        <div className="bg-[#F5F9FD] border border-[#E1ECF7] rounded-xl px-3.5 py-2.5 mb-3.5 flex-1 min-h-[4.25rem] flex flex-col justify-center">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#5A7394] block mb-0.5">
            Active Composition
          </span>
          <p className="ilmic-product-card__composition text-[#1E293B] font-medium leading-relaxed text-xs sm:text-[12.5px] break-words line-clamp-2">
            {composition || "Pharmaceutical grade specialty formulation"}
          </p>
        </div>

        {/* Footer Strip: Availability & Action Buttons */}
        <div className="mt-auto pt-3 border-t border-[#EDF4FA] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F3F8FD] border border-[#DCEAF6] text-[10px] font-semibold text-[#0B2948] whitespace-nowrap min-w-0">
              <FiGlobe className="w-3 h-3 text-[#14599B] shrink-0" />
              <span className="truncate">Global Supply</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-[#D5E5F2] text-[9.5px] font-bold text-[#14599B] uppercase tracking-wider whitespace-nowrap shrink-0">
              <FiPackage className="w-3 h-3 text-[#14599B] shrink-0" />
              <span>Bulk Orders</span>
            </span>
          </div>

          {renderActions(false)}
        </div>
      </div>
    </article>
  );
};

export default IlmicProductCard;
