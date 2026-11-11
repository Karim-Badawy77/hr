import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../');
export const uploadsDir = path.resolve(process.env.UPLOAD_DIR || path.join(root, 'uploads'));
const configured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME
  && process.env.CLOUDINARY_API_KEY
  && process.env.CLOUDINARY_API_SECRET,
);
if (configured) cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function startImageStorage() {
  await fs.mkdir(uploadsDir, { recursive: true });
}

export function isCloudinaryUrl(url) {
  return typeof url === 'string' && url.startsWith('https://res.cloudinary.com/');
}

export function publicImageUrl(url) { return url || ''; }

export async function storeImage(buffer, { milId, extension }) {
  if (configured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder: process.env.CLOUDINARY_FOLDER || 'military-hr',
        public_id: `${milId}-${crypto.randomUUID()}`,
        resource_type: 'image',
        timeout: 15000,
      }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(buffer);
    });
    return result.secure_url;
  }

  await fs.mkdir(uploadsDir, { recursive: true });
  const filename = `${milId}-${crypto.randomUUID()}${extension}`;
  await fs.writeFile(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
}

export async function removeImage(url) {
  if (!url) return;
  if (isCloudinaryUrl(url) && configured) {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+$/i);
    if (match) {
      try { await cloudinary.uploader.destroy(match[1], { resource_type: 'image' }); }
      catch (error) { console.error('Cloudinary image cleanup failed:', error.message); }
    }
    return;
  }
  if (url.startsWith('/uploads/')) await fs.rm(path.join(uploadsDir, path.basename(url)), { force: true });
}
