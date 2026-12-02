import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const CATEGORY_DATA = [
  {
    id: "oncology",
    name: "Oncology",
    badge: "Specialty Care",
    category: "Oncology",
    href: "/products?category=Oncology",
    image: "/visuals/oncology.png",
    alt: "Oncology pharmaceutical products, vials, and cancer treatment medications",
    description:
      "Explore our oncology portfolio and send enquiries for product availability and bulk supply.",
    cta: "Browse Oncology Products",
  },
  {
    id: "general-pharma",
    name: "General Pharma",
    badge: "Essential Medicine",
    category: "General Pharma",
    href: "/products?category=General%20Pharma",
    image: "/visuals/general_pharma.png",
    alt: "General pharmaceutical medicines, tablets, capsules, and packaging",
    description:
      "Explore our general pharmaceutical range and connect with us for pricing and bulk supply enquiries.",
    cta: "Browse General Pharma",
  },
  {
    id: "surgical",
    name: "Surgical",
    badge: "Hospital Supplies",
    category: "Surgical",
    href: "/products?category=Surgical",
    image: "/visuals/surgical.png",
    alt: "Stainless steel surgical instruments, hospital kits, and supplies",
    description:
      "Explore our surgical instruments and hospital product range for healthcare supply requirements.",
    cta: "Browse Surgical Products",
  },
];

const TreatmentCategories = ({ items, title = "Product Categories" }) => {
  const displayCategories = CATEGORY_DATA.map((def) => {
    const match = items?.find?.(
      (item) =>
        String(item.name || item.category || "").toLowerCase() ===
        def.name.toLowerCase()
    );
    return {
      ...def,
      ...(match?.category ? { category: match.category } : {}),
      href: `/products?category=${encodeURIComponent(
        match?.category || def.category
      )}`,
    };
  });

  return (
    <section className="relative py-14 sm:py-16 lg:py-20 bg-gradient-to-b from-[#F9FBFE] via-[#F3F8FD] to-white border-t border-b border-[#E8F2FA] overflow-x-clip">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Centred Section Heading with understated editorial eyebrow */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 lg:mb-14">
          <div className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#14599B] mb-2.5">
            <span className="w-6 h-[1.5px] bg-[#14599B]/40 rounded-full" />
            <span>Product Categories</span>
            <span className="w-6 h-[1.5px] bg-[#14599B]/40 rounded-full" />
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold text-[#0B2948] tracking-tight leading-tight">
            Core Product <span className="text-[#14599B]">Categories</span>
          </h2>

          <p className="text-sm sm:text-[15px] text-[#5A7394] mt-3 max-w-xl mx-auto leading-relaxed">
            Explore our core categories and send an enquiry for bulk orders and export requirements.
          </p>
        </div>

        {/* 3 Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {displayCategories.map((cat, index) => (
            <Link
              key={cat.id}
              href={cat.href}
              className={`group relative rounded-2xl border border-[#DCE8F4] bg-white p-4 sm:p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#14599B]/55 hover:shadow-[0_16px_34px_-8px_rgba(20,89,155,0.14)] shadow-[0_2px_14px_-2px_rgba(11,41,72,0.05)] flex flex-col justify-between overflow-hidden ${
                index === 2
                  ? "md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto lg:max-w-none md:w-full"
                  : ""
              }`}
            >
              <div className="flex flex-row items-stretch gap-4 sm:gap-5 flex-1">
                {/* Framed Image Showcase */}
                <div className="w-[115px] sm:w-[130px] lg:w-[120px] xl:w-[136px] min-h-[140px] sm:min-h-[156px] rounded-xl bg-gradient-to-br from-[#F5F9FD] to-[#EBF3FB] border border-[#E2EDF8] p-2.5 flex items-center justify-center shrink-0 relative overflow-hidden group-hover:border-[#14599B]/35 transition-colors duration-300">
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    className="w-full h-full max-h-[130px] sm:max-h-[146px] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05] relative z-10"
                  />
                </div>

                {/* Structured Content Area */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EBF4FA] text-[#14599B] border border-[#D7E8F7] text-[10px] font-bold uppercase tracking-[0.07em] mb-2">
                      {cat.badge}
                    </span>

                    <h3 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#0B2948] group-hover:text-[#14599B] transition-colors leading-snug">
                      {cat.name}
                    </h3>

                    <p className="text-[12.5px] sm:text-[13px] text-[#5A7394] mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {/* Single Clean Interactive CTA */}
                  <div className="mt-3 pt-3 border-t border-[#F0F5FA] flex items-center justify-between gap-2">
                    <span className="text-[11.5px] sm:text-[12.5px] font-extrabold text-[#14599B] group-hover:text-[#0B2948] transition-colors truncate">
                      {cat.cta}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-[#F3F8FD] border border-[#D8E7F5] text-[#14599B] flex items-center justify-center group-hover:bg-[#14599B] group-hover:border-[#14599B] group-hover:text-white transition-all duration-200 shrink-0">
                      <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TreatmentCategories;
