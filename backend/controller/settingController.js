//models
const Setting = require("../models/Setting");
const mongoose = require("mongoose");

//global setting controller
const addGlobalSetting = async (req, res) => {
  try {
    const newGlobalSetting = new Setting(req.body);
    await newGlobalSetting.save();
    res.send({
      message: "Global Setting Added Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const LEGACY_CURRENCIES = new Set(["$", "€", "£", "USD", "EUR", "GBP", "Dollar", "Euro", "Pound"]);

const getGlobalSetting = async (req, res) => {
  try {
    // console.log("getGlobalSetting");

    const globalSetting = await Setting.findOne({ name: "globalSetting" });
    if (!globalSetting) {
      return res.status(200).send({});
    }
    const setting = { ...globalSetting.setting };
    if (!setting.default_currency || LEGACY_CURRENCIES.has(setting.default_currency)) {
      setting.default_currency = "₹";
    }
    res.send(setting);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const updateGlobalSetting = async (req, res) => {
  try {
    const { setting } = req.body;

    // Construct the $set object dynamically
    const setObject = Object.keys(setting).reduce((acc, key) => {
      acc[`setting.${key}`] = setting[key];
      return acc;
    }, {});

    const globalSetting = await Setting.findOneAndUpdate(
      { name: "globalSetting" },
      { $set: setObject },
      { new: true, upsert: true }
    );

    res.send({
      data: globalSetting,
      message: "Global Setting Update Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

//store setting controller
const addStoreSetting = async (req, res) => {
  try {
    const newStoreSetting = new Setting(req.body);
    await newStoreSetting.save();
    res.send({
      message: "Store Setting Added Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const sanitizePublicStoreSetting = (setting = {}) => {
  const {
    razorpay_secret,
    stripe_secret,
    google_secret,
    github_secret,
    facebook_secret,
    nextauth_secret,
    ...safeSetting
  } = setting;

  return safeSetting;
};

const getStoreSetting = async (req, res) => {
  try {
    const storeSetting = await Setting.findOne({ name: "storeSetting" });
    if (!storeSetting) {
      return res.status(200).send({});
    }
    res.send(sanitizePublicStoreSetting(storeSetting.setting));
  } catch (err) {
    res.status(500).send({
      message: err.message,
      stack: err.stack,
      error: err
    });
  }
};

const updateStoreSetting = async (req, res) => {
  try {
    const { setting } = req.body;

    // Dynamically build the update fields
    const updateFields = Object.keys(setting).reduce((acc, key) => {
      acc[`setting.${key}`] = setting[key];
      return acc;
    }, {});
    // Update the online store setting document
    const storeSetting = await Setting.findOneAndUpdate(
      { name: "storeSetting" },
      { $set: updateFields },
      { new: true, upsert: true } // upsert to create the document if it doesn't exist
    );

    res.send({
      data: storeSetting,
      message: "Store Setting Update Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

//online store customization controller
const addStoreCustomizationSetting = async (req, res) => {
  try {
    const newStoreCustomizationSetting = new Setting(req.body);
    const storeCustomizationSetting = await newStoreCustomizationSetting.save();

    res.send({
      data: storeCustomizationSetting,
      message: "Online Store Customization Setting Added Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getStoreCustomizationSetting = async (req, res) => {
  try {
    const { key, keyTwo } = req.query;
    // console.log("getStoreCustomizationSetting");

    // console.log("req query", req.query, "key", key, "keyTwo", keyTwo);

    let projection = {};
    if (key) {
      projection[`setting.${key}`] = 1;
    }
    if (keyTwo) {
      projection[`setting.${keyTwo}`] = 1;
    }

    // If neither key nor keyTwo is provided, fetch all settings
    if (!key && !keyTwo) {
      projection = { setting: 1 };
    }

    const storeCustomizationSetting = await Setting.findOne(
      { name: "storeCustomizationSetting" },
      projection
    );

    if (!storeCustomizationSetting) {
      return res.status(404).send({ message: "Settings not found" });
    }

    res.send(storeCustomizationSetting.setting);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const getStoreSeoSetting = async (req, res) => {
  // console.log("getStoreSeoSetting");
  try {
    const storeCustomizationSetting = await Setting.findOne(
      {
        name: "storeCustomizationSetting",
      },
      { "setting.seo": 1, _id: 0 }
    );
    // console.log("storeCustomizationSetting", storeCustomizationSetting);
    res.send(storeCustomizationSetting?.setting || {});
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const updateStoreCustomizationSetting = async (req, res) => {
  try {
    const { setting } = req.body;

    // Dynamically build the update fields
    const updateFields = Object.keys(setting).reduce((acc, key) => {
      acc[`setting.${key}`] = setting[key];
      return acc;
    }, {});
    // Update the online store setting document
    const storeCustomizationSetting = await Setting.findOneAndUpdate(
      { name: "storeCustomizationSetting" },
      { $set: updateFields },
      { new: true, upsert: true } // upsert to create the document if it doesn't exist
    );

    res.send({
      data: storeCustomizationSetting,
      message: "Online Store Customization Setting Update Successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const ilmicHomepageDefaults = require("../utils/ilmicHomepageDefaults");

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

const getIlmicHomepageSetting = async (req, res) => {
  try {
    const doc = await Setting.findOne({ name: "ilmicHomepageSetting" });
    if (!doc?.setting) {
      return res.send(ilmicHomepageDefaults);
    }
    const merged = { ...ilmicHomepageDefaults, ...doc.setting };
    if (
      merged?.hero?.slides?.[0]?.titleLine2?.includes("2021") ||
      merged?.hero?.slides?.[0]?.titleText?.includes("2021") ||
      merged?.hero?.slides?.[0]?.titleLine2?.includes("20+ Years")
    ) {
      merged.hero.slides = ilmicHomepageDefaults.hero.slides;
    } else if (merged?.hero?.slides) {
      merged.hero.slides = sanitizeSlides(merged.hero.slides);
    }
    if (merged?.hero?.features) {
      merged.hero.features = sanitizeFeatures(merged.hero.features);
    }
    res.send(merged);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const updateIlmicHomepageSetting = async (req, res) => {
  try {
    const { setting } = req.body;
    const updated = await Setting.findOneAndUpdate(
      { name: "ilmicHomepageSetting" },
      { $set: { setting, name: "ilmicHomepageSetting" } },
      { new: true, upsert: true }
    );

    res.send({
      data: updated,
      message: "Homepage settings updated successfully!",
    });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

module.exports = {
  addGlobalSetting,
  getGlobalSetting,
  updateGlobalSetting,
  addStoreSetting,
  getStoreSetting,
  updateStoreSetting,
  getStoreSeoSetting,
  addStoreCustomizationSetting,
  getStoreCustomizationSetting,
  updateStoreCustomizationSetting,
  getIlmicHomepageSetting,
  updateIlmicHomepageSetting,
};
