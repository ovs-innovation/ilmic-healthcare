import { useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, Keyboard, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import IlmicProductCard from "@components/product/IlmicProductCard";

const HeroProducts = ({ products = [], onEnquire }) => {
  const [swiperInstance, setSwiperInstance] = useState(null);
  const [carouselLocked, setCarouselLocked] = useState(products.length <= 1);

  const syncCarouselState = useCallback((swiper) => {
    if (!swiper) return;
    const locked =
      Boolean(swiper.isLocked) || (swiper.snapGrid?.length ?? 0) <= 1;
    setCarouselLocked(locked);
  }, []);

  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
    <section
      className="relative py-14 sm:py-16 lg:py-20 bg-gradient-to-b from-white via-[#F6FAFE] to-white border-b border-[#E6EFF8] overflow-x-clip"
      id="hero-products"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Centred Section Heading matching Product Categories */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F2FA] text-[#0B2948] text-xs font-extrabold uppercase tracking-[0.18em] mb-3 border border-[#D5E5F2] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#14599B]" />
            Featured Products
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold text-[#0B2948] tracking-tight leading-tight">
            Our <span className="text-[#14599B]">Hero Products</span>
          </h2>

          <p className="text-sm sm:text-[15px] text-[#5A7394] mt-3 max-w-xl mx-auto leading-relaxed">
            Quality pharmaceutical products in our own brands — oncology, general pharma &amp; health supplements.
          </p>
        </motion.div>

        {/* Product Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="ilmic-hero-products-carousel relative"
        >
          <Swiper
            modules={[Pagination, Autoplay, Keyboard, A11y]}
            onSwiper={(swiper) => {
              setSwiperInstance(swiper);
              syncCarouselState(swiper);
            }}
            onSlideChange={syncCarouselState}
            onBreakpoint={syncCarouselState}
            onResize={syncCarouselState}
            onLock={syncCarouselState}
            onUnlock={syncCarouselState}
            spaceBetween={16}
            slidesPerView={1}
            speed={550}
            rewind={products.length > 1}
            watchOverflow={true}
            keyboard={{ enabled: true, onlyInViewport: true }}
            autoplay={
              products.length > 1
                ? {
                    delay: 5000,
                    disableOnInteraction: true,
                    pauseOnMouseEnter: true,
                  }
                : false
            }
            pagination={{
              el: "#ilmic-hero-products-pagination",
              clickable: true,
            }}
            breakpoints={{
              640: {
                slidesPerView: 2,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
              1280: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
            }}
            className="!relative !inset-auto !h-auto !pt-3 !pb-8"
          >
            {products.map((prod) => (
              <SwiperSlide key={prod._id || prod.slug} className="!h-auto flex">
                <div className="w-full flex-1 flex flex-col">
                  <IlmicProductCard
                    product={prod}
                    onEnquire={onEnquire}
                    layout="tile"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Carousel Controls: Prev Arrow, Brand Pagination Dots, Next Arrow */}
          <div
            className={
              carouselLocked
                ? "hidden"
                : "flex items-center justify-center gap-3.5 sm:gap-4 mt-1"
            }
          >
            <button
              type="button"
              onClick={() => swiperInstance?.slidePrev()}
              className="w-10 h-10 rounded-full bg-white border border-[#D5E5F2] hover:border-[#14599B] text-[#0B2948] hover:text-white hover:bg-[#14599B] flex items-center justify-center shadow-sm hover:shadow transition-all duration-200 cursor-pointer shrink-0"
              aria-label="Previous featured products"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>

            <div
              id="ilmic-hero-products-pagination"
              className="min-h-[16px]"
            />

            <button
              type="button"
              onClick={() => swiperInstance?.slideNext()}
              className="w-10 h-10 rounded-full bg-white border border-[#D5E5F2] hover:border-[#14599B] text-[#0B2948] hover:text-white hover:bg-[#14599B] flex items-center justify-center shadow-sm hover:shadow transition-all duration-200 cursor-pointer shrink-0"
              aria-label="Next featured products"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* View All Products CTA */}
        <div className="text-center mt-8 sm:mt-9">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-8 rounded-xl bg-[#14599B] hover:bg-[#0B2948] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.08em] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <span>View All Products</span>
            <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroProducts;
