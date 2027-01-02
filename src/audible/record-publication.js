import { createHash } from "node:crypto";
import { readFile, writeFile, realpath, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { observeYouTubePublication } from "../publication/youtube-observer.js";

import {
  publicationEntryFromYouTubeRecord,
  upsertPublicationLedgerEntry,
} from "./publication-ledger.js";

export async function recordYouTubePublication({
  outputDirectory,
  url,
  visibility = "public",
  recordedBy = null,
  publishedAt = null,
  updateLedger = true,
  ledgerPath = null,
  slug = null,
  source = null,
  notes = null,
  publicObservationPlan = null,
  observationOptions = {},
} = {}) {
  if (!outputDirectory) throw new Error("outputDirectory is required");
  if (!url) throw new Error("url is required");

  const absoluteDirectory = path.resolve(outputDirectory);
  const manifestPath = path.join(absoluteDirectory, "manifest.json");
  const packagePath = path.join(absoluteDirectory, "youtube-package.json");
  const publicationPath = path.join(absoluteDirectory, "publication.youtube.json");

  const [manifest, publicationPackage, existingPublication] = await Promise.all([
    readJson(manifestPath),
    readJson(packagePath),
    readJsonIfPresent(publicationPath),
  ]);

  if (publicationPackage.target !== "youtube") {
    throw new Error("youtube-package.json does not target YouTube");
  }
  if (!publicationPackage.video?.filename) {
    throw new Error("youtube-package.json does not identify the published video asset");
  }
  if (publicationPackage.transcript?.review_status !== "reviewed") {
    throw new Error("A reviewed transcript is required before recording a publication");
  }

  const videoId = extractYouTubeVideoId(url);
  if (
    existingPublication
    && existingPublication.video_id
    && existingPublication.video_id !== videoId
  ) {
    throw new Error(
      `A different YouTube publication is already recorded: ${existingPublication.video_id}`,
    );
  }

  let observation = null;
  let priorVerifiedRecord = null;
  if (publicObservationPlan) {
    const plan = publicObservationPlan;
    if (plan.video_id !== videoId || plan.title !== publicationPackage.title ||
        plan.video_sha256 !== publicationPackage.video.sha256 ||
        plan.video_sha256 !== manifest.publication_assets?.youtube_video?.sha256 ||
        visibility !== "public") throw Error("youtube_observation_package_mismatch");
    const filename = publicationPackage.video.filename;
    if (path.basename(filename)!==filename || filename.includes("\\") || !filename.endsWith(".mp4"))
      throw Error("youtube_observation_media_path_invalid");
    const root = await realpath(absoluteDirectory);
    const mediaPath = await realpath(path.join(root, filename));
    const info = await stat(mediaPath);
    if (!mediaPath.startsWith(root+path.sep) || !info.isFile() || info.size<1 || info.size>300*1024*1024)
      throw Error("youtube_observation_media_path_invalid");
    const digest = createHash("sha256");
    for await (const chunk of createReadStream(mediaPath)) digest.update(chunk);
    if (digest.digest("hex") !== plan.video_sha256)
      throw Error("youtube_observation_media_hash_mismatch");
    observation = await observeYouTubePublication(plan, observationOptions);
    if (observation.status !== "verified") return observation;
    if (publishedAt !== null && normalizeDate(publishedAt,"publishedAt") !== observation.published_at)
      throw Error("youtube_observation_date_conflict");
    publishedAt = observation.published_at;
    // Do not replace historical verified evidence, including authorship, on replay.
    if (existingPublication?.evidence?.remote_verification === "confirmed") {
      if (existingPublication.video_id !== videoId ||
          existingPublication.visibility !== visibility ||
          existingPublication.video?.sha256 !== plan.video_sha256 ||
          normalizeDate(existingPublication.published_at,"publishedAt") !== publishedAt)
        throw Error("youtube_observation_existing_conflict");
      priorVerifiedRecord = existingPublication;
    }
  }

  const now = priorVerifiedRecord?.recorded_at ?? new Date().toISOString();
  const effectivePublishedAt = normalizeDate(
    publishedAt ?? existingPublication?.published_at ?? now,
    "publishedAt",
  );

  const publication = priorVerifiedRecord ?? {
    schema: "ubikia.youtube-publication-result.v0.1",
    platform: "youtube",
    status: "published",
    url,
    canonical_url: `https://www.youtube.com/watch?v=${videoId}`,
    video_id: videoId,
    visibility,
    published_at: effectivePublishedAt,
    recorded_at: now,
    recorded_by: recordedBy,
    evidence: observation?.evidence ?? {
      type: "human_confirmation",
      remote_verification: "not_performed",
    },
    title: publicationPackage.title,
    video: publicationPackage.video,
    transcript: publicationPackage.transcript,
    provenance: publicationPackage.provenance,
    authenticity: publicationPackage.authenticity ?? manifest.authenticity ?? null,
  };

  const updatedPackage = {
    ...publicationPackage,
    status: "published",
    upload_status: "published",
    visibility,
    publication_result: {
      filename: "publication.youtube.json",
      platform: "youtube",
      status: "published",
      url,
      video_id: videoId,
      published_at: effectivePublishedAt,
      recorded_at: now,
      recorded_by: publication.recorded_by,
      authenticity: publication.authenticity,
    },
  };

  const updatedManifest = {
    ...manifest,
    updated_at: now,
    publication_status: "published",
    authenticity: publication.authenticity,
    publication_assets: {
      ...(manifest.publication_assets ?? {}),
      youtube_publication: {
        filename: "publication.youtube.json",
        status: "published",
        url,
        video_id: videoId,
        visibility,
        published_at: effectivePublishedAt,
        authenticity: publication.authenticity,
      },
    },
  };

  const writeArtifacts = async () => {
    // A replay of a verified record can repair incomplete projections without
    // changing the original evidence or the recorded date.
    await Promise.all([
      writeJson(publicationPath, publication),
      writeJson(packagePath, updatedPackage),
      writeJson(manifestPath, updatedManifest),
    ]);
  };
  if (!observation) await writeArtifacts();
  let ledger = null;
  if (updateLedger !== false) {
    const inferredSlug = slug
      ?? path.basename(absoluteDirectory);
    ledger = await upsertPublicationLedgerEntry(
      publicationEntryFromYouTubeRecord(publication, {
        slug: inferredSlug,
        source,
        notes,
      }),
      {...(ledgerPath ? { ledgerPath } : {}), ...(observation?{preserveExistingYouTube:true}:{})},
    );
  }

  // For automatic observation, refuse registry conflicts before changing
  // artifact state. The same verified observation can recover a partial write.
  if (observation && (!priorVerifiedRecord ||
      publicationPackage.publication_result?.video_id !== videoId ||
      publicationPackage.status !== "published" ||
      manifest.publication_assets?.youtube_publication?.video_id !== videoId ||
      manifest.publication_status !== "published")) await writeArtifacts();
  return {
    ...publication,
    ledger,
  };
}

export function extractYouTubeVideoId(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid YouTube URL: ${value}`);
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let videoId = null;

  if (hostname === "youtu.be") {
    videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (hostname === "youtube.com" || hostname === "m.youtube.com") {
    if (parsed.pathname === "/watch") videoId = parsed.searchParams.get("v");
    else {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (["shorts", "live", "embed"].includes(parts[0])) videoId = parts[1] ?? null;
    }
  }

  if (!videoId || !/^[A-Za-z0-9_-]{6,}$/.test(videoId)) {
    throw new Error(`Unsupported or incomplete YouTube URL: ${value}`);
  }
  return videoId;
}

async function readJson(filename) {
  return JSON.parse(await readFile(filename, "utf8"));
}

async function readJsonIfPresent(filename) {
  try {
    return await readJson(filename);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

async function writeJson(filename, value) {
  await writeFile(filename, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function normalizeDate(value, label) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`${label} is not a valid date: ${value}`);
  return date.toISOString();
}
