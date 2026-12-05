import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import SettingServices from "@services/SettingServices";
import ilmicDefaults from "@utils/ilmicDefaults";

const IlmicSettingsContext = createContext({
  settings: ilmicDefaults,
  loading: true,
});

const cleanGlobalSupplyCopy = (text) => {
  if (typeof text !== "string") return text;
  return text
    .replace(/Pan[\s-]*India Distribution/gi, "Global Supply")
    .replace(/Pan[\s-]*India\s*&\s*Global Reach/gi, "Global Supply & Reach")
    .replace(
      /Supplying nationwide across India and exporting worldwide\.?/gi,
      "Supplying pharmaceuticals and healthcare solutions worldwide."
    )
    .replace(/Pan[\s-]*India\s+(Delivery|Supply)/gi, "Global Supply")
    .replace(/All India Delivery/gi, "Global Supply")
    .replace(/Pan[\s-]*India/gi, "Global Supply");
};

const sanitizeSlides = (slides) =>
  Array.isArray(slides)
    ? slides.map((s) => ({
        ...s,
        tagline: cleanGlobalSupplyCopy(s?.tagline),
        titleLine1: cleanGlobalSupplyCopy(s?.titleLine1),
        titleHighlight: cleanGlobalSupplyCopy(s?.titleHighlight),
        titleLine2: cleanGlobalSupplyCopy(s?.titleLine2),
        titleText: cleanGlobalSupplyCopy(s?.titleText),
        subtitle: cleanGlobalSupplyCopy(s?.subtitle),
        cities: cleanGlobalSupplyCopy(s?.cities),
      }))
    : slides;

const sanitizeFeatures = (features) =>
  Array.isArray(features)
    ? features.map((f) => ({
        ...f,
        title: cleanGlobalSupplyCopy(f?.title),
        desc: cleanGlobalSupplyCopy(f?.desc),
      }))
    : features;

const mergeSettings = (remote, defaults) => {
  if (!remote || typeof remote !== "object") return defaults;

  const rawSlides =
    Array.isArray(remote.hero?.slides) &&
    remote.hero.slides.length > 0 &&
    !remote.hero.slides[0]?.titleLine2?.includes("2021") &&
    !remote.hero.slides[0]?.titleText?.includes("2021") &&
    !remote.hero.slides[0]?.titleLine2?.includes("20+ Years")
      ? remote.hero.slides
      : defaults.hero?.slides;

  const rawFeatures =
    Array.isArray(remote.hero?.features) && remote.hero.features.length > 0
      ? remote.hero.features
      : defaults.hero?.features;

  return {
    ...defaults,
    ...remote,
    seo: { ...defaults.seo, ...remote.seo },
    hero: {
      ...defaults.hero,
      ...remote.hero,
      ctaPrimary: { ...defaults.hero?.ctaPrimary, ...remote.hero?.ctaPrimary },
      ctaSecondary: { ...defaults.hero?.ctaSecondary, ...remote.hero?.ctaSecondary },
      slides: sanitizeSlides(rawSlides),
      features: sanitizeFeatures(rawFeatures),
    },
    footer: { ...defaults.footer, ...remote.footer },
    bottomCta: { ...defaults.bottomCta, ...remote.bottomCta },
    popularCategories: {
      ...defaults.popularCategories,
      ...remote.popularCategories,
      items:
        Array.isArray(remote.popularCategories?.items) &&
        remote.popularCategories.items.length > 0
          ? remote.popularCategories.items
          : defaults.popularCategories?.items,
    },
  };
};

export const IlmicSettingsProvider = ({ children, initialSettings }) => {
  const [settings, setSettings] = useState(
    mergeSettings(initialSettings, ilmicDefaults)
  );
  const [loading, setLoading] = useState(!initialSettings);

  useEffect(() => {
    if (initialSettings) {
      setSettings(mergeSettings(initialSettings, ilmicDefaults));
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const remote = await SettingServices.getIlmicHomepageSetting();
        if (active) setSettings(mergeSettings(remote, ilmicDefaults));
      } catch {
        if (active) setSettings(ilmicDefaults);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [initialSettings]);

  const value = useMemo(() => ({ settings, loading }), [settings, loading]);

  return (
    <IlmicSettingsContext.Provider value={value}>
      {children}
    </IlmicSettingsContext.Provider>
  );
};

export const useIlmicSettings = () => useContext(IlmicSettingsContext);

export default IlmicSettingsContext;
