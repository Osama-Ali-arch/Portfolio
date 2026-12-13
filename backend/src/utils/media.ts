import { createHash } from "crypto";
import { cloudinary } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { MediaAsset, type IMediaAsset } from "../model/MediaAsset.model.js";
import { Profile } from "../model/Profile.model.js";
import { Project } from "../model/Projects.model.js";
import { SiteSettings } from "../model/SiteSettings.model.js";

export function hashBuffer(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

export function isCloudinaryUrl(url: string): boolean {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname;
    return host === "res.cloudinary.com" && url.includes(`/${env.CLOUDINARY_CLOUD_NAME}/`);
  } catch {
    return false;
  }
}

export function publicIdFromCloudinaryUrl(url: string): string | undefined {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/\/(?:image|raw|video)\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match?.[1]) return undefined;
    return decodeURIComponent(match[1]).replace(/\.[^/.]+$/, "");
  } catch {
    return undefined;
  }
}

export function resourceTypeFromCloudinaryUrl(url: string): "image" | "raw" | "video" {
  if (url.includes("/raw/upload/")) return "raw";
  if (url.includes("/video/upload/")) return "video";
  return "image";
}

export async function isUrlReferenced(url: string): Promise<boolean> {
  if (!url) return false;

  const [project, profile, settings] = await Promise.all([
    Project.exists({ $or: [{ thumbnail: url }, { images: url }] }),
    Profile.exists({
      $or: [{ profileImage: url }, { heroPortrait: url }, { aboutPortrait: url }],
    }),
    SiteSettings.exists({
      $or: [{ darkLogo: url }, { lightLogo: url }, { heroArtwork: url }],
    }),
  ]);

  return Boolean(project || profile || settings);
}

async function findMediaAssetForUrl(url: string): Promise<IMediaAsset | null> {
  const byUrl = await MediaAsset.findOne({ url });
  if (byUrl) return byUrl;

  const publicId = publicIdFromCloudinaryUrl(url);
  if (!publicId) return null;
  return MediaAsset.findOne({ publicId });
}

export async function cloudinaryResourceExists(
  publicId: string,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<boolean> {
  try {
    await cloudinary.api.resource(publicId, { resource_type: resourceType });
    return true;
  } catch (error) {
    const status = (error as { http_code?: number } | undefined)?.http_code;
    if (status === 404) return false;
    // On API blips, assume it exists so we do not create duplicates blindly.
    return true;
  }
}

export async function destroyCloudinaryUrl(url: string): Promise<boolean> {
  if (!isCloudinaryUrl(url)) return false;

  const asset = await findMediaAssetForUrl(url);
  const publicId = asset?.publicId ?? publicIdFromCloudinaryUrl(url);
  if (!publicId) {
    await MediaAsset.deleteOne({ url });
    return false;
  }

  const resourceType =
    asset?.resourceType === "raw" || asset?.resourceType === "video"
      ? asset.resourceType
      : resourceTypeFromCloudinaryUrl(url);

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  } catch {
    // Still drop the DB record if Cloudinary already removed it.
  }

  await MediaAsset.deleteMany({
    $or: [{ url }, { publicId }, ...(asset ? [{ _id: asset._id }] : [])],
  });
  return true;
}

/** Destroy only if nothing in Mongo still points at the URL. */
export async function releaseUrlIfUnused(url: string): Promise<boolean> {
  if (!url || !isCloudinaryUrl(url)) return false;
  if (await isUrlReferenced(url)) return false;
  return destroyCloudinaryUrl(url);
}

export async function releaseUrlsIfUnused(urls: Array<string | null | undefined>): Promise<void> {
  const unique = [...new Set(urls.filter((u): u is string => Boolean(u?.trim())))];
  for (const url of unique) {
    await releaseUrlIfUnused(url);
  }
}

export function removedMediaUrls(before: string[], after: string[]): string[] {
  const next = new Set(after.filter(Boolean));
  return before.filter((url) => Boolean(url) && !next.has(url));
}

/**
 * Resolve a previously uploaded file by content hash.
 * - Still used in content → conflict
 * - Unused but alive on Cloudinary → reuse URL (no extra storage)
 * - Stale MediaAsset / missing on Cloudinary → purge record and allow re-upload
 */
export async function resolveExistingUpload(hash: string): Promise<
  | { kind: "conflict" }
  | { kind: "reuse"; url: string; filename: string }
  | { kind: "missing" }
> {
  const existing = await MediaAsset.findOne({ hash });
  if (!existing) return { kind: "missing" };

  const referenced = await isUrlReferenced(existing.url);
  const resourceType =
    existing.resourceType === "raw" || existing.resourceType === "video"
      ? existing.resourceType
      : "image";
  const alive = await cloudinaryResourceExists(existing.publicId, resourceType);

  if (alive && referenced) {
    return { kind: "conflict" };
  }

  if (alive && !referenced) {
    return { kind: "reuse", url: existing.url, filename: existing.publicId };
  }

  // Stale DB row after manual Cloudinary delete / failed cleanup.
  await MediaAsset.deleteOne({ _id: existing._id });
  return { kind: "missing" };
}
