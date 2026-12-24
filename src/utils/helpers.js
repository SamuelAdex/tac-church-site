const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");

/** Uploads a photo to Cloudinary from the browser. */
export const storeImage = async (file) => {
  if (!file || !IMAGE_TYPES.includes(file.type)) throw new Error("Please choose a JPG, PNG or WebP image.");

  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "champsDL");

  const response = await fetch("https://api.cloudinary.com/v1_1/dwhs7vn6y/image/upload", { method: "POST", body: data });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) throw new Error(result.error?.message || "The image didn't upload. Please try again.");

  return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height };
};

/** next/image only loads from Cloudinary, and throws on anything else. */
export const isCloudinaryUrl = (url) => typeof url === "string" && /^https?:\/\/res\.cloudinary\.com\/\S+$/.test(url);
