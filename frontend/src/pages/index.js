import { useState } from "react";
import Link from "next/link";
import Head from "next/head";
import Layout from "@layout/Layout";
import ProductServices from "@services/ProductServices";
import ServiceServices from "@services/ServiceServices";
import ProductEnquiryModal from "@components/modal/ProductEnquiryModal";
import TourismHero from "@components/tourism/TourismHero";
import HeroFeatureBar from "@components/tourism/HeroFeatureBar";
import HeroProducts from "@components/tourism/HeroProducts";
import TourismServices from "@components/tourism/TourismServices";
import TreatmentCategories from "@components/tourism/TreatmentCategories";
import TreatmentPackages from "@components/tourism/TreatmentPackages";
import WhyChooseUs from "@components/tourism/WhyChooseUs";
import ilmicDefaults, { tourismServicesFallback } from "@utils/ilmicDefaults";
import { useIlmicSettings } from "@context/IlmicSettingsContext";
import { FiSend } from "react-icons/fi";

const getTitle = (obj) => {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj.en || Object.values(obj)[0] || "";
};

const Home = ({ heroProducts = [], moreProducts = [], services = [] }) => {
  const { settings } = useIlmicSettings();
  const heroSlides =
    settings?.hero?.slides?.length > 0
      ? settings.hero.slides
      : ilmicDefaults.hero.slides;
  const heroFeatures = settings?.hero?.features || ilmicDefaults.hero.features;
  const categories = settings?.popularCategories?.items || ilmicDefaults.popularCategories.items;
  const displayServices = services?.length ? services : tourismServicesFallback;

  const displayHero = Array.isArray(heroProducts) ? heroProducts : [];
  const displayMore = Array.isArray(moreProducts) ? moreProducts : [];

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [genericEnquiryOpen, setGenericEnquiryOpen] = useState(false);

  const handleEnquire = (product) => {
    setSelectedProduct(product);
    setEnquiryModalOpen(true);
  };

  const generalPlaceholder = {
    _id: "general",
    name: "Product Enquiry",
    shortDescription: "Enquire about oncology, general pharma, or surgical products from ILMIC Health Care.",
  };

  return (
    <Layout title={settings?.seo?.title} description={settings?.seo?.description}>
      <TourismHero
        slides={heroSlides}
        showcaseProducts={[...displayHero, ...displayMore]}
        ctaPrimary={settings?.hero?.ctaPrimary}
        ctaSecondary={settings?.hero?.ctaSecondary}
        onEnquiry={() => setGenericEnquiryOpen(true)}
        phone={settings?.hero?.phone}
        phone2={settings?.hero?.phone2}
      />

      <HeroFeatureBar features={heroFeatures} />

      <TreatmentCategories items={categories} title={settings?.popularCategories?.title} />

      {displayHero.length > 0 && (
        <HeroProducts products={displayHero} onEnquire={handleEnquire} />
      )}

      {displayMore.length > 0 && (
        <TreatmentPackages
          products={displayMore}
          onEnquire={handleEnquire}
          title="More Products"
        />
      )}

      <TourismServices services={displayServices} title="Our Services" />

      <WhyChooseUs />

      {selectedProduct && (
        <ProductEnquiryModal modalOpen={enquiryModalOpen} setModalOpen={setEnquiryModalOpen} product={selectedProduct} />
      )}
      <ProductEnquiryModal modalOpen={genericEnquiryOpen} setModalOpen={setGenericEnquiryOpen} product={generalPlaceholder} />
    </Layout>
  );
};

const withTimeout = (promise, ms = 4000) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Homepage data timeout")), ms)
    ),
  ]);

export const getServerSideProps = async () => {
  const [heroResult, moreResult, servicesResult] = await Promise.allSettled([
    withTimeout(ProductServices.getHeroProducts(), 4000),
    withTimeout(ProductServices.getMoreProducts(), 4000),
    withTimeout(ServiceServices.getShowingServices(), 4000),
  ]);

  const heroRes = heroResult.status === "fulfilled" ? heroResult.value : null;
  const moreRes = moreResult.status === "fulfilled" ? moreResult.value : null;
  const servicesRes = servicesResult.status === "fulfilled" ? servicesResult.value : null;

  return {
    props: {
      heroProducts: Array.isArray(heroRes) ? heroRes : (heroRes?.products || []),
      moreProducts: Array.isArray(moreRes) ? moreRes : (moreRes?.products || []),
      services: Array.isArray(servicesRes) ? servicesRes : [],
    },
  };
};

export default Home;
