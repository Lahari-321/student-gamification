"use server";

import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

export async function uploadImage(formData: FormData) {
  const file = formData.get("file") as File;

  if (!file) throw new Error("No file uploaded");

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const optimized = await sharp(buffer)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();

  const fileName = `${Date.now()}.webp`;
  const uploadPath = path.join(process.cwd(), "public/uploads", fileName);

  await fs.writeFile(uploadPath, optimized);
  
  return `/uploads/${fileName}`;
}