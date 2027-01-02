#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { readFile } from "node:fs/promises";

import { recordYouTubePublication } from "../src/audible/record-publication.js";

const args = process.argv.slice(2);
const observeIndex = args.indexOf("--observe-plan");
let publicObservationPlan = null;
if (observeIndex !== -1) {
  if (!args[observeIndex+1] || args.indexOf("--observe-plan",observeIndex+1)!==-1)
    throw Error("--observe-plan requires one JSON file");
  publicObservationPlan = JSON.parse(await readFile(args[observeIndex+1],"utf8"));
  args.splice(observeIndex,2);
}
const [outputDirectory, url, visibility = "public", recordedByArgument, publishedAt] = args;
const recordedBy = recordedByArgument ?? process.env.UBIKIA_REVIEWER ?? null;

if (!outputDirectory || !url) {
  console.error(
    "Use: npm run audible:record:youtube -- <artifact-directory> <youtube-url> [visibility] [recorded-by] [published-at] [--observe-plan <bound-video.json>]",
  );
  process.exit(1);
}

const publication = await recordYouTubePublication({
  outputDirectory,
  url,
  visibility,
  recordedBy,
  publishedAt,
  publicObservationPlan,
  slug: path.basename(path.resolve(outputDirectory)),
});

if (publication.status === "waiting") {
  console.log(JSON.stringify(publication,null,2));
  process.exit(0);
}

console.log(JSON.stringify({
  output: path.resolve(outputDirectory),
  status: publication.status,
  platform: publication.platform,
  url: publication.url,
  video_id: publication.video_id,
  visibility: publication.visibility,
  published_at: publication.published_at,
  recorded_by: publication.recorded_by,
  remote_verification: publication.evidence.remote_verification,
  publication: path.resolve(outputDirectory, "publication.youtube.json"),
  package: path.resolve(outputDirectory, "youtube-package.json"),
  manifest: path.resolve(outputDirectory, "manifest.json"),
  ledger: publication.ledger?.ledgerPath ?? null,
  ledger_entry_id: publication.ledger?.entry?.id ?? null,
}, null, 2));
