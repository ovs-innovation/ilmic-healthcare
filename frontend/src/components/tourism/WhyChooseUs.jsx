import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiMapPin, FiShield } from "react-icons/fi";
import { whyChooseUs } from "@utils/ilmicDefaults";

const PILLAR_META = {
  "Oncology Specialist": {
    badge: "Own Brands",
    footerLabel: "Oncology Range",
    href: "/products?category=Oncology",
  },
  "Global Export Network": {
    badge: "Global Reach",
    footerLabel: "Export Services",
    href: "/services/pharmaceutical-export",
  },
  "50+ Hospitals Managed": {
    badge: "50+ Facilities",
    footerLabel: "Hospital Support",
    href: "/services/hospital-management",
  },
  "Since 2021": {
    badge: "Est. 2021",
    footerLabel: "Company Profile",
    href: "/about-us",
  },
};

const WhyChooseUs = () => (
  <section
    id="why-ilmic"
    className="relative py-14 sm:py-16 lg:pb-16 lg:pt-20 bg-gradient-to-b from-[#F4F8FD] via-[#F8FBFF] to-[#F3F8FD] overflow-x-clip"
  >
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
      {/* Centred Section Header with ruled editorial eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-4xl mx-auto mb-10 sm:mb-12"
      >
        <div className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#14599B] mb-2.5">
          <span className="w-6 h-[1.5px] bg-[#14599B]/40 rounded-full" />
          <span>Why ILMIC</span>
          <span className="w-6 h-[1.5px] bg-[#14599B]/40 rounded-full" />
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold text-[#0B2948] tracking-tight leading-tight">
          Why Partners Choose{" "}
          <span className="text-[#14599B] whitespace-nowrap">
            ILMIC Health Care
          </span>
        </h2>

        <p className="text-sm sm:text-[15px] text-[#5A7394] mt-3 max-w-2xl mx-auto leading-relaxed">
          Oncology, General Pharma &amp; Surgical products with export-focused support and international presence.
        </p>
      </motion.div>

      {/* 4 Core Trust Pillars */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 items-stretch"
      >
        {whyChooseUs.map((item) => {
          const meta = PILLAR_META[item.title] || {
            badge: "Verified",
            footerLabel: "Learn More",
            href: "/about-us",
          };

          return (
            <Link
              key={item.title}
              href={meta.href}
              className="group bg-white rounded-[18px] border border-[#D8E7F5] p-5 sm:p-6 shadow-[0_2px_14px_-2px_rgba(11,41,72,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(20,89,155,0.14)] hover:-translate-y-1 hover:border-[#14599B]/55 transition-all duration-300 ease-out flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-[#F4F8FD] border border-[#D5E5F2] group-hover:border-[#14599B]/40 p-1.5 flex items-center justify-center overflow-hidden shadow-sm transition-colors duration-200 shrink-0">
                    <img
                      src={item.visualSrc}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-contain rounded-lg transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F4F8FC] border border-[#DFECF7] text-[10px] font-bold uppercase tracking-[0.08em] text-[#0B2948]">
                    {meta.badge}
                  </span>
                </div>

                <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#0B2948] group-hover:text-[#14599B] transition-colors leading-snug mb-2">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-[13.5px] text-[#5A7394] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#EDF4FA] flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.06em]">
                <span className="text-[#14599B] group-hover:text-[#0B2948] transition-colors">
                  {meta.footerLabel}
                </span>
                <FiArrowRight className="w-3.5 h-3.5 text-[#14599B] transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </motion.div>

      {/* Bottom Institutional Partner Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 sm:mt-10 bg-white rounded-[20px] border border-[#D5E5F2] shadow-[0_6px_24px_-4px_rgba(11,41,72,0.06)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
      >
        <div className="space-y-2 flex-1 min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#14599B]">
            Institutional Supply &amp; Global Export
          </p>
          <h3 className="text-lg sm:text-[21px] font-extrabold text-[#0B2948] leading-snug">
            Direct Sourcing for Hospitals, Pharmacies &amp; Global Distributors
          </h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold text-[#5A7394]">
            <span className="inline-flex items-center gap-1.5">
              <FiMapPin className="w-3.5 h-3.5 text-[#14599B]" />
              New Delhi (India) &amp; Luanda (Angola)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiShield className="w-3.5 h-3.5 text-[#14599B]" />
              WHO-GMP Compliant Formulations
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/request-a-quote"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#14599B] hover:bg-[#0B2948] text-white text-xs font-bold uppercase tracking-[0.08em] shadow-sm hover:shadow-md transition-all duration-200"
          >
            <span>Request Bulk Quote</span>
          </Link>
          <Link
            href="/about-us"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#F3F8FD] hover:bg-[#E8F2FA] border border-[#C7DDF2] hover:border-[#14599B] text-[#0B2948] hover:text-[#14599B] text-xs font-bold uppercase tracking-[0.08em] transition-all duration-200 group"
          >
            <span>About Company</span>
            <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  </section>
);

export default WhyChooseUs;
