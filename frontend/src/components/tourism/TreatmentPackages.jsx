import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiChevronDown, FiChevronUp } from "react-icons/fi";
import IlmicProductCard from "@components/product/IlmicProductCard";

const INITIAL_VISIBLE_COUNT = 6;

const getCategoryLabel = (product) => {
  const cat = product?.category;
  if (!cat) return "";
  if (typeof cat === "string") return cat.trim();
  const name = cat?.name;
  if (typeof name === "string") return name.trim();
  if (name && typeof name === "object") {
    return String(name.en || Object.values(name)[0] || "").trim();
  }
  return "";
};

const renderHighlightedHeading = (title) => {
  const parts = String(title || "More Products").trim().split(/\s+/);
  if (parts.length <= 1) {
    return <span className="text-[#14599B]">{parts[0]}</span>;
  }
  const lastWord = parts.pop();
  return (
    <>
      {parts.join(" ")} <span className="text-[#14599B]">{lastWord}</span>
    </>
  );
};

const TreatmentPackages = ({ products = [], onEnquire, title = "More Products" }) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [showAll, setShowAll] = useState(false);

  const categoryTabs = useMemo(() => {
    if (!Array.isArray(products)) return [];
    const counts = new Map();
    products.forEach((prod) => {
      const label = getCategoryLabel(prod);
      if (label) {
        counts.set(label, (counts.get(label) || 0) + 1);
      }
    });
    return Array.from(counts.entries()).map(([label, count]) => ({
      label,
      count,
    }));
  }, [products]);

  const effectiveCategory =
    activeCategory === "All" ||
    categoryTabs.some((tab) => tab.label === activeCategory)
      ? activeCategory
      : "All";

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    if (effectiveCategory === "All") return products;
    return products.filter(
      (prod) => getCategoryLabel(prod) === effectiveCategory
    );
  }, [products, effectiveCategory]);

  const hasMoreToShow = filteredProducts.length > INITIAL_VISIBLE_COUNT;
  const visibleProducts =
    showAll || !hasMoreToShow
      ? filteredProducts
      : filteredProducts.slice(0, INITIAL_VISIBLE_COUNT);

  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  const handleSelectCategory = (category) => {
    setActiveCategory(category);
    setShowAll(false);
  };

  return (
    <section
      id="more-products"
      className="relative py-14 sm:py-16 lg:py-20 bg-gradient-to-b from-[#F4F8FD] via-[#F9FBFE] to-[#F3F8FD] border-b border-[#E2EDF8] overflow-x-clip"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Editorial Left-Right Split Header (differentiated from centred Hero Products header) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-6 mb-6 border-b border-[#DCE8F4]"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#14599B] mb-2">
              <span className="w-5 h-[2px] bg-[#14599B] rounded-full" />
              <span>Product Range</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold text-[#0B2948] tracking-tight leading-tight">
              {renderHighlightedHeading(title)}
            </h2>

            <p className="text-sm sm:text-[15px] text-[#5A7394] mt-2 leading-relaxed">
              WHO-GMP certified formulations across oncology, critical care, and general pharma — ready for institutional supply and export.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-white hover:bg-[#14599B] border border-[#C7DDF2] hover:border-[#14599B] text-[#0B2948] hover:text-white text-xs font-bold uppercase tracking-[0.07em] shadow-sm transition-all duration-200 shrink-0 self-start md:self-auto group"
          >
            <span>Full Catalogue</span>
            <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {/* Interactive Category Filter Tabs */}
        {categoryTabs.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter more products by category"
            className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-7 sm:mb-8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveCategory === "All"}
              onClick={() => handleSelectCategory("All")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.06em] border transition-all duration-200 cursor-pointer ${
                effectiveCategory === "All"
                  ? "bg-[#14599B] text-white border-[#14599B] shadow-sm"
                  : "bg-white text-[#0B2948] border-[#D5E5F2] hover:border-[#14599B] hover:text-[#14599B]"
              }`}
            >
              <span>All Products</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                  effectiveCategory === "All"
                    ? "bg-white/20 text-white"
                    : "bg-[#EBF4FA] text-[#14599B]"
                }`}
              >
                {products.length}
              </span>
            </button>

            {categoryTabs.map((tab) => {
              const isActive = effectiveCategory === tab.label;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(tab.label)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.06em] border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#14599B] text-white border-[#14599B] shadow-sm"
                      : "bg-white text-[#0B2948] border-[#D5E5F2] hover:border-[#14599B] hover:text-[#14599B]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#EBF4FA] text-[#14599B]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Horizontal B2B Catalogue Grid */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch"
        >
          {visibleProducts.map((prod) => (
            <IlmicProductCard
              key={prod._id || prod.slug}
              product={prod}
              onEnquire={onEnquire}
              layout="compact"
            />
          ))}
        </motion.div>

        {/* Smart Expand Toggle + Bulk Quote Pathway */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3">
          {hasMoreToShow && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-white hover:bg-[#F3F8FD] border border-[#C7DDF2] hover:border-[#14599B] text-[#0B2948] hover:text-[#14599B] text-xs font-bold uppercase tracking-[0.07em] shadow-sm transition-all duration-200 cursor-pointer"
            >
              <span>
                {showAll
                  ? "Show Fewer Formulations"
                  : `Show All ${filteredProducts.length} Products`}
              </span>
              {showAll ? (
                <FiChevronUp className="w-4 h-4" />
              ) : (
                <FiChevronDown className="w-4 h-4" />
              )}
            </button>
          )}

          <Link
            href="/request-a-quote"
            className="inline-flex items-center justify-center gap-2 h-11 px-7 rounded-xl bg-[#14599B] hover:bg-[#0B2948] text-white text-xs font-bold uppercase tracking-[0.08em] shadow-sm hover:shadow-md transition-all duration-200 group"
          >
            <span>Request Custom Bulk Quote</span>
            <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TreatmentPackages;
