import { mkdir, readFile, writeFile, open, rename, unlink } from "node:fs/promises";
import { randomUUID, createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PUBLICATION_LEDGER_SCHEMA = "ubikia.publication-ledger.v0.1";

const DEFAULT_LEDGER_PATH = fileURLToPath(
  new URL("../../publications/ledger/publications.json", import.meta.url),
);

/**
 * Versioned, secret-free ledger of public appearances.
 *
 * Local artifact runs still write publication.youtube.json under artifacts/
 * (gitignored). The ledger is the durable, repository-visible memory of URLs.
 * Platforms themselves also act as recoverability backups: what was uploaded
 * can often be re-exported or re-linked from the platform UI.
 */
export async function upsertPublicationLedgerEntry(entry, {
  ledgerPath = DEFAULT_LEDGER_PATH,
  reconcileObserved = false,
  reconcileRevision = null,
  recoverPublicSnapshot = false,
  preserveExistingYouTube = false,
} = {}) {
  if (!entry || typeof entry !== "object") {
    throw new TypeError("ledger entry must be an object");
  }
  if (!entry.platform) throw new Error("entry.platform is required");
  if (!entry.url) throw new Error("entry.url is required");

  const absoluteLedger = path.resolve(ledgerPath);
  await mkdir(path.dirname(absoluteLedger), { recursive: true });

  // Serialize cooperating writers and replace the file atomically. A busy
  // lock is a recoverable conflict, never permission to overwrite.
  const lockPath = absoluteLedger + ".lock";
  let lock;
  try { lock = await open(lockPath, "wx", 0o600); }
  catch (error) { if (error.code === "EEXIST") throw new Error("publication_ledger_busy"); throw error; }
  let temporary;
  try {
    await lock.writeFile(JSON.stringify({pid:process.pid,created_at:new Date().toISOString()}));
    const original = await readTextIfPresent(absoluteLedger);
    const ledger = original === null ? emptyLedger() : JSON.parse(original);
    if (ledger.schema !== PUBLICATION_LEDGER_SCHEMA || !Array.isArray(ledger.entries)) {
      throw new Error("Unexpected publication ledger schema");
    }
    const normalized = normalizeEntry(entry);
    const entries = [...ledger.entries];
    const index = entries.findIndex(candidate => candidate.id === normalized.id);
    const prior = index >= 0 ? entries[index] : null;
    if (preserveExistingYouTube) {
      if (normalized.platform !== "youtube" || normalized.evidence?.remote_verification !== "confirmed")
        throw Error("youtube_verified_observation_required");
      if (entries.some(e=>e.id!==normalized.id && e.platform==="youtube" &&
         (e.platform_id===normalized.platform_id || e.evidence?.video_sha256===normalized.evidence.video_sha256)))
        throw Error("youtube_publication_locator_conflict");
      if (prior) {
        if (prior.platform!==normalized.platform || prior.canonical_url!==normalized.canonical_url ||
            prior.visibility!==normalized.visibility || prior.title!==normalized.title ||
            Date.parse(prior.published_at)!==Date.parse(normalized.published_at) ||
            prior.evidence?.video_sha256!==normalized.evidence.video_sha256 ||
            prior.evidence?.remote_verification!=="confirmed")
          throw Error("youtube_publication_observation_conflict");
        return {ledgerPath:absoluteLedger,entry:prior,entry_count:entries.length,changed:false};
      }
    }
    if (recoverPublicSnapshot) {
      if (reconcileObserved || reconcileRevision !== null) throw Error("publication_recovery_mode_conflict");
      if (entries.some(e => e.id!==normalized.id &&
          (e.canonical_url===normalized.canonical_url ||
           (normalized.platform_id && e.platform===normalized.platform && e.platform_id===normalized.platform_id))))
        throw Error("publication_locator_conflict:"+normalized.id);
      const next = recoverSubstackSnapshot(prior, normalized);
      if (next === prior) return {ledgerPath:absoluteLedger, entry:prior, entry_count:entries.length, changed:false};
      if (prior) entries[index]=next; else entries.push(next);
    } else if (reconcileRevision !== null) {
      if (reconcileObserved) throw Error("publication_revision_mode_conflict");
      const next = appendObservedRevision(prior, normalized, reconcileRevision);
      if (next === prior) return {ledgerPath:absoluteLedger, entry:prior, entry_count:entries.length, changed:false};
      entries[index] = next;
    } else if (reconcileObserved) {
      const snapshots = [["published_html","body_html_sha256"],["published_text","published_text_sha256"]]
        .filter(([field])=>Object.hasOwn(normalized,field));
      if (normalized.status !== "published" || normalized.visibility !== "public" ||
          normalized.evidence?.remote_verification !== "confirmed" ||
          !snapshots.length || !snapshots.every(([field,digest]) =>
            typeof normalized[field]==="string" && normalized[field].trim() &&
            createHash("sha256").update(normalized[field]).digest("hex")===normalized.evidence[digest]))
        throw new Error("publication_observation_required");
      if (entries.some(e => e.id!==normalized.id &&
          (e.canonical_url===normalized.canonical_url ||
           (normalized.platform_id && e.platform===normalized.platform && e.platform_id===normalized.platform_id))))
        throw new Error("publication_locator_conflict:" + normalized.id);
      if (prior) {
        const sameSource = ["repository", "path", "commit"].every(k => prior.source?.[k] === normalized.source?.[k]) &&
          (!prior.source?.source_sha256 || prior.source.source_sha256 === normalized.source?.source_sha256);
        const sameSnapshot = snapshots.every(([,digest])=>prior.evidence?.[digest]===normalized.evidence[digest]);
        if (prior.status!=="published" || prior.visibility!=="public" ||
            prior.platform !== normalized.platform || prior.canonical_url !== normalized.canonical_url ||
            prior.title!==normalized.title || (prior.subtitle??"")!==(normalized.subtitle??"") ||
            !sameSource || !sameSnapshot) {
          throw new Error("publication_observation_conflict:" + normalized.id);
        }
        // Historical receipt already proves this exact public body. Do not
        // change its original dates, text, provenance or evidence on replay.
        return { ledgerPath: absoluteLedger, entry: prior, entry_count: entries.length, changed: false };
      }
    }
    if (recoverPublicSnapshot) {
      // The public recovery mode has already admitted the exact snapshot.
    } else if (reconcileRevision !== null) {
      // Existing appearance and initial snapshot stay immutable. Only the
      // validated revision history was extended under this same lock.
    } else if (prior) {
      // Unspecified optional fields must not disappear on generic upsert.
      const merged = {...prior, ...Object.fromEntries(Object.entries(normalized).filter(([k,v]) =>
        Object.hasOwn(entry,k) || v !== null && !Object.hasOwn(prior,k)))};
      if (isDeepStrictEqual(merged, prior)) return {ledgerPath:absoluteLedger, entry:prior, entry_count:entries.length, changed:false};
      entries[index] = {...merged, updated_at: new Date().toISOString()};
    } else entries.push(normalized);
    // Keep the existing chronological ordering of the generic registry.
    entries.sort((a,b)=>(a.published_at??a.recorded_at??"").localeCompare(b.published_at??b.recorded_at??""));
    const updated = {...ledger, updated_at: new Date().toISOString(), entries};
    temporary = absoluteLedger + "." + randomUUID() + ".tmp";
    await writeFile(temporary, JSON.stringify(updated, null, 2) + "\n", {encoding:"utf8", flag:"wx"});
    if (await readTextIfPresent(absoluteLedger) !== original) throw new Error("publication_ledger_changed");
    await rename(temporary, absoluteLedger);
    temporary = undefined;
    return { ledgerPath:absoluteLedger, entry:entries.find(e=>e.id===normalized.id), entry_count:entries.length, changed:true };
  } finally {
    if (temporary) await unlink(temporary).catch(()=>{});
    await lock.close();
    await unlink(lockPath);
  }
}

export function publicationEntryFromYouTubeRecord(publication, {
  slug = null,
  source = null,
  notes = null,
} = {}) {
  if (!publication?.video_id && !publication?.url) {
    throw new Error("YouTube publication record is incomplete");
  }

  const videoId = publication.video_id
    ?? extractIdFromUrl(publication.url);
  const id = `youtube:${videoId}`;

  return normalizeEntry({
    id,
    platform: "youtube",
    url: publication.url,
    canonical_url: publication.canonical_url
      ?? `https://www.youtube.com/watch?v=${videoId}`,
    platform_id: videoId,
    title: publication.title ?? null,
    visibility: publication.visibility ?? null,
    status: publication.status ?? "published",
    published_at: publication.published_at ?? null,
    recorded_at: publication.recorded_at ?? new Date().toISOString(),
    recorded_by: publication.recorded_by ?? null,
    evidence: publication.evidence ?? {
      type: "human_confirmation",
      remote_verification: "not_performed",
    },
    authenticity: publication.authenticity ?? null,
    slug,
    source,
    product: {
      kind: "audiovisual_essay",
      form: "spoken_essay_script",
      platform_package: "youtube",
    },
    platform_as_backup: true,
    local_artifact_directory: slug
      ? `artifacts/audible/${slug}`
      : null,
    notes,
  });
}

export function defaultPublicationLedgerPath() {
  return DEFAULT_LEDGER_PATH;
}

function normalizeEntry(entry) {
  const platform = String(entry.platform).toLowerCase();
  const platformId = entry.platform_id ?? entry.video_id ?? null;
  const id = entry.id ?? (platformId ? `${platform}:${platformId}` : null);
  if (!id) throw new Error("entry.id or entry.platform_id is required");

  return {
    id,
    platform,
    url: entry.url,
    canonical_url: entry.canonical_url ?? entry.url,
    platform_id: platformId,
    title: entry.title ?? null,
    visibility: entry.visibility ?? null,
    status: entry.status ?? "published",
    published_at: entry.published_at ?? null,
    recorded_at: entry.recorded_at ?? new Date().toISOString(),
    recorded_by: entry.recorded_by ?? null,
    evidence: entry.evidence ?? null,
    authenticity: entry.authenticity ?? null,
    slug: entry.slug ?? null,
    source: entry.source ?? null,
    product: entry.product ?? null,
    platform_as_backup: entry.platform_as_backup !== false,
    local_artifact_directory: entry.local_artifact_directory ?? null,
    notes: entry.notes ?? null,
    ...Object.fromEntries(["subtitle","published_at_display","published_text","published_html","appearance_trace"].filter(k=>Object.hasOwn(entry,k)).map(k=>[k,entry[k]])),
  };
}

const sha256 = s => createHash("sha256").update(s).digest("hex");

// Old consumers retain the initial appearance. Consumers needing the
// current observed revision use this projection, not a second appearance.
export function latestPublicationSnapshot(entry) {
  const last = entry?.revisions?.at(-1);
  return last ? {...entry, ...last, published_at:entry.published_at} : entry;
}

// Retrospective observation is not a recreated publication receipt.
 // Preserve earlier metadata and provenance; never substitute a different body
 // for a known snapshot, or infer the original version from a later capture.
function recoverSubstackSnapshot(prior, next) {
  const valid=next.platform==="substack" && /^substack:[1-9][0-9]*$/.test(next.id) &&
    next.id==="substack:"+next.platform_id && next.url===next.canonical_url &&
    /^https:\/\/[a-z0-9-]+\.substack\.com\/p\/[a-zA-Z0-9_-]+$/.test(next.url) &&
    next.status==="published" && next.visibility==="public" &&
    typeof next.title==="string" && next.title.trim() && typeof next.subtitle==="string" &&
    typeof next.published_at==="string" && Number.isFinite(Date.parse(next.published_at)) &&
    next.evidence?.type==="public_substack_api_retrospective" &&
    next.evidence.remote_verification==="confirmed" && next.evidence.post_id===next.platform_id &&
    typeof next.published_html==="string" && next.published_html.trim() &&
    sha256(next.published_html)===next.evidence.body_html_sha256 && next.source===null;
  if(!valid)throw Error("publication_recovery_invalid");
  if(!prior)return next;
  if(prior.id!==next.id||prior.platform!==next.platform||prior.platform_id!==next.platform_id||
     prior.url!==next.url||prior.canonical_url!==next.canonical_url||prior.status!==next.status||
     prior.visibility!==next.visibility||prior.title!==next.title||
     (prior.subtitle!=null&&prior.subtitle!==next.subtitle)||
     (prior.published_at!=null&&new Date(prior.published_at).toISOString()!==next.published_at))
    throw Error("publication_recovery_identity_conflict:"+next.id);
  const latest=latestPublicationSnapshot(prior);
  if(typeof latest.published_html==="string"){
    if(sha256(latest.published_html)!==next.evidence.body_html_sha256)
      throw Error("publication_recovery_snapshot_conflict:"+next.id);
    return prior;
  }
  if(prior.evidence?.body_html_sha256&&prior.evidence.body_html_sha256!==next.evidence.body_html_sha256)
    throw Error("publication_recovery_snapshot_conflict:"+next.id);
  return {...prior,subtitle:prior.subtitle??next.subtitle,published_at:prior.published_at??next.published_at,
    published_html:next.published_html,
    evidence:{...next.evidence,prior_receipt:prior.evidence??null,observed_at:next.recorded_at}};
}

function appendObservedRevision(prior, next, plan) {
  const previous = plan?.expected_previous_sha256, expected = plan?.expected_body_html_sha256;
  const digest = /^[a-f0-9]{64}$/;
  const retrospective = plan?.source_role==="editorial_complement";
  const latest = latestPublicationSnapshot(prior);
  if (!prior || (plan?.source_role!==undefined&&!retrospective) || !digest.test(previous||"") || !digest.test(expected||"") || previous===expected ||
      prior.platform!=="substack" || next.platform!=="substack" ||
      prior.id!==next.id || prior.platform_id!==next.platform_id ||
      prior.url!==next.url || prior.canonical_url!==next.canonical_url ||
      prior.status!=="published" || prior.visibility!=="public" ||
      next.status!=="published" || next.visibility!=="public" ||
      prior.published_at!==next.published_at || prior.title!==next.title ||
      (prior.subtitle??"")!==(next.subtitle??"") ||
      (retrospective?
        (!["public_substack_api_retrospective","public_substack_api_existing_post_revision"].includes(latest.evidence?.type) ||
         latest.evidence.post_id!==prior.platform_id || next.evidence?.type!=="public_substack_api_existing_post_revision" ||
         next.evidence.post_id!==prior.platform_id || next.evidence.source_role!=="editorial_complement" ||
         next.evidence.previous_body_html_sha256!==previous || Object.hasOwn(next.evidence,"draft_id")):
        (prior.source?.repository!==next.source?.repository || prior.source?.path!==next.source?.path ||
         latest.evidence?.type!=="public_substack_api_and_bound_draft_id" ||
         next.evidence?.type!=="public_substack_api_and_bound_draft_id")) ||
      !/^[\w.-]+\/[\w.-]+$/.test(next.source?.repository||"") ||
      typeof next.source?.path!=="string" || !next.source.path.endsWith(".md") ||
      next.source.path.split("/").some(s=>!s||s==="."||s==="..") ||
      !/^[a-f0-9]{40}$/.test(next.source?.commit||"") || !digest.test(next.source?.source_sha256||"") ||
      next.evidence?.remote_verification!=="confirmed" ||
      typeof next.published_html!=="string" || sha256(next.published_html)!==expected ||
      next.evidence.body_html_sha256!==expected)
    throw Error("publication_revision_invalid");
  const history=prior.revisions??[];
  if(!Array.isArray(history))throw Error("publication_revision_history_invalid");
  if(typeof latest.published_html!=="string"||sha256(latest.published_html)!==latest.evidence?.body_html_sha256)
    throw Error("publication_revision_baseline_invalid");
  const last=history.at(-1);
  if(last?.previous_body_html_sha256===previous && latest.evidence.body_html_sha256===expected &&
     isDeepStrictEqual(last.source,next.source))return prior;
  if(latest.evidence.body_html_sha256!==previous)throw Error("publication_revision_conflict:"+prior.id);
  return {...prior,revisions:[...history,{
    previous_body_html_sha256:previous,published_html:next.published_html,source:next.source,
    recorded_at:next.recorded_at,recorded_by:next.recorded_by,evidence:next.evidence,
    remote_updated_at:next.evidence.remote_updated_at??null
  }]};
}

function emptyLedger() {
  return {
    schema: PUBLICATION_LEDGER_SCHEMA,
    updated_at: new Date().toISOString(),
    notes: defaultNotes(),
    entries: [],
  };
}

function defaultNotes() {
  return [
    "This ledger is the repository-visible memory of publication appearances.",
    "Detailed media binaries remain local under artifacts/ (gitignored).",
    "Platforms also act as recoverability backups: uploaded material can often be re-downloaded or re-linked from the platform.",
  ];
}

function extractIdFromUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    }
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

async function readTextIfPresent(filename) {
  try {
    return await readFile(filename, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}
