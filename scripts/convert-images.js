import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

const sourceDir = "public/lovable-uploads";
const targetDir = "public/lovable-uploads/webp";

async function convertToWebP() {
  try {
    // Create target directory if it doesn't exist
    await fs.mkdir(targetDir, { recursive: true });

    // Get all files from source directory
    const files = await fs.readdir(sourceDir);

    for (const file of files) {
      // Skip directories and non-image files
      if (
        file === "webp" ||
        file === "testimonials" ||
        !/\.(png|jpg|jpeg)$/i.test(file)
      ) {
        continue;
      }

      const sourcePath = path.join(sourceDir, file);
      const targetPath = path.join(targetDir, `${path.parse(file).name}.webp`);

      console.log(`Converting ${file} to WebP...`);

      // Convert to WebP with quality 80
      await sharp(sourcePath).webp({ quality: 80 }).toFile(targetPath);

      console.log(`Converted ${file} to WebP successfully!`);
    }

    console.log("All images converted successfully!");
  } catch (error) {
    console.error("Error converting images:", error);
  }
}

convertToWebP();
