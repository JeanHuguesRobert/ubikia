---
document_role: source
document_kind: public-essay
visibility: public
lifecycle_state: active
classification_source: cogentia.js
classification_version: '1'
classification_rule: public-essay
classification_confidence: strong
license: CC BY-SA 4.0
affiliation: Institut Mariani / C.O.R.S.I.C.A., 1 cours Paoli, F-20250 Corte, Corsica
language: en
date: '2026-09-15'
update_policy: UP-DEFAULT-REVIEWED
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


# Publication memory

This directory holds **version-controlled publication memory** for Ubikia.

## Why it exists

Local rendering still produces rich artifacts under `artifacts/` (gitignored):

```text
spoken scripts, segments, masters, MP4 packages, publication.youtube.json
```

Those files are operational working copies. They must not be the only place where public URLs live.

The **publication ledger** records durable appearances:

```text
source / derived product
  → reviewed package
  → human publication on a platform
  → ledger entry with URL
```

## Platform as backup

Publication platforms are not the source of truth for doctrine.  
They do, however, act as a practical **recoverability backup**:

- a public YouTube video can usually be re-downloaded or re-linked;
- metadata and comments may preserve context that local disks lose;
- the ledger stores the stable URL so the corpus can find the appearance again.

Ubikia therefore keeps:

1. **source and derived product** in the corpus repositories;
2. **URL ledger entries** here (inspectable, diffable, no secrets);
3. **local media artifacts** on disk when regenerating or packaging;
4. **platform copies** as recoverable appearances, not masters of meaning.

## Files

| Path | Role |
|------|------|
| `ledger/publications.json` | Machine-readable ledger of known public appearances |
| `ledger/substack-navigation.json` | Observed inter-article links and version-bound editorial proposals; not a second appearance ledger |
| `README.md` | This note |
| [`2026-10-25-manifeste-possibiliste.md`](2026-10-25-manifeste-possibiliste.md) | Local Substack package for review; no remote draft or publication is recorded |
| [`2026-10-25-manifeste-possibiliste-review.md`](2026-10-25-manifeste-possibiliste-review.md) | Review checklist and separately mandated handoff |

## Updating the ledger

After a human confirms a YouTube upload:

```powershell
node --env-file=.env cli/audible-record-youtube.js `
  artifacts/audible/<slug> `
  https://youtu.be/<VIDEO_ID> `
  public `
  "Jean Hugues Noël Robert"
```

The command still writes the local `publication.youtube.json` under `artifacts/`, and **also upserts** the versioned ledger entry.

## Continuations

See:

- handoff + deferred packages: [`research/audible_stable_baseline_and_continuations.md`](../research/audible_stable_baseline_and_continuations.md)
- registry study: [`research/publication_registry_exploration.md`](../research/publication_registry_exploration.md)

Short list:

- human-readable generated index (`publications/index.md`) from this ledger;
- richer multi-platform ledger fields (Substack, Medium, X, …);
- optional related GitHub issue/PR links on each entry (GitHub = work audit, not catalog);
- automatic reconciliation against platform APIs (optional, never silent public publish);
- return-to-corpus feedback links from each appearance;
- optional signed export of ledger + source commits for archival packages.
