---
document_role: source
document_kind: documentation
visibility: public
lifecycle_state: active
classification_source: cogentia.js
classification_version: '1'
classification_rule: documentation
classification_confidence: medium
title: Ubikia Publication Layer
author: Jean Hugues Noël Robert
canonical_url: https://github.com/JeanHuguesRobert/ubikia/blob/main/docs/publication_layer.md
date: '2026-05-23'
last_modified_at: '2026-12-30'
status: draft
related_documents:
  - ubikia/docs/concepts.md
  - ubikia/docs/derivation_workflow.md
provenance:
  origin_type: repository
  origin_repository: JeanHuguesRobert/ubikia
  origin_ref: 79c781a2
  origin_date: '2026-05-23'
  derived_from: []
review:
  status: unreviewed
  reviewed_by: []
license: CC BY-SA 4.0
affiliation: Institut Mariani / C.O.R.S.I.C.A., 1 cours Paoli, F-20250 Corte, Corsica
language: en
update_policy: UP-DEFAULT-REVIEWED
---


# Ubikia Publication Layer
## Platform Packages, Publication Ledger, and Supervised Distribution

---

## 1. Purpose

This document defines the publication layer of Ubikia.

The publication layer is the component that prepares, tracks, and eventually automates the appearance of derived products on publication platforms.

It is not the author of the corpus.

It is not a writing agent.

It is a publication support layer.

Its task is to help derived products appear in the right scene, under the right form, with the right metadata, while preserving provenance and human control.

---

## 2. Position in Ubikia

Ubikia manages the full derivation chain:

```text
source corpus
  ↓
derived product
  ↓
review
  ↓
publication package
  ↓
publication
  ↓
ledger
  ↓
return to corpus
```

The publication layer begins after a derived product has reached reviewable or approved status.

It should not rewrite the source.

It should not silently alter the derived product.

It should not publish consequential materials without human approval.

---

## 3. Core Principle

The core principle is:

> Publication is an appearance of a derived product, not the source itself.

A source may produce a blog essay.

The blog essay may be published on Substack.

The same blog essay may later be adapted for Medium.

Each publication should remain connected to:

- the source corpus;
- the derived product;
- the persona;
- the platform;
- the publication date;
- the publication status;
- the review status;
- the public URL, when available;
- any feedback returned to the corpus.

---

## 3.1 Observed Appearance Is Not Its Interpretation

> Do not take a representation for the reality it represents.

A publication record is not a claim to have captured the complete meaning of
an external act. It must preserve the distinction between:

```text
observed appearance
!= interpretation of that appearance
!= model used to classify that interpretation
```

The immutable evidentiary core records only what was actually observed after
publication: the displayed text or a faithful snapshot, publication URL or the
best available retrieval locator, visibility, observed timestamps, material
publisher, and minimal parent context (for example, the post to which a
comment replies).

Roles, mandates, personas, themes, audiences, political meaning, source
relations, and claims about impact are separate, versioned interpretations.
They may be corrected, supplemented, or superseded without overwriting the
observed core. A classification must name its schema/version, basis, author,
and review status. It must never be rendered as a raw fact.

This allows the representation model to evolve. A future schema may divide one
role into several, join several appearances into one campaign sequence, or
reclassify a persona without falsifying the original publication trace.

---

## 4. Publication Package

A **publication package** is the platform-specific bundle needed to publish or manually copy a derived product.

It may contain:

- title;
- subtitle;
- slug;
- excerpt;
- body;
- tags;
- categories;
- canonical source link;
- canonical public link;
- author / persona;
- publication date;
- image or thumbnail;
- image alt text;
- platform-specific formatting notes;
- announcement posts;
- review checklist;
- publication status.

### Positive transparency of AI assistance

Apply the [Principal's public communication clarification of 30 December 2026](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/derived_products.md#disclosure-positive-public-communication--principal-clarification-2026-12-30). Preserve actual material AI contributions in source frontmatter and reader-facing presentation. In a standalone blog or newsletter article, include the concise role-specific credit in the rendered body, since platform export may strip frontmatter. Social and other short formats may use a context-appropriate credit or linked editorial presentation. Do not downgrade predominant AI drafting to proofreading or generic assistance, invent human review, or create a ritual warning. During the existing review of the publication package, check that the credit survived rendering or adaptation, along with source links. No new publication permission, automated template or separate gate is created.

Verified local example (30 December 2026): the existing Substack renderer preserved the visible drafting credit in the Memento article at [bea88071](https://github.com/JeanHuguesRobert/barons-Mariani/commit/bea88071e3fc82173e8fb92a724b82de54f5947f), HTML SHA-256 `4e9c2044e643ec97b038c12c7b0882a91806af7a723b239dbf55594412ec8605`; result `not_submitted`. This was a render test, not a Substack publication. Material drafting: ChatGPT GPT-6.2.

### Example

```yaml
publication_package:
  id: personas_substack_package_v1
  derived_product: personas_blog_essay_v1
  platform: substack
  status: ready_for_manual_publication
  title: "Personas, Masks, and Cloaks"
  subtitle: "Why AI agents will need governed visibility"
  tags:
    - AI
    - digital_identity
    - Cogentia
  canonical_source:
    repository: cogentia
    file: research/personas.md
    commit: pending
  review:
    status: approved
    reviewer: Jean Hugues Noël Robert
```

---

## 5. Platform Profiles

A platform profile describes how to prepare a publication package for a specific platform.

### 5.1 Substack

```yaml
platform_profile:
  id: substack
  type: blogging_platform
  supports:
    - title
    - subtitle
    - body
    - tags
    - email_distribution
    - web_publication
  constraints:
    - manual_publication_initially
    - preserve_source_link
    - prepare_social_preview
  risks:
    - audience_lock_in
    - newsletter_fatigue
    - manual_copy_drift
```

### 5.2 Medium

```yaml
platform_profile:
  id: medium
  type: blogging_platform
  supports:
    - title
    - subtitle
    - body
    - tags
    - canonical_url
  constraints:
    - deferred_until_automation
    - avoid_manual_duplicate_work
    - preserve_canonical_source_or_blog_link
  risks:
    - duplicate_version_drift
    - weak_source_traceability
```

### 5.3 Facebook

```yaml
platform_profile:
  id: facebook
  type: social_platform
  supports:
    - post_text
    - link_preview
    - image
    - comments
  constraints:
    - short_public_hook
    - unicode_bold_allowed_for_posts
    - avoid_overtechnical_vocabulary
    - source_or_article_link_required
  risks:
    - context_collapse
    - affective_polarization
    - comment_drift
    - platform_capture
```

### 5.4 LinkedIn

```yaml
platform_profile:
  id: linkedin
  type: professional_social_platform
  supports:
    - post_text
    - link_preview
    - article
    - comments
  constraints:
    - professional_framing
    - avoid_excessive_internal_vocabulary
    - clarify_relevance_to_work_or_innovation
  risks:
    - corporate_flattening
    - thought_leadership_cliche
    - engagement_optimization
```

### 5.5 GitHub

```yaml
platform_profile:
  id: github
  type: source_infrastructure
  supports:
    - markdown
    - commits
    - pull_requests
    - issues
    - discussions
    - tags
    - releases
  constraints:
    - preserve_version_history
    - prefer_source_files
    - link_to_derived_publications
  risks:
    - treating_github_as_only_for_code
    - poor_public_readability
```

---

## 6. Publication Status

Publication status should be explicit.

```text
planned
draft_package
ready_for_review
approved
ready_for_manual_publication
published
updated
archived
superseded
deferred
cancelled
```

### Example

```yaml
publication:
  id: personas_substack_publication_v1
  package: personas_substack_package_v1
  platform: substack
  status: ready_for_manual_publication
```

---

## 7. Manual Publication First

The first implementation should assume manual publication.

Manual publication is not a failure. It is the safest first stage.

The publication layer should prepare:

- clean body text;
- title;
- subtitle;
- tags;
- source link;
- preview text;
- announcement posts;
- checklist.

The human then publishes manually.

After publication, the public URL is added to the ledger.

### Rule

Automation should reduce repetition only after provenance and review are stable.

---

## 8. Deferred Publication

A platform may be useful but deferred.

Example: Medium may be desirable as an additional blogging platform, but publishing manually on both Substack and Medium creates too much duplication and drift.

### Example

```yaml
publication:
  id: personas_medium_publication_v1
  derived_product: personas_blog_essay_v1
  platform: medium
  status: deferred
  reason: >
    Publication on Medium is deferred until Ubikia can automate metadata,
    formatting, source links, canonical links, and ledger updates.
```

### Rule

Do not multiply publication scenes before the publication layer can govern them.

---

## 9. Announcement Packages

A publication package may generate one or more announcement packages.

Example:

```text
blog essay on Substack
  ↓
Facebook announcement
  ↓
LinkedIn announcement
  ↓
X thread
```

An announcement is itself a derived product.

It should have metadata.

### Example

```yaml
announcement_package:
  id: personas_facebook_announcement_v1
  source_publication: personas_substack_publication_v1
  original_source: personas_source_v022
  form: facebook_post
  platform: facebook
  persona: public_author
  constraints:
    - unicode_bold_for_important_passages
    - include_substack_link
    - preserve_core_claim
    - avoid_excessive_internal_vocabulary
```

### Rule

An announcement should not become a distorted substitute for the source.

---

## 10. Publication Ledger

The publication ledger records appearances.

### Ledger Entry

```yaml
ledger_entry:
  id: personas_substack_v1
  source_id: personas_source_v022
  derived_product_id: personas_blog_essay_v1
  publication_package_id: personas_substack_package_v1
  platform: substack
  status: published
  url: pending
  published_at: pending
  persona: public_intellectual
  audience: general_public_cultivated
  canonical_source:
    repository: cogentia
    file: research/personas.md
    commit: pending
  feedback_returned_to_corpus: false
  observed_appearance:
    text_snapshot: "The text actually displayed by the platform."
    publication_url: https://substack.com/...
    retrieval_locator: null
    visibility_observed: public
    first_verified_at: 2026-09-05T12:00:00Z
    in_reply_to:
      kind: null
      url: null
  interpretations:
    - schema: ubikia.publication-classification.v1
      status: reviewed
      role: public_intellectual
      persona: public_intellectual
      basis: human-confirmed publication context
      classified_at: 2026-09-05T12:05:00Z
```

`observed_appearance` is written only after a real publication has been
verified. A draft, local insertion, remote draft, scheduled item, or intended
publication does not create a ledger entry. When a platform offers no stable
URL for the appearance, `retrieval_locator` retains the parent URL plus the
observed author, timestamp, and other non-secret locating facts.

Substack articles and Notes share `platform: substack` but not an appearance
identity: articles use `substack:<numeric post ID>` and `product.form: substack_article`;
Notes use `substack:c-<comment ID>` and `product.form: substack_note`, with
`platform_package: substack-note`. The existing article IDs and source/product
links are preserved. A Note may carry native video; the public observer records
its attachment and provider metadata, not a purported hash of the transcoded
remote bytes. A public Note is not a newsletter draft or article.

The ledger should support later queries:

- Where has this source appeared?
- Which product was published where?
- Which platforms are deferred?
- Which publications need updates?
- Which products are superseded?
- Which feedback returned to the corpus?

---

## 11. Canonical Links

Canonical links prevent confusion between source, derived product, and publication.

### Link Types

```text
source_link
derived_product_link
publication_link
canonical_public_link
canonical_source_link
```

### Example

```yaml
links:
  source_link: https://github.com/.../cogentia/research/personas.md
  publication_link: https://substack.com/...
  canonical_public_link: https://substack.com/...
```

### Rule

A platform publication should point back to the source or to a stable source page when appropriate.

---

## 12. Update and Supersession

Publications may become outdated when the source evolves.

The publication layer should track:

- publication date;
- source version;
- derived product version;
- whether a newer version exists;
- whether the publication is superseded;
- whether an update notice is needed.

### Example

```yaml
supersession:
  publication: personas_substack_v1
  status: superseded
  superseded_by: personas_substack_v2
  reason: source_updated_to_v0.3
```

### Rule

A publication may remain useful even if superseded, but its status should be knowable.

---

## 13. Feedback Capture

Feedback may come from:

- comments;
- emails;
- peer review;
- social replies;
- platform analytics;
- implementation attempts;
- objections;
- corrections;
- requests for clarification.

The publication layer should not treat all feedback equally.

### Feedback Types

```text
objection
correction
support
question
misunderstanding
implementation_issue
new_example
citation_needed
platform_signal
```

### Example

```yaml
feedback:
  id: personas_feedback_001
  publication: personas_substack_v1
  type: objection
  summary: >
    Reader argues that the KYS levels are too arbitrary.
  action:
    - add_to_open_questions
    - consider_certification_dimensions
```

### Rule

Feedback should return to the corpus only when it improves the source.

---

## 14. Human Approval

The publication layer should distinguish between:

```text
prepare
suggest
export
publish
update
delete
archive
```

Only some actions may be automated.

### Default Policy

```yaml
human_approval:
  prepare: false
  suggest: false
  export: false
  publish: true
  update: true
  delete: true
  archive: true
```

### Rule

Consequential publication requires human approval.

---

## 15. Automation Levels

Publication automation should be gradual.

### Level 0 — Manual

Ubikia only stores metadata and checklists.

### Level 1 — Package Preparation

Ubikia prepares text, metadata, tags, and source links.

### Level 2 — Export

Ubikia exports platform-ready Markdown or plain text.

### Level 3 — Assisted Publishing

Ubikia opens or prepares platform drafts.

### Level 4 — Supervised Publishing

Ubikia can publish after explicit human approval.

### Level 5 — Conditional Automation

Ubikia can publish low-stakes materials under predefined rules.

### Rule

Do not skip levels.

---

## 16. Platform Drift Checks

Before publication or republication, Ubikia should check:

- has the source changed?
- has the derived product changed?
- has the platform version been manually edited?
- is the platform version missing source links?
- is the publication status outdated?
- is the platform incentivizing distortion?
- does this platform publication duplicate another one?

### Example

```yaml
drift_check:
  publication: personas_medium_publication_v1
  result: deferred
  reason: >
    Medium version would require manual copy and metadata maintenance.
    Defer until automated package generation exists.
```

---

### 16 bis. Anticipate updates at derivation time (2026-12-28)

Distinguish a dated historical appearance from a living entry point. Prefer a short stable publication pointing to the maintained guide over a duplicated catalogue that needs republishing. Anticipate the maintenance of the guide itself: source identities, last examined graph, relevant change triggers and continuation of editorial review. A dynamic catalogue reads the current admitted graph; an editorial trail needs a judgment when an article or relation changes. The absence of an update can be a justified result, not a missing act.

The Carnets pilot uses the existing navigation audit in a read-only guide-check mode. The guide's reviewed_navigation_revision pins the graph already examined; compare the current registry against that pin. The check returns coverage and changes, not a decision to rewrite or publish. It is run after reconciliation and can later be consumed by the ordinary corpus maintenance loop. No new scheduler or automatic publication authority. See [Cogentia Update Policy Registry](https://github.com/JeanHuguesRobert/cogentia/blob/main/docs/update-policy-registry.md).

## 17. Current Practical Rule

At the current stage, a practical rule is:

```text
GitHub
  = source infrastructure

Substack
  = main blogging platform

Facebook / LinkedIn
  = selective announcements

Medium
  = deferred until automation

Other platforms
  = later, if justified by audience and automation
```

This rule is practical, not doctrinal.

When Ubikia matures, additional platforms can be added without manual overload.

---

## 18. Minimal File Structure

```text
ubikia/
  publication/
    ledger.yaml
    platforms/
      substack.yaml
      medium.yaml
      facebook.yaml
      linkedin.yaml
      github.yaml
    packages/
      personas_substack_package_v1.yaml
      personas_facebook_announcement_v1.yaml
```

Or, if keeping all examples together:

```text
ubikia/
  examples/
    personas/
      source.yaml
      derived_products.yaml
      publications.yaml
      feedback.yaml
```

---

## 19. CLI Implications

Future commands may include:

```bash
ubikia prepare personas_blog_essay_v1 --platform substack
ubikia package personas_blog_essay_v1 --platform medium
ubikia defer personas_blog_essay_v1 --platform medium --reason "automation not ready"
ubikia publish personas_substack_package_v1 --manual
ubikia ledger add personas_substack_v1
ubikia feedback add personas_substack_v1 --type objection
ubikia status personas_source_v022
```

At first, these commands should only manipulate local files.

---

## 20. Closing Formula

The publication layer is not the author.

It is the steward of appearances.

It prepares, records, and tracks where derived products appear.

It must reduce manual work without increasing drift.

It must expand publication without letting platforms capture the corpus.

> Publish without losing provenance.

### Renderer Facebook — exploration du 19 décembre 2026

Séparer la dérivation éditoriale (choix des passages, ton et longueur) du rendu déterministe (typographie et représentation des liens). Le [Renderer Substack](substack_draft_runbook.md#rendre-un-article-dans-un-brouillon-déjà-ouvert) montre cette séparation : Markdown canonique → représentation de plateforme → commande de l'éditeur → lecture indépendante.

Facebook ne constitue pas un éditeur unique : profil, Page, groupe et commentaire doivent être distingués par les capacités effectivement observées, non par une supposition sur le fournisseur. La [référence Meta Page feed](https://developers.facebook.com/docs/graph-api/reference/page/feed/) documente notamment le message texte et les liens ; elle n'établit pas à elle seule une capacité de mise en forme riche dans toutes les surfaces. Notre précédent [Reality Test du 2 novembre](hosted-browser-social-composition-reality-test-2026-11-02.md) a éprouvé la saisie de texte et l'aperçu de lien, non des titres HTML ni des marques riches. L'inventaire du ThinkPad du 19 décembre trouve sept onglets Facebook dont un groupe ; les deux observations ciblées du DOM expirent. Aucune conclusion sur les contrôles réellement disponibles, aucune écriture.

Premier profil à étudier : `facebook.plain` — à partir du même arbre Markdown, titres rendus sur une ligne distincte, paragraphes et listes préservés, liens convertis en libellé et URL explicite, marques de gras/italique supprimées sans changer les mots, pas de réécriture sémantique. Le gras Unicode mathématique, déjà prévu à titre facultatif par la politique Ubikia, est un mode opt-in pour de courts passages, non un équivalent du gras typographique : [Unicode UTR #25](https://unicode.org/reports/tr25/) et [Accessibilité des réseaux sociaux, University of Kentucky](https://ada.uky.edu/digital-accessibility/social-media) expliquent les difficultés de lecture assistée. Conserver un rendu texte accessible par défaut, ne jamais transformer URL ou hashtags. Un second profil `facebook.rich` n'est justifié que par une preuve d'éditeur acceptant les marques natives, par exemple sur un groupe ; ne pas anticiper cette preuve. Réutiliser l'adaptateur Facebook de l'Assistant de Navigation pour l'identité, les paragraphes et la lecture, sans confondre son rôle de compositeur de commentaire avec celui d'une publication.

Prochaine épreuve : rendre un document court non politique contenant H1/H2, gras, italique, URL, accents et paragraphes ; comparer les structures réellement conservées dans des brouillons de profil et de groupe, sans publier. Décider ensuite si un profil riche mérite une implémentation. Paquet propriétaire : [Ubikia #45](https://github.com/JeanHuguesRobert/ubikia/issues/45).

### Observation Facebook et rapprochement du registre — 20 décembre 2026

Le paquet [Machine à Publier #45](https://github.com/JeanHuguesRobert/ubikia/issues/45) ajoute `src/publication/facebook-observer.js` : plan de partage source-first, reconnaissance du permalien du profil attendu, comparaison du texte préparé et du texte publié, audience et aperçu constatés, conservation du snapshot effectif (y compris les hashtags finaux ajoutés par l'auteur). Le writer commun `reconcileObserved` déduplique et refuse les conflits. Une publication nouvellement observée exige la transition de l'onglet du compositeur identifié et la destination exacte du lien ; un replay d'un permalien historiquement établi ne prétend pas disposer d'une preuve de destination lorsqu'elle reste masquée. Les différences de contenu ne sont pas automatiquement écrasées.

Le [runbook Cogentia](https://github.com/JeanHuguesRobert/cogentia/blob/main/docs/substack-draft-navigation.md#relais-facebook-et-continuation-cop-20-décembre-2026) documente le CLI, le Reality Test de L'Opacité Inexcusable (registre inchangé) et la conversion du reçu vérifié en TraceObservation COP corrélée. Le moteur de continuation est éprouvé en journal isolé, sans installation d'un nouveau service ni publication sociale.

### Renderer Facebook enrichi — 21 décembre 2026

Le profil opt-in `facebook.enriched` prolonge le profil par défaut
`facebook.plain` sans modifier la dérivation éditoriale. Il produit du texte
Unicode prêt à copier, et non du HTML ni des marques natives Facebook.

- Titres Markdown et courts passages en gras : caractères mathématiques sans-serif gras.
- Italique court : caractères mathématiques italiques avec empattements (h = U+210E).
- Accents latins conservés par marques combinantes ; caractères non représentables conservés.
- Listes et paragraphes préservés ; citations simples préfixées par « │ » ;
  séparateurs horizontaux représentés par « ────────── ».
- URL, liens, hashtags, mentions et code inline restent lisibles et non stylisés.
- Passages emphatiques de plus de 160 points de code : texte ordinaire, sans troncature.
- Structures non prises en charge (tableaux, images, blocs de code, etc.) :
  échec explicite ; fournir le corps Markdown sans frontmatter.

Correction FBF du 21 décembre 2026 : inventaire Fontconfig sur Fracta2,
62/62 glyphes gras sans-serif disponibles, 0/52 italiques sans-serif,
52/52 italiques avec empattements (dont U+210E). Le profil enrichi utilise
donc ce dernier alphabet, sans dépendance dynamique aux polices du serveur.
La source et les mots restent inchangés ; le rendu existant doit être régénéré
pour bénéficier du correctif.

Le rendu simple reste préférable pour l'accessibilité et la recherche textuelle.
Le profil enrichi est un choix de présentation, pas une preuve de mise en forme
native ni de compatibilité universelle avec tous les clients Facebook.

```sh
npm run --silent facebook:render -- article.md
npm run --silent facebook:render -- --profile facebook.enriched article.md
npm run --silent facebook:render -- --profile facebook.enriched --json article.md
```

Entrée par fichier ou stdin, sortie texte par défaut ou JSON (profil, empreintes
SHA-256 source/rendu, tailles en points de code et unités UTF-16, état
`not_submitted`). Les tailles sont des mesures, pas une garantie de la limite
de l'éditeur Facebook. Aucun accès réseau, aucune composition distante et aucune
publication. Les tests unitaires qualifient le rendu ; la lecture réelle dans un
brouillon Facebook non publié reste une épreuve distincte. Chantier
[Machine à Publier #45](https://github.com/JeanHuguesRobert/ubikia/issues/45).

### Facebook-first and reverse derivation — 21 décembre 2026

Le Principal a publié « L’Ère des Robots » d'abord sur Facebook, sans
publication Substack préalable. Il identifie ce cas comme une application
des [produits dérivés symétriques](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/derived_products.md#61-symmetric-derived-products).

Distinguer la première apparition publique, la provenance historique et
l'autorité du document canonique. La première apparition ne détermine
pas nécessairement la forme canonique. Une publication Facebook longue
qui conserve la thèse, les distinctions et la structure argumentative
peut servir à reconstruire approximativement un Markdown source, puis
à produire un article Substack. Une légende Instagram condensée est,
en revanche, normalement un produit asymétrique du même essai.

Procédure à éprouver dans le paquet #45 :

1. Préserver l'apparition Facebook, son permalien, son texte effectivement
   observé et ses médias ; distinguer témoignage, préparation et constat distant.
2. Si le Markdown de préparation est encore disponible, le récupérer et
   vérifier son empreinte connue. Sinon, reconstruire une source candidate
   depuis l'apparition, avec provenance et pertes identifiées.
3. Inverser les caractères décoratifs émis par le Renderer seulement sur
   les segments concernés (ne pas normaliser indistinctement URL, identifiants
   ou véritables notations mathématiques) ; rétablir les titres, emphases,
   citations et séparateurs lorsque leur rôle est déterminable.
4. Comparer les retouches de l'auteur et la structure des quatre discours ;
   soumettre le document reconstruit à sa validation comme source canonique.
5. Générer les déclinaisons Substack et Instagram depuis cette source,
   en conservant la généalogie de l'apparition Facebook initiale.

La réversibilité sémantique n'implique pas l'identité octet par octet :
le rendu Unicode ne distingue pas toujours un titre d'un passage en gras
et perd certaines marques Markdown. Ne pas inventer ces distinctions.
L'original préparé, si récupérable et vérifié par empreinte, reste une
meilleure preuve de sa forme initiale qu'une reconstruction. Le texte
final publié peut néanmoins comprendre des retouches souveraines du
Principal qui doivent être réconciliées séparément.

Cas de référence : [confirmation](../publications/2026-12-21-ere-des-robots.confirmation.json)
et [registre](../publications/ledger/publications.json).
Aucun article Substack n'est déclaré créé ou publié par cette note.
