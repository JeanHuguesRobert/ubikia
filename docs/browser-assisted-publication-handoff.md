---
document_role: operational
document_kind: documentation
visibility: public
lifecycle_state: active
language: en
date: "2026-11-23"
last_modified_at: "2026-11-23"
license: CC BY-SA 4.0
affiliation: Institut Mariani / C.O.R.S.I.C.A., 1 cours Paoli, F-20250 Corte, Corsica
update_policy: UP-DEFAULT-REVIEWED
---

# Browser-assisted publication handoff: Ubikia → Cogentia Navigation Assistant

Owning packet: [Ubikia #45](https://github.com/JeanHuguesRobert/ubikia/issues/45).

This extends the existing audible YouTube pipeline. It is **not** a second media renderer, browser implementation or publication ledger. Ubikia prepares a deterministic reviewable handoff; Cogentia supplies the authorized page/form/browser effects; the existing Ubikia ledger retains verified publication memory.

## Before handoff

Finish the existing Ubikia steps: finalize spoken review, render audio, create video and generate the YouTube package. A prepared package must contain:

- manifest.json, youtube-package.json, review.json, spoken.reviewed.md;
- the actual .mp4 referenced by both manifest and package;
- nonempty title and description;
- a pinned source repository/path/40-digit commit, or an exact Facebook permalink and verified local source snapshot;
- an existing upload account session on the correct hosted browser.

An incomplete, unreviewed, missing or altered package is refused. The CLI hashes the actual MP4 and reviewed transcript; checks their hashes against recorded manifests; and checks the publication ledger for a matching previously published video hash. The review source commit is recorded but not independently fetched or cryptographically verified by the CLI. A separate Git source preflight establishes that provenance if needed.

## Prepare the handoff without remote effects

Use an exact URL *observed in the current YouTube Studio browser session*, not a guessed uploader URL:

    node cli/browser-publication-handoff.js \
      --artifact artifacts/audible/your-reviewed-episode \
      --expected-url 'https://studio.youtube.com/<actual-current-page>' \
      --source-repo JeanHuguesRobert/barons-Mariani \
      --source-path publications/<actual-source>.md \
      --source-commit <40-character-source-commit> \
      --ledger publications/ledger/publications.json

For an original Facebook publication with no Git source commit, use the same command with `--source-url <exact-facebook-post-permalink>` instead of the three Git source arguments. The artifact must contain the captured `source.md`. The handoff binds the permalink to package metadata and hashes the snapshot against the render manifest and the author review; it also checks that the rendered narration matches the reviewed transcript. It attests local snapshot integrity, not a new verification of Facebook's live content. No Git commit is invented.

The command prints a JSON handoff with status prepared_for_dom_binding_and_admission. It does not open the browser, upload bytes, create a platform draft, change visibility, write a ledger entry or send a message. To persist a copy of the output for review, redirect it to an explicitly selected private artifact location. **Do not check absolute local file paths into a public repo.**

The file path in the handoff is the **planner host** path. If the prepared MP4 lives on the ThinkPad but the browser is hosted on Fracta2, stage the reviewed media on Fracta2 and recheck its SHA-256 and browser access there. Do not send Windows paths to a Linux CDP file selection. Access permissions must permit the hosted browser Unix identity to read the file.

## Guided browser stage

1. Verify the authenticated account/channel, tab identity and exact current URL using the Navigation Assistant. If the URL changes, return to the handoff source and review it.
2. Inspect the actual DOM and bind the title, description, file input and any other required platform controls. There are deliberately **no stored field indexes**, because platform forms change.
3. Apply browser.form.fill only under its existing COP form mandate, with contenteditable where appropriate.
4. For browser.form.upload, verify the existing effective COP selection mandate and admit the exact file path, URL and tab under it. A covered upload does not require another human approval. A successful FileList read proves selection and access; it is **not proof that the platform uploaded or published** the file.
5. Collect the platform-specific processing state and immutable video ID/URL. Prepare the complete interface for the Principal’s final publication gesture. Keep preparatory navigation and editing separate from public dissemination. The ordinary workflow reserves the publication gesture to the Principal; an exceptional agent publication requires an effective specific delegation covering it, not just a review of the media. Do not ask the Principal to repeat a publishing decision already made.

The prepare-only plan never confers authority or calls John. The browser agent binds the proposed operations to live, verified page fields at execution time and produces its own COP receipts.

## After an observed publication

After the Principal’s publication gesture, observe the resulting appearance and independently verify the platform evidence; use the **existing** Ubikia recording path. Do not require a second human confirmation merely to observe or reconcile a verified publication:

    npm run audible:record:youtube -- \
      artifacts/audible/your-reviewed-episode \
      https://youtu.be/<verified-video-id> \
      <observed-visibility> \
      '<responsible-actor>' \
      <actual-published-at>

This populates publication.youtube.json and publications/ledger/publications.json through their established schemas. The record command currently classifies provider verification as not_performed unless a separate verifier supplies evidence; do not convert a browser file-selection receipt into a claim of remote publication. Review the resulting ledger entry, publication URL, visibility and provenance against the platform receipt before committing.

## Historical reality probe

The previously published Marche du Soleil video is in publications/ledger/publications.json as youtube:zWxGO7Vh1s4, with its 22 November 2026 provenance, platform verification and video SHA-256. The actual MP4, manifest and reviewed transcript remain under C:\tweesic\ubikia\artifacts\audible\marche-du-soleil-2026-11-21 on the ThinkPad.

A fresh handoff of that existing package must fail with PACKAGE_NOT_PREPUBLICATION because it is already marked published. Reading its ledger evidence is a **read-only replay**, not another network verification or permission to upload twice. New publications should be piloted with a freshly reviewed package.

## Validation

    npm test

The suite verifies hash mismatch rejection, prior-publication detection, review enforcement, exact Studio origin binding, refusal of unsafe file paths, the CLI prepare-only boundary, Windows-style absolute cover paths and read-only ledger replay. The ordinary acceptance target is fully prepared content and interface, one Principal publication gesture, then automatic observation and reconciliation. The YanUg Reality Test has qualified control recognition but not yet admitted all preparatory clicks; see the linked #45 checkpoint and Cogentia #285. Exceptional agent publication is a separate authority question, not a prerequisite to this workflow.

## Principal clarification — 2 January 2027

The Principal explicitly prefers the ordinary manual final publication
gesture, provided the preparation and post-publication processing are
largely automated. This confirms the 20 December extension of #45:
prepare / compose / Principal gesture / observe / reconcile. The actual
John v15 standing scope permits governed file selection, excludes public
publication, and its document-consultation navigation purpose does not
yet cover the preparatory clicks. The latter is the concrete capability
and admission gap to resolve with Cogentia #285, not a reason to require
agent authority to publish. A specifically commissioned exceptional
publication must be independently admitted under an effective delegation;
no live exceptional YouTube publication route is established by this note.

## Automatic public readback — YouTube

After the initial file selection and before the Principal's publication
gesture, retain the exact Studio video ID, channel ID, reviewed title,
local video SHA-256, intended public visibility and actual binding time
(`video_id`, `channel_id`, `title`, `video_sha256`, `visibility`,
`bound_at`) in the private work artifact. Do not select a video by title
alone or invent a draft binding. The existing recording command accepts
`--observe-plan <bound-video.json>` in addition to its ordinary arguments.
The library entrypoint `recordYouTubePublication` accepts
`publicObservationPlan` for the same operation. The plan is not a
publication instruction or a new ledger.

The observer performs bounded public GETs to the channel's Atom feed
and YouTube oEmbed, matching the bound ID, channel, title and publication
time. If the video is absent, unlisted, still processing or the public
evidence does not match, it returns waiting without recording a publication.
It verifies the local file hash against the package and manifest, but
does not claim to verify the remotely transcoded video bytes. A confirmed
result uses the existing locked ledger upsert and publication artifacts;
replays preserve verified historical evidence and conflicting identifiers
are refused. This is a callable observation/reconciliation operation,
not yet an installed event continuation or an automatic browser draft
binding. The feed covers recent public videos only; other visibility
modes are outside this first adapter.
