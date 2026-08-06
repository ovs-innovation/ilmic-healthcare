const Product = require("../models/Product");
const mongoose = require("mongoose");
const Category = require("../models/Category");
const { languageCodes } = require("../utils/data");
const { validateHsnCode } = require("../lib/stock/inventory");

const normalizeProductTags = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (typeof value !== "string") return [];

  const trimmed = value.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
  } catch (_error) {
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};

const addProduct = async (req, res) => {
  try {
    const hsnCheck = validateHsnCode(req.body.hsnCode);
    if (!hsnCheck.valid) {
      return res.status(400).send({ message: hsnCheck.message });
    }

    const status = req.body.status || req.body.show || "show";
    const gstPercentage = Number(req.body.gstPercentage || 0);
    const price = Number(req.body.price || 0);
    const basePrice = gstPercentage > 0 ? price / (1 + gstPercentage / 100) : price;

    const newProduct = new Product({
      ...req.body,
      hsnCode: hsnCheck.value,
      tag: normalizeProductTags(req.body.tag),
      status: status,
      basePrice: basePrice,
      productId: req.body.productId
        ? req.body.productId
        : mongoose.Types.ObjectId(),
    });

    await newProduct.save();
    console.log(`[Product Save] Created new product ${newProduct._id}. Saved MongoDB image:`, JSON.stringify(newProduct.image));
    res.send(newProduct);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const addAllProducts = async (req, res) => {
  try {
    await Product.deleteMany();
    await Product.insertMany(req.body);
    console.log(`[Product Save] Replaced product collection with ${req.body.length} products.`);
    res.status(200).send({
      message: "Product Added successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const resolveCategoryIds = async (categoryParam) => {
  if (!categoryParam) return [];
  const input = String(categoryParam).trim();
  if (!input) return [];

  const isObjectId = /^[a-f\d]{24}$/i.test(input);
  let matchedCategories = [];

  if (isObjectId) {
    matchedCategories = await Category.find({
      $or: [{ _id: input }, { id: input }],
    })
      .select("_id")
      .lean();
  }

  if (!matchedCategories.length) {
    const slugInput = input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const escapedInput = input.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
    const regexInput = new RegExp(`^${escapedInput}$`, "i");

    matchedCategories = await Category.find({
      $or: [
        { slug: input.toLowerCase() },
        { slug: slugInput },
        { "name.en": regexInput },
        { name: regexInput },
        { "name.en": { $regex: input, $options: "i" } },
      ],
    })
      .select("_id")
      .lean();
  }

  if (!matchedCategories.length) return [];

  const parentIds = matchedCategories.map((c) => String(c._id));

  const childCategories = await Category.find({
    parentId: { $in: parentIds },
  })
    .select("_id")
    .lean();

  const allCategoryIds = Array.from(
    new Set([
      ...parentIds,
      ...childCategories.map((c) => String(c._id)),
    ])
  );

  return allCategoryIds;
};

const getShowingProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: "show" }).sort({ _id: -1 });
    console.log(`[Product Fetch] getShowingProducts count: ${products.length}`);
    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getAllProducts = async (req, res) => {
  const { title, category, price, page, limit } = req.query;
  let queryObject = {};
  let sortObject = { _id: -1 };

  if (category) {
    const categoryIds = await resolveCategoryIds(category);
    if (categoryIds.length > 0) {
      const objectIds = categoryIds
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
      const targetIds = Array.from(new Set([...categoryIds, ...objectIds]));
      queryObject.$or = [
        { category: { $in: targetIds } },
        { categories: { $in: targetIds } },
      ];
    } else {
      const escapedCat = String(category).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      queryObject.$or = [
        { subCategory: { $regex: escapedCat, $options: "i" } },
      ];
    }
  }

  if (title) {
    const escapedTitle = String(title).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
    const titleRegex = new RegExp(escapedTitle, "i");
    const titleQueries = [
      { title: titleRegex },
      ...languageCodes.map((lang) => ({
        [`title.${lang}`]: titleRegex,
      })),
    ];

    if (queryObject.$or) {
      queryObject.$and = [
        { $or: queryObject.$or },
        { $or: titleQueries },
      ];
      delete queryObject.$or;
    } else {
      queryObject.$or = titleQueries;
    }
  }

  const pages = Number(page) || 1;
  const limits = Number(limit) || 100;
  const skip = (pages - 1) * limits;

  try {
    const totalDoc = await Product.countDocuments(queryObject);

    const products = await Product.find(queryObject)
      .populate({ path: "category", select: "_id name slug" })
      .populate({ path: "categories", select: "_id name slug" })
      .sort(sortObject)
      .skip(skip)
      .limit(limits);

    console.log(`[Product Fetch] getAllProducts count: ${products.length}, totalDoc: ${totalDoc}`);
    res.send({
      products,
      totalDoc,
      limits,
      pages,
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getProductBySlug = async (req, res) => {
  try {
    const rawSlug = String(req.params.slug || "").trim();
    if (!rawSlug) return res.send(null);

    let product = await Product.findOne({ slug: rawSlug, status: "show" })
      .populate({ path: "category", select: "_id name slug" })
      .populate({ path: "categories", select: "_id name slug" });

    if (!product) {
      product = await Product.findOne({ slug: rawSlug.toLowerCase() })
        .populate({ path: "category", select: "_id name slug" })
        .populate({ path: "categories", select: "_id name slug" });
    }

    if (product) {
      console.log(`[Product Fetch] getProductBySlug (${rawSlug}) -> ID: ${product._id}, MongoDB Image:`, JSON.stringify(product.image));
    }

    res.send(product || null);
  } catch (err) {
    res.status(500).send({
      message: `Slug problem, ${err.message}`,
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id })
      .populate({ path: "category", select: "_id name slug" })
      .populate({ path: "categories", select: "_id name slug" });

    if (product) {
      console.log(`[Product Fetch] getProductById (${req.params.id}) -> MongoDB Image:`, JSON.stringify(product.image));
    }

    res.send(product || null);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const hsnCheck = validateHsnCode(req.body.hsnCode);
    if (!hsnCheck.valid) {
      return res.status(400).send({ message: hsnCheck.message });
    }

    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = { ...product.title, ...req.body.title };
      product.description = {
        ...product.description,
        ...req.body.description,
      };
      product.highlights = {
        ...product.highlights,
        ...req.body.highlights,
      };

      product.productId = req.body.productId;
      product.sku = req.body.sku;
      product.barcode = req.body.barcode;
      product.slug = req.body.slug;
      product.categories = req.body.categories;
      product.category = req.body.category;
      product.status = req.body.status || req.body.show;
      product.isCombination = req.body.isCombination;
      product.variants = req.body.variants;

      // Preserve previous image URLs if no new image is provided
      const incomingImage = req.body.image;
      const isIncomingEmpty =
        incomingImage === undefined ||
        incomingImage === null ||
        incomingImage === "" ||
        (Array.isArray(incomingImage) && incomingImage.length === 0);

      if (!isIncomingEmpty) {
        product.image = Array.isArray(incomingImage) ? incomingImage : [incomingImage];
      } else {
        console.log(`[Product Update] No new image provided for product ${product._id}. Preserving previous MongoDB image:`, JSON.stringify(product.image));
      }

      product.tag = normalizeProductTags(req.body.tag);
      product.videoUrl = req.body.videoUrl;
      product.gstPercentage = Number(req.body.gstPercentage || 0);
      product.hsnCode = hsnCheck.value;
      product.trackInventory = Boolean(req.body.trackInventory);
      product.stock = Math.max(0, parseInt(req.body.stock, 10) || 0);
      product.lowStockThreshold = (() => {
        const threshold = parseInt(req.body.lowStockThreshold, 10);
        return Number.isFinite(threshold)
          ? Math.max(0, threshold)
          : product.lowStockThreshold ?? 5;
      })();
      product.datasheetUrl = req.body.datasheetUrl || "";
      product.minOrderQuantity = Math.max(
        1,
        parseInt(req.body.minOrderQuantity, 10) || 1
      );
      product.maxOrderQuantity = Math.max(
        0,
        parseInt(req.body.maxOrderQuantity, 10) || 0
      );
      product.quantityTiers = Array.isArray(req.body.quantityTiers)
        ? req.body.quantityTiers
        : product.quantityTiers;
      product.deliveryCharge = Number(req.body.deliveryCharge || 0);
      product.originalPrice = Number(req.body.originalPrice) || 0;

      // Copy B2B Pharma fields
      product.composition = req.body.composition;
      product.strength = req.body.strength;
      product.dosageForm = req.body.dosageForm;
      product.manufacturer = req.body.manufacturer;
      product.subCategory = req.body.subCategory;
      product.form = req.body.form;
      product.route = req.body.route;
      product.availability = req.body.availability;
      product.coldChain = req.body.coldChain !== undefined ? Boolean(req.body.coldChain) : product.coldChain;
      product.keyFeatures = req.body.keyFeatures;
      product.uses = req.body.uses || req.body.indications;
      product.indications = req.body.indications;
      product.dosage = req.body.dosage;
      product.packaging = req.body.packaging;
      product.storageConditions = req.body.storageConditions || req.body.storage;
      product.storage = req.body.storage;
      product.availableStrengths = req.body.availableStrengths;
      product.customSections = Array.isArray(req.body.customSections)
        ? req.body.customSections
        : product.customSections;
      product.productFaqs = Array.isArray(req.body.productFaqs)
        ? req.body.productFaqs
        : product.productFaqs;
      product.seoTitle = req.body.seoTitle || "";
      product.seoDescription = req.body.seoDescription || "";
      product.seoKeywords = req.body.seoKeywords || "";
      product.showInHeroProducts = req.body.showInHeroProducts !== undefined ? Boolean(req.body.showInHeroProducts) : product.showInHeroProducts;
      product.showInMoreProducts = req.body.showInMoreProducts !== undefined ? Boolean(req.body.showInMoreProducts) : product.showInMoreProducts;

      // Recalculate basePrice if price and gstPercentage are present
      const currentPrice = Number(req.body.price || product.price || 0);
      const currentGst = Number(req.body.gstPercentage || product.gstPercentage || 0);
      product.basePrice = currentGst > 0 ? currentPrice / (1 + currentGst / 100) : currentPrice;
      product.price = currentPrice;

      // Handle variant updates with new structure
      if (req.body.variants && Array.isArray(req.body.variants)) {
        product.variants = req.body.variants.map((variant) => {
          // Ensure backward compatibility with old image field
          if (variant.images && variant.images.length > 0 && !variant.image) {
            variant.image = variant.images;
          }
          // If variant.image is a string (old format), convert to array
          if (typeof variant.image === "string") {
            variant.image = [variant.image];
          }
          return variant;
        });
      }

      product.updatedAt = new Date();
      await product.save();
      console.log(`[Product Save] Saved updated MongoDB image for product ${product._id}:`, JSON.stringify(product.image));
      res.send({ data: product, message: "Product updated successfully!" });
    } else {
      res.status(404).send({
        message: "Product Not Found!",
      });
    }
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const updateManyProducts = async (req, res) => {
  try {
    const updatedData = {};
    for (const key of Object.keys(req.body)) {
      if (
        req.body[key] !== "[]" &&
        Object.entries(req.body[key]).length > 0 &&
        req.body[key] !== req.body.ids
      ) {
        updatedData[key] = req.body[key];
      }
    }

    await Product.updateMany(
      { _id: { $in: req.body.ids } },
      {
        $set: updatedData,
      },
      {
        multi: true,
      }
    );
    res.send({
      message: "Products update successfully!",
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const updateStatus = (req, res) => {
  const newStatus = req.body.status;
  Product.updateOne(
    { _id: req.params.id },
    {
      $set: {
        status: newStatus,
      },
    },
    (err) => {
      if (err) {
        res.status(500).send({
          message: err.message,
        });
      } else {
        res.status(200).send({
          message: `Product ${newStatus} Successfully!`,
        });
      }
    }
  );
};

const deleteProduct = (req, res) => {
  Product.deleteOne({ _id: req.params.id }, (err) => {
    if (err) {
      res.status(500).send({
        message: err.message,
      });
    } else {
      res.status(200).send({
        message: "Product Deleted Successfully!",
      });
    }
  });
};

const getShowingStoreProducts = async (req, res) => {
  try {
    const { category, slug, variantSlug, title, page, limit } = req.query;
    let queryObject = { status: "show" };

    if (category) {
      const categoryIds = await resolveCategoryIds(category);
      if (categoryIds.length > 0) {
        const objectIds = categoryIds
          .filter((id) => mongoose.Types.ObjectId.isValid(id))
          .map((id) => new mongoose.Types.ObjectId(id));
        const targetIds = Array.from(new Set([...categoryIds, ...objectIds]));
        queryObject.$or = [
          { category: { $in: targetIds } },
          { categories: { $in: targetIds } },
        ];
      } else {
        const escapedCat = String(category).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
        queryObject.$or = [
          { subCategory: { $regex: escapedCat, $options: "i" } },
        ];
      }
    }

    if (title) {
      const escapedTitle = String(title).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      const titleRegex = new RegExp(escapedTitle, "i");
      const titleQueries = [
        { title: titleRegex },
        ...languageCodes.map((lang) => ({
          [`title.${lang}`]: titleRegex,
        })),
      ];

      if (queryObject.$or) {
        queryObject.$and = [
          { $or: queryObject.$or },
          { $or: titleQueries },
        ];
        delete queryObject.$or;
      } else {
        queryObject.$or = titleQueries;
      }
    }

    // If slug is provided, search by main product slug
    if (slug && !variantSlug) {
      queryObject.slug = slug;
    }

    const pages = Number(page) || 1;
    const limits = Number(limit) || 60;
    const skip = (pages - 1) * limits;

    const shouldPaginateList = Boolean((category || title) && !slug && !variantSlug);

    const baseQuery = Product.find(queryObject)
      .select(
        "_id title slug image price originalPrice basePrice gstPercentage minOrderQuantity maxOrderQuantity quantityTiers deliveryCharge trackInventory stock lowStockThreshold hsnCode datasheetUrl category categories variants videoUrl createdAt sku tag description type manufacturer strength composition dosageForm packaging uses storageConditions keyFeatures availableStrengths"
      )
      .populate({ path: "categories", select: "_id name slug" })
      .populate({ path: "category", select: "_id name slug" })
      .populate({ path: "services", select: "_id name slug" })
      .sort({ _id: -1 })
      .lean();

    // For category/search listing: return small payload + pagination
    if (shouldPaginateList) {
      const [totalDoc, products] = await Promise.all([
        Product.countDocuments(queryObject),
        baseQuery.skip(skip).limit(limits),
      ]);

      return res.send({
        products,
        totalDoc,
        limits,
        pages,
      });
    }

    const products = await baseQuery;

    // If variantSlug is provided, search through all products to find the one with this variant
    if (variantSlug) {
      let foundProduct = null;
      let foundVariant = null;

      // Search through all products to find the one containing this variant slug
      for (const product of products) {
        if (product.variants && product.variants.length > 0) {
          const variant = product.variants.find((v) => v.slug === variantSlug);
          if (variant) {
            foundProduct = product;
            foundVariant = variant;
            break;
          }
        }
      }

      // If we found the product and variant, return it
      if (foundProduct && foundVariant) {
        // Ensure variant.image is always an array for consistency
        if (typeof foundVariant.image === "string") {
          foundVariant.image = [foundVariant.image];
        }

        // Return product with the specific variant highlighted
        return res.send({
          product: {
            ...foundProduct.toObject(),
            selectedVariant: foundVariant,
          },
          variants: foundProduct.variants,
        });
      }
    }

    // For home page, return structured data
    if (!slug && !variantSlug) {
      // Get popular products (all products for now)
      const popularProducts = products;

      // Get discounted products (products with any discount)
      const discountedProducts = products.filter((product) => {
        // Check if prodct tag
        return (
          product.variants &&
          product.variants.some(
            (variant) => variant.discount && variant.discount > 0
          )
        );
      });

      // Get new arrivals products (products created in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const newArrivalsProducts = products.filter((product) => {
        return new Date(product.createdAt) >= thirtyDaysAgo;
      });

      return res.send({
        popularProducts,
        discountedProducts,
        newArrivalsProducts,
        products,
      });
    }

    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const deleteManyProducts = async (req, res) => {
  try {
    const cname = req.cname;

    await Product.deleteMany({ _id: req.body.ids });

    res.send({
      message: `Products Delete Successfully!`,
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getProductsByTag = async (req, res) => {
  try {
    const { tag } = req.query;
    let queryObject = { status: "show" };

    if (tag) {
      queryObject.tag = { $in: [tag] };
    }

    const products = await Product.find(queryObject)
      .populate("categories")
      .populate("category")
      .populate("services")
      .sort({ _id: -1 });

    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getProductsByService = async (req, res) => {
  try {
    const { serviceSlug, serviceId } = req.query;
    let queryObject = { status: "show" };

    if (serviceId) {
      // Filter by service ObjectId directly
      queryObject.services = serviceId;
    } else if (serviceSlug) {
      // Find the service by slug first
      const Service = require("../models/Service");
      const service = await Service.findOne({ slug: serviceSlug });
      if (!service) {
        return res.status(404).send({ message: "Service not found" });
      }
      queryObject.services = service._id;
    }

    const products = await Product.find(queryObject)
      .populate("categories")
      .populate("category")
      .populate("services")
      .sort({ _id: -1 });

    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getProductsByType = async (req, res) => {
  try {
    const { type } = req.query;
    let queryObject = { status: "show" };

    if (type) {
      queryObject.type = type;
    }

    const products = await Product.find(queryObject)
      .populate("categories")
      .populate("category")
      .sort({ _id: -1 });

    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const uploadProductImage = async (req, res) => {
  try {
    const { image, folder } = req.body;
    if (!image) {
      return res.status(400).send({ message: "Image base64 data is required" });
    }
    const { uploadImage } = require("../utils/upload");
    const uploadResult = await uploadImage(image, folder || "product", req);

    let secureUrl = "";
    let publicId = null;

    if (typeof uploadResult === "string") {
      secureUrl = uploadResult;
    } else if (typeof uploadResult === "object" && uploadResult !== null) {
      secureUrl = uploadResult.secure_url || uploadResult.url || uploadResult.secureUrl || "";
      publicId = uploadResult.public_id || uploadResult.publicId || null;
    }

    console.log(`[Cloudinary Upload Endpoint] Uploaded URL: ${secureUrl} | Public ID: ${publicId}`);

    res.send({
      secureUrl,
      publicId,
      secure_url: secureUrl,
      public_id: publicId,
    });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const getProductsByHomepageSection = async (sectionField, limitCount = 10) => {
  return Product.find({
    status: "show",
    [sectionField]: true,
  })
    .populate({ path: "category", select: "_id name slug" })
    .populate({ path: "categories", select: "_id name slug" })
    .populate({ path: "services", select: "_id name slug" })
    .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
    .limit(limitCount);
};

const getHeroProducts = async (req, res) => {
  try {
    const products = await getProductsByHomepageSection("showInHeroProducts", 6);
    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

const getMoreProducts = async (req, res) => {
  try {
    const products = await getProductsByHomepageSection("showInMoreProducts", 9);
    res.send(products);
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};

module.exports = {
  addProduct,
  addAllProducts,
  getAllProducts,
  getShowingProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  updateManyProducts,
  updateStatus,
  deleteProduct,
  deleteManyProducts,
  getShowingStoreProducts,
  getProductsByTag,
  getProductsByType,
  getProductsByService,
  uploadProductImage,
  getHeroProducts,
  getMoreProducts,
};



