require("dotenv").config();
const { connectDB } = require("../config/db");
const Product = require("../models/Product");

async function run() {
  try {
    await connectDB();
    const all = await Product.find({ status: "show" }).sort({ createdAt: -1, _id: -1 });
    console.log("Total published products found:", all.length);

    let heroCount = await Product.countDocuments({ status: "show", showInHeroProducts: true });
    let moreCount = await Product.countDocuments({ status: "show", showInMoreProducts: true });
    console.log("Current Hero Products count:", heroCount);
    console.log("Current More Products count:", moreCount);

    if (heroCount === 0 && all.length > 0) {
      const heroToSet = all.slice(0, 6);
      const heroIds = heroToSet.map((p) => p._id);
      await Product.updateMany({ _id: { $in: heroIds } }, { $set: { showInHeroProducts: true } });
      console.log("Set showInHeroProducts=true for top", heroIds.length, "products");
    }

    if (moreCount === 0 && all.length > 0) {
      const moreToSet = all.slice(0, 9);
      const moreIds = moreToSet.map((p) => p._id);
      await Product.updateMany({ _id: { $in: moreIds } }, { $set: { showInMoreProducts: true } });
      console.log("Set showInMoreProducts=true for top", moreIds.length, "products");
    }

    process.exit(0);
  } catch (err) {
    console.error("Error seeding initial section flags:", err);
    process.exit(1);
  }
}

run();
