const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;

// Configure Cloudinary only if credentials are provided in process.env
const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadImage = async (base64Data, folder = "product", req) => {
  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(base64Data, {
        folder: process.env.CLOUDINARY_FOLDER || folder || "ilmic-pharma",
        resource_type: "image",
        quality: "auto",
        fetch_format: "auto",
      });
      if (result.secure_url) {
        console.log(
          `[Cloudinary Upload] Uploaded Cloudinary URL: ${result.secure_url} | Public ID: ${result.public_id}`
        );
        return {
          secure_url: result.secure_url,
          public_id: result.public_id,
          secureUrl: result.secure_url,
          publicId: result.public_id,
          toString() {
            return this.secure_url;
          },
        };
      }
    } catch (err) {
      console.warn("Cloudinary upload failed, checking fallback:", err.message);
    }
  } else {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[CRITICAL WARNING] Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are NOT configured in production environment! Local image uploads will be wiped on Docker redeployment."
      );
    }
  }

  // Fallback: Save to local directory
  try {
    let mimeType = "image/jpeg";
    let base64Content = base64Data;

    const match = base64Data.match(/^data:([^;]+);base64,(.+)$/s);
    if (match) {
      mimeType = match[1];
      base64Content = match[2];
    } else if (base64Data.includes(",")) {
      base64Content = base64Data.split(",")[1];
    }

    base64Content = base64Content.replace(/\s/g, "");
    const buffer = Buffer.from(base64Content, "base64");

    if (buffer.length === 0) {
      throw new Error("Empty image data received");
    }

    let ext = "jpeg";
    if (mimeType.includes("png")) ext = "png";
    else if (mimeType.includes("webp")) ext = "webp";
    else if (mimeType.includes("gif")) ext = "gif";
    else if (mimeType.includes("svg")) ext = "svg";

    const filename = `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;

    const uploadDir = path.join(__dirname, "../public/uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filepath = path.join(uploadDir, filename);
    fs.writeFileSync(filepath, buffer);

    const host = (req && req.get && req.get("host")) || "localhost:5058";
    const protocol = (req && req.protocol) || "http";
    const localUrl = `${protocol}://${host}/static/uploads/${filename}`;
    console.warn(`[Local Upload Fallback] Saved local file: ${localUrl}`);
    return localUrl;
  } catch (err) {
    throw new Error(`Failed to upload or save image: ${err.message}`);
  }
};

module.exports = {
  uploadImage,
};

