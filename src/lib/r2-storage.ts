import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

// JHAMELA - Cloudflare R2 Storage Engine (S3 Compatible)
// High-performance, zero-egress cost object storage for evidence, reports media, and backups.

const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_ENDPOINT = process.env.R2_ENDPOINT;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || "jhamela-media";
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL; // Optional custom domain or r2.dev public URL

let s3ClientInstance: S3Client | null = null;

export function getR2Client(): S3Client | null {
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_ENDPOINT) {
    return null;
  }

  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: "auto",
      endpoint: R2_ENDPOINT,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });
  }

  return s3ClientInstance;
}

export interface R2UploadResult {
  success: boolean;
  key?: string;
  url?: string;
  size?: number;
  mimeType?: string;
  error?: string;
}

/**
 * Uploads a buffer or file to Cloudflare R2
 */
export async function uploadToR2(
  fileBuffer: Buffer | Uint8Array,
  filename: string,
  contentType: string,
  folder: string = "evidence"
): Promise<R2UploadResult> {
  const client = getR2Client();
  if (!client) {
    return { success: false, error: "Cloudflare R2 is not configured" };
  }

  try {
    const ext = filename.includes(".") ? filename.split(".").pop() : "bin";
    const cleanName = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueKey = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${cleanName}`;

    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: uniqueKey,
        Body: fileBuffer,
        ContentType: contentType,
      })
    );

    const publicUrl = R2_PUBLIC_URL 
      ? `${R2_PUBLIC_URL.replace(/\/$/, "")}/${uniqueKey}` 
      : `/api/media/${encodeURIComponent(uniqueKey)}`;

    return {
      success: true,
      key: uniqueKey,
      url: publicUrl,
      size: fileBuffer.length,
      mimeType: contentType,
    };
  } catch (err: any) {
    console.error("[R2 Storage] Upload failed:", err);
    return { success: false, error: err.message || "Failed to upload to Cloudflare R2" };
  }
}

/**
 * Fetches an object buffer and content type from Cloudflare R2
 */
export async function getFileFromR2(key: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  const client = getR2Client();
  if (!client) return null;

  try {
    const response = await client.send(
      new GetObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      })
    );

    if (!response.Body) return null;

    const byteArray = await response.Body.transformToByteArray();
    const buffer = Buffer.from(byteArray);
    const contentType = response.ContentType || "application/octet-stream";

    return { buffer, contentType };
  } catch (err: any) {
    console.error("[R2 Storage] Get failed for key:", key, err.message);
    return null;
  }
}

/**
 * Deletes an object from Cloudflare R2
 */
export async function deleteFromR2(key: string): Promise<boolean> {
  const client = getR2Client();
  if (!client) return false;

  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      })
    );
    return true;
  } catch (err: any) {
    console.error("[R2 Storage] Delete failed:", err);
    return false;
  }
}
