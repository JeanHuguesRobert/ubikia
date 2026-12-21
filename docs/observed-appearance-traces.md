---
title: Observed appearance traces
document_role: operational
document_kind: implementation-note
visibility: public
lifecycle_state: experimental
status: working
date: '2026-09-06'
related_documents:
  - ubikia/docs/publication_layer.md
  - ubikia/research/publication_registry_exploration.md
  - inseme#61
  - inseme#63
classification_source: cogentia.js
classification_version: '1'
classification_rule: explicit-metadata
classification_confidence: medium
legacy_document_role: documentation
license: CC BY-SA 4.0
affiliation: Institut Mariani / C.O.R.S.I.C.A., 1 cours Paoli, F-20250 Corte, Corsica
language: en
update_policy: UP-DEFAULT-REVIEWED
review:
  status: unreviewed
  reviewed_by: []
provenance:
  origin_type: unknown
  origin_repository: unknown
  origin_ref: unknown
  origin_date: unknown
  derived_from: []
---


# Observed appearance traces

## Purpose

An observed appearance is the smallest durable record of something that
actually appeared on an external publication platform. It is a source fact for
publication memory, not a claim about meaning, persona, mandate, impact, or
editorial intent.

The initial implementation is `ubikia.observed-appearance.v0.1` in
`src/publication/appearance-trace.js`.

## Boundary with COP

This format is deliberately an Ubikia source record, **not** itself a COP
`TraceDescriptor`. COP trace-centric work in Inseme issues #61 and #63 owns
the generic shared contract. `registerObservedAppearanceInCop()` in
`src/publication/cop-trace-adapter.js` bridges the two by calling injected COP
factories; it does not copy the COP schemas or event-envelope implementation.

```text
observed appearance
  -> external TraceRef / TraceDescriptor
  -> COP TraceObservation registration Event
  -> separate Assertion / EvidenceRelation / Projection
```

The registration event is attributable to the observer and explicitly states
`cop_originated: false`. Its descriptor points to the immutable appearance
record by identity, integrity hash and locator; it does not duplicate the
published text nor turn it into an assertion.

## Required observed core

```text
id
platform
kind
text_snapshot
text_snapshot_sha256
visibility
observed_at + precision
observed_by
publisher
locator
```

`canonical_url` is nullable. When a platform does not expose a direct stable
URL for a comment, `retrieval_locator` may retain the parent URL and minimal
locating context. A missing direct URL is recorded as missing; it is never
fabricated.

`observed_at_precision` prevents false temporal accuracy. Valid use includes
`exact`, `day`, `month`, `year`, `approximate`, and `unknown`.

## Later observations are appended

A later readback can reveal a direct comment permalink, a platform identifier,
an edit marker, or a more precise displayed time. It MUST create a separate
`ubikia.appearance-locator-observation.v0.1` record that points to the first
appearance by `appearance_ref`; it does not rewrite the earlier source fact.

```text
first observation: comment text + parent retrieval locator
later observation: direct comment locator + displayed edit marker
```

This is a small, concrete precursor to the COP rule that new traces affect
projections and assertions without erasing earlier traces.

## Deliberately excluded

The source record does not contain persona, role, political classification,
source derivation, mandate, intended audience, engagement, or impact. Those
are revisable interpretations and must be recorded separately with their
basis, author, review state, and schema version.

## Durable placement

The factual record belongs first to the represented Principal's TwinRoot. For
Jean Hugues Noel Robert, public appearances are partitioned by platform and
calendar period under `appearance-log/`. Ubikia supplies the adapter,
validation, and later projections; it is not the sole owner of every
Principal's source facts.

Fixed calendar paths make locations predictable. Segments may later be sealed
by volume or time without changing earlier records.

## Verification of an own comment — 21 December 2026

`src/publication/own-comment-observer.js` reuses the observed-appearance
record for a Principal's own contribution after the human publishing
gesture. It requires the expected parent, publisher and final text (including
known human corrections), an independent channel observation of the published
comment and an observed stable comment locator. Whitespace normalization
serves only correlation; the stored snapshot retains the actual observed text.
An authenticated observation is restricted by default, not proof of a public
audience. Unknown direct locators, different text and uncertain attribution
remain waiting, not automatically published.

`prepareOwnCommentReconciliation` compares the result with supplied existing
appearance records and later locator observations. It returns an immutable
candidate, an already-recorded result or a conflict; it does not write.
An old locatorless appearance with matching text is not silently duplicated.
The existing Principal-owned appearance log remains the factual source.
No new personal directory, interaction registry or automatic publisher is
introduced. The existing COP trace adapter remains the registration boundary.
Fixture qualification is distinct from live observation and authorized custody.

## Persistent reconciliation — 21 December 2026

The reusable operator-side functions in src/publication/appearance-journal.js
plan and reconcile an append to the existing appearance-log calendar layout.
Both public and restricted custody snapshots are checked for duplicates,
conflicts, record integrity and visibility. Dry-run is the default.
The GitHub custody adapter in src/publication/github-appearance-journal.js
verifies the configured repository visibility, reads pinned revisions,
appends exactly one validated record, uses a non-forced ref update and
independently reads the resulting history. An unchanged replay returns
already_recorded. This does not grant authorization to write, promote a
restricted record to public, or publish a social-media comment.

Reality Test: authorized operator-side reconciliation of an already
published own comment into restricted custody succeeded, with independent
readback and an idempotent replay. No restricted content or locator is
included here. The next increment is to connect this operator capability
to the existing composition receipt, scoped browser-event continuation
and COP effect admission, then prove a restart-safe end-to-end handoff.
A click or navigation event alone is not evidence of publication.
A changed final text requires a verified correlation, not an inference
from a draft. Inseme #204 remains the owner of the subsequent reference-only
interaction projection. No new scheduler or directory is introduced.
