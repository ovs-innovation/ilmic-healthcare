require("dotenv").config();
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const Product = require("../models/Product");

// Map product titles/slugs to realistic prices in INR (price & originalPrice)
const priceMappings = [
  { match: /riborea/i, price: 1200, originalPrice: 1500 },
  { match: /biapen/i, price: 2800, originalPrice: 3500 },
  { match: /anamic/i, price: 850, originalPrice: 1100 },
  { match: /xolnic/i, price: 3200, originalPrice: 4000 },
  { match: /mitomycin/i, price: 1800, originalPrice: 2200 },
  { match: /doxorubin/i, price: 2400, originalPrice: 3000 },
  { match: /abira/i, price: 6500, originalPrice: 8000 },
  { match: /zaibo/i, price: 450, originalPrice: 600 },
  { match: /fasiemic/i, price: 280, originalPrice: 350 },
  { match: /imic.*d3/i, price: 180, originalPrice: 250 },
  { match: /multimic.*syrip|syrup/i, price: 160, originalPrice: 220 },
  { match: /multimic/i, price: 220, originalPrice: 300 },
  { match: /ztide/i, price: 550, originalPrice: 720 },
  { match: /qlq/i, price: 390, originalPrice: 500 },
  { match: /pented/i, price: 140, originalPrice: 190 },
  { match: /laxo/i, price: 210, originalPrice: 280 },
  { match: /jodoxim.*100/i, price: 320, originalPrice: 420 },
  { match: /jodoxim/i, price: 480, originalPrice: 620 },
  { match: /midostar/i, price: 14500, originalPrice: 17800 },
  { match: /intazumab/i, price: 58000, originalPrice: 65000 },
  { match: /ibruzee/i, price: 18500, originalPrice: 22000 },
  { match: /somalinx/i, price: 24000, originalPrice: 28500 },
  { match: /mediopa/i, price: 8900, originalPrice: 11000 },
  { match: /tucanat/i, price: 32000, originalPrice: 38000 },
  { match: /carzomib/i, price: 19500, originalPrice: 24000 },
  { match: /tishta/i, price: 42000, originalPrice: 49000 },
  { match: /denosteo/i, price: 16500, originalPrice: 19800 },
  { match: /treoall/i, price: 11200, originalPrice: 13500 },
  { match: /tukavo/i, price: 31000, originalPrice: 36500 },
  { match: /tucaliv/i, price: 29500, originalPrice: 35000 },
  { match: /denotec/i, price: 21000, originalPrice: 25000 },
  { match: /abritiga/i, price: 7200, originalPrice: 9000 },
  { match: /hertraz/i, price: 28500, originalPrice: 34000 },
  { match: /golimu/i, price: 36000, originalPrice: 42000 },
];

const getDefaultPrice = (product) => {
  const cat = String(product.category?.name || product.category || "").toLowerCase();
  const sub = String(product.subCategory || "").toLowerCase();
  if (cat.includes("oncology") || sub.includes("cancer") || sub.includes("chemo")) {
    return { price: 2500, originalPrice: 3200 };
  }
  return { price: 350, originalPrice: 480 };
};

const updatePrices = async () => {
  try {
    await connectDB();
    console.log("Connected to MongoDB for updating prices...");

    const products = await Product.find({});
    console.log(`Found ${products.length} products to update.`);

    let updatedCount = 0;

    for (const prod of products) {
      const titleStr = typeof prod.title === "object"
        ? (prod.title.en || Object.values(prod.title)[0] || "")
        : String(prod.title || "");
      const slugStr = prod.slug || "";
      const textToMatch = `${titleStr} ${slugStr}`;

      let matchFound = priceMappings.find((m) => m.match.test(textToMatch));
      let priceData = matchFound ? { price: matchFound.price, originalPrice: matchFound.originalPrice } : getDefaultPrice(prod);

      prod.price = priceData.price;
      prod.originalPrice = priceData.originalPrice;
      prod.basePrice = priceData.price;

      await prod.save();
      updatedCount++;
      console.log(`Updated [${titleStr}] -> Selling Price: ₹${prod.price}, MRP: ₹${prod.originalPrice}`);
    }

    console.log(`Successfully updated prices for ${updatedCount} products!`);
    process.exit(0);
  } catch (err) {
    console.error("Error updating prices:", err);
    process.exit(1);
  }
};

updatePrices();
