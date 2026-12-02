import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";

const HOME_SERVICES = [
  {
    slug: "medical-tourism",
    code: "01",
    name: "Medical Tourism",
    description:
      "Complete medical tourism services for international patients in India.",
    image: "/visuals/service_medical_tourism.png",
    objectPos: "object-[center_28%]",
    group: "Medical Tourism",
    highlights: [
      "Medical visa & hospital coordination",
      "Arrival transfer & clinical follow-up",
    ],
  },
  {
    slug: "hospital-management",
    code: "02",
    name: "Hospital Management",
    description:
      "Managing 50+ hospitals abroad with effective on-ground support.",
    image: "/visuals/service_hospital_management.png",
    objectPos: "object-[center_20%]",
    group: "Hospital",
    highlights: [
      "Managing 50+ partner hospitals abroad",
      "Clinical staffing, SOPs & supply systems",
    ],
  },
  {
    slug: "pharmaceutical-export",
    code: "03",
    name: "Pharmaceutical Export",
    description:
      "Export of oncology and general pharma medicines to Dubai, Africa, CIS, and other international markets.",
    image: "/visuals/service_pharma_export.png",
    objectPos: "object-center",
    group: "Export",
    highlights: [
      "WHO-GMP compliant formulations",
      "Dubai, Africa & CIS export logistics",
    ],
  },
  {
    slug: "hospital-accessories-supply",
    code: "04",
    name: "Hospital Accessories Supply",
    description:
      "Supplier of all types of hospital accessories, surgical instruments, and medical products.",
    image: "/visuals/service_hospital_accessories.png",
    objectPos: "object-center",
    group: "Surgical",
    highlights: [
      "CE & ISO certified medical OEMs",
      "Surgical instruments & ward equipment",
    ],
  },
  {
    slug: "international-medical-conferences",
    code: "05",
    name: "International Medical Conferences",
    description:
      "Conducting international medical conferences, workshops, and professional training programs.",
    image: "/visuals/medical_conferences.png",
    objectPos: "object-[center_28%]",
    group: "Training",
    highlights: [
      "Global medical forums & panels",
      "Specialist workshops & CME training",
    ],
  },
];

const renderHighlightedHeading = (title) => {
  const parts = String(title || "Our Services").trim().split(/\s+/);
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

const TourismServices = ({ services, title = "Our Services" }) => {
  const getTitle = (obj) => {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj.en || Object.values(obj)[0] || "";
  };

  const featuredServices = HOME_SERVICES.slice(0, 2);
  const coreServices = HOME_SERVICES.slice(2);

  return (
    <section
      className="relative py-14 sm:py-16 lg:py-20 bg-white border-b border-[#E6EFF8] overflow-x-clip"
      id="services"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Centred Section Header consistent with Product Categories & Product Sections */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F2FA] text-[#0B2948] text-xs font-extrabold uppercase tracking-[0.18em] mb-3 border border-[#D5E5F2] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#14599B]" />
            What We Do
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold text-[#0B2948] tracking-tight leading-tight">
            {renderHighlightedHeading(title)}
          </h2>

          <p className="text-sm sm:text-[15px] text-[#5A7394] mt-3 max-w-2xl mx-auto leading-relaxed">
            Enquiry-based supply and services — pharma export, hospital management support, and medical tourism assistance.
          </p>
        </motion.div>

        {/* Top Row: 2 Wide Horizontal Service Showcase Cards */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mb-5 sm:mb-6"
        >
          {featuredServices.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group bg-white rounded-[18px] border border-[#D8E7F5] shadow-[0_2px_14px_-2px_rgba(11,41,72,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(20,89,155,0.14)] hover:-translate-y-1 hover:border-[#14599B]/55 transition-all duration-300 ease-out overflow-hidden flex flex-col sm:flex-row items-stretch"
            >
              {/* Left Photographic Stage */}
              <div className="sm:w-[44%] h-52 sm:h-auto sm:min-h-[260px] bg-[#F4F8FD] border-b sm:border-b-0 sm:border-r border-[#E4EFF9] relative overflow-hidden shrink-0">
                <img
                  src={service.image}
                  alt={service.name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${service.objectPos} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                />
              </div>

              {/* Right Content Panel */}
              <div className="sm:w-[56%] p-5 sm:p-6 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EBF4FA] text-[#14599B] border border-[#D5E5F2] text-[10px] font-bold uppercase tracking-[0.08em]">
                      {service.group}
                    </span>
                    <span className="text-[11px] font-bold text-[#94AFC9] tabular-nums tracking-wider">
                      {service.code}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-[19px] font-extrabold text-[#0B2948] group-hover:text-[#14599B] transition-colors leading-snug mb-2">
                    {getTitle(service.name)}
                  </h3>

                  <p className="text-xs sm:text-[13.5px] text-[#5A7394] leading-relaxed">
                    {getTitle(service.description)}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#EDF4FA]">
                  <ul className="space-y-1.5 mb-4">
                    {service.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-[11.5px] font-semibold text-[#1E293B]"
                      >
                        <FiCheckCircle className="w-3.5 h-3.5 text-[#14599B] shrink-0" />
                        <span className="truncate">{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F1F6FC]">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#14599B] group-hover:text-[#0B2948] transition-colors">
                      Explore Service
                    </span>
                    <span className="w-7 h-7 rounded-full bg-[#F3F8FD] border border-[#D8E7F5] text-[#14599B] group-hover:bg-[#14599B] group-hover:border-[#14599B] group-hover:text-white flex items-center justify-center transition-all duration-200">
                      <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </motion.div>

        {/* Bottom Row: 3 Balanced Vertical Service Cards (5th card adapts horizontally on tablet) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch"
        >
          {coreServices.map((service, idx) => {
            const isThird = idx === 2;
            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className={`group bg-white rounded-[18px] border border-[#D8E7F5] shadow-[0_2px_14px_-2px_rgba(11,41,72,0.05)] hover:shadow-[0_16px_32px_-8px_rgba(20,89,155,0.14)] hover:-translate-y-1 hover:border-[#14599B]/55 transition-all duration-300 ease-out overflow-hidden flex flex-col ${
                  isThird ? "md:col-span-2 md:flex-row lg:col-span-1 lg:flex-col" : ""
                }`}
              >
                {/* Photographic Top Frame */}
                <div
                  className={`bg-[#F4F8FD] border-b border-[#E4EFF9] relative overflow-hidden shrink-0 ${
                    isThird
                      ? "h-48 sm:h-52 md:w-[44%] md:h-auto md:min-h-[240px] md:border-b-0 md:border-r lg:w-full lg:h-[205px] lg:min-h-0 lg:border-r-0 lg:border-b"
                      : "w-full h-48 sm:h-[205px]"
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className={`w-full h-full object-cover ${service.objectPos} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                  />
                </div>

                {/* Card Body */}
                <div
                  className={`p-5 sm:p-6 flex flex-col justify-between flex-1 min-w-0 ${
                    isThird ? "md:w-[56%] lg:w-full" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EBF4FA] text-[#14599B] border border-[#D5E5F2] text-[10px] font-bold uppercase tracking-[0.08em]">
                        {service.group}
                      </span>
                      <span className="text-[11px] font-bold text-[#94AFC9] tabular-nums tracking-wider">
                        {service.code}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-[18px] font-extrabold text-[#0B2948] group-hover:text-[#14599B] transition-colors leading-snug mb-2">
                      {getTitle(service.name)}
                    </h3>

                    <p className="text-xs sm:text-[13px] text-[#5A7394] leading-relaxed">
                      {getTitle(service.description)}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#EDF4FA]">
                    <ul className="space-y-1.5 mb-4">
                      {service.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-center gap-2 text-[11.5px] font-semibold text-[#1E293B]"
                        >
                          <FiCheckCircle className="w-3.5 h-3.5 text-[#14599B] shrink-0" />
                          <span className="truncate">{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F6FC]">
                      <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#14599B] group-hover:text-[#0B2948] transition-colors">
                        Explore Service
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#F3F8FD] border border-[#D8E7F5] text-[#14599B] group-hover:bg-[#14599B] group-hover:border-[#14599B] group-hover:text-white flex items-center justify-center transition-all duration-200">
                        <FiArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </motion.div>

        {/* View All Services CTA */}
        <div className="text-center mt-10 sm:mt-12">
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-8 rounded-xl bg-[#14599B] hover:bg-[#0B2948] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.08em] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <span>View All Services</span>
            <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TourismServices;
