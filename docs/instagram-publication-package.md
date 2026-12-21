---
title: Instagram Publication Package
document_role: operational
document_kind: package-schema
visibility: public
lifecycle_state: working
update_policy: UP-DEFAULT-REVIEWED
language: en
classification_source: cogentia.js
classification_version: '1'
classification_rule: explicit-metadata
classification_confidence: medium
license: CC BY-SA 4.0
affiliation: Institut Mariani / C.O.R.S.I.C.A., 1 cours Paoli, F-20250 Corte, Corsica
date: '2026-09-15'
status: working-paper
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


# Instagram publication package

`npm run package:instagram` creates a local JSON package for a reviewed manual
Instagram publication. It has no Meta credential, network operation,
scheduling, or publication capability.

```text
source + reviewed draft + resolved configuration
  -> local Instagram package
  -> human editorial and account-context review
  -> manual publication by the responsible person
  -> later human-confirmed ledger record
```

## CLI

```powershell
npm run package:instagram -- `
  artifacts\instagram\draft.json `
  artifacts\config\JeanHuguesRobert.resolved.json `
  artifacts\instagram\ig_20260821_01.package.json
```

The draft requires a stable `id`, `form`, `principal`, caption, an explicit
`media_status` (`planned`, `available`, or `verified`), media with `alt_text`,
immutable source provenance, and a `public_presence` declaration.
Supported local forms are `single_image`, `carousel`, `reel`, and `story`.
This is a package vocabulary, not a claim of current remote API support.

## Public-presence declaration

```json
{
  "public_presence": {
    "editorial_objectives": ["Explain a sourced public position"],
    "distribution_strategy": "principal_selected",
    "fabricated_support": false,
    "autonomous_engagement_optimization": false,
    "opinion_normalization": false
  }
}
```

The validator checks declared means only. It does not assess the merit or
legitimacy of an opinion. `principal_selected` means the principal explicitly
chose the desired distribution objective; it is not an authorization for a
platform action.

## Boundaries

Every output remains `draft`, has `manual_publication_required: true`, and
records `remote_api_call_performed: false`. Packages with planned or merely
available media also retain `media_files_must_be_verified: true`. Account
connection, remote draft, scheduled publication, public publication,
interaction, and paid distribution remain separate governed acts.

## Observed browser routing — 2026-12-21

Principal testimony: selecting an image in Instagram using the hosted
Fracta2 browser is refused for an unknown reason. The same image was
prepared successfully on the Principal's PC ThinkPad.

Until a successful hosted-browser media-selection Reality Test changes
this observation, prefer `thinkpad-chrome` for Instagram composition.
This is a revisable operational routing preference, not a platform
incompatibility or an assertion about the cause of the refusal.

The Navigation Assistant subsequently observed the open Instagram
composer on the ThinkPad, a 0/2200 caption counter and one editable
caption field with a document-local UID. No caption insertion or
publication was performed during that inspection.

Follow-up belongs to [Machine à Publier #45](https://github.com/JeanHuguesRobert/ubikia/issues/45).
