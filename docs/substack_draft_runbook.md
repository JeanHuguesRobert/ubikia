---
title: "Substack — création d'un brouillon par Ubikia (HTTP, sans navigateur)"
date: "2026-10-27"
version: "0.2"
status: "working-paper"
document_role: source
document_kind: runbook
visibility: public
lifecycle_state: active
language: fr
license: CC BY-SA 4.0
canonical_url: "https://github.com/JeanHuguesRobert/ubikia/blob/main/docs/substack_draft_runbook.md"
update_policy: UP-DEFAULT-REVIEWED
review:
  status: "documented-from-source-code"
  reviewed_by: []
source_documents:
  - "cli/substack-publish.js"
  - "cli/publish.js"
  - "src/adapters/index.js"
  - "src/supabase-vault.js"
  - "src/substack-publisher.js"
  - "docs/publication_layer.md"
  - "docs/derivation_workflow.md"
changelog:
  - "0.2 (2026-10-27) — ajoute le chemin d'appel depuis les consignes et README, documente le CLI unifié et le Twin Vault, et consigne le brouillon devenu publication après révision humaine."
  - "0.1 (2026-10-27) — première documentation du CLI Substack."
---

# Créer un brouillon Substack via Ubikia

## Découverte rapide

Pour un Cognitive Packet qui demande un **brouillon Substack**, ouvrir ce runbook depuis le [README](../README.md#quick-orientation) ou les [consignes d'agent](../AGENTS.md#publication-substack), puis utiliser `node cli/publish.js --target=substack <fichier.md>`. Ce CLI unifié est le chemin recommandé : il résout les paramètres depuis l'environnement et le Twin Vault Supabase. Le CLI historique `cli/substack-publish.js` ne lit que les variables d'environnement.

Le mandat doit préciser la publication cible et autoriser la création du brouillon. Cette commande ne publie pas et n'envoie pas de newsletter. Une autorisation de brouillon ne vaut pas autorisation de publier.

## Dispositif déjà implémenté

Le chemin recommandé est `cli/publish.js --target=substack`. Il lit une publication Markdown et appelle l'adaptateur Substack (`src/adapters/index.js`), qui invoque `createSubstackDraft()` dans `src/substack-publisher.js`. La création se fait par **POST HTTPS** vers `https://<sous-domaine>.substack.com/api/v1/drafts`, avec un document ProseMirror et une version HTML. En cas de succès, le CLI renvoie `draft_id` et l'URL d'édition `/publish/post/<id>`. Il ne contient aucun appel de publication finale.

Ce chemin ne nécessite **ni navigateur contrôlable ni intervention dans l'interface Substack** pour la seule création du brouillon. Il nécessite cependant un **environnement d'exécution Node autorisé à joindre Substack**, les fichiers sources présents localement, et une **session Substack valide**.

## Prérequis et secret

- Le Twin Vault de l'Agent JHN contient les clés de configuration `substack_subdomain` et `substack_sid`. `src/adapters/index.js` les résout par `src/supabase-vault.js` depuis `public.instance_config`; les variables d'environnement correspondantes ont priorité si elles sont définies.
- Pour le chargement du Twin Vault, l'exécution de confiance doit déjà disposer de `SUPABASE_URL` et d'une clé Supabase adaptée. La clé de service est réservée à cet environnement serveur privé : ne jamais l'afficher, la placer dans un client, l'ajouter au dépôt ou la transmettre à un assistant. Ne jamais afficher ou journaliser la valeur de `SUBSTACK_SID`.
- Le chemin direct `cli/substack-publish.js` exige `SUBSTACK_SUBDOMAIN` et `SUBSTACK_SID` dans l'environnement et ne charge pas le Vault. Si les paramètres Substack sont seulement dans le Vault, employer le CLI unifié ci-dessous.
- Un clone local à jour de `JeanHuguesRobert/ubikia` et un fichier Markdown de publication en local.
- Un environnement Node.js autorisé à joindre Substack et Supabase lorsque le Vault est utilisé. L'accès au navigateur de l'utilisateur n'est pas requis pour créer le brouillon.

## Procédure

Depuis la racine locale d'Ubikia, avec le Twin Vault accessible ou les identifiants Substack déjà injectés dans l'environnement d'exécution sécurisé :

```bash
node cli/publish.js --target=substack /chemin/local/vers/publication.md
```

Avant l'appel, vérifier dans Substack qu'un brouillon correspondant n'existe pas déjà : le CLI ne déduplique pas et un nouvel appel peut créer un doublon. Après l'appel, confirmer un résultat réussi avec ID et URL d'édition. Contrôler le titre, le sous-titre, le corps, les liens et le statut du brouillon. Le contrôle dans l'interface est une revue humaine, distincte du retour API.

Le paquet dérivé conserve le dépôt et chemin source, le commit et la version, l'auteur, le statut et la destination. Noter séparément le résultat API (`draft_created`), la revue (`author_reviewed`) et l'état de publication (`published`) ; ne jamais déduire un état ultérieur du seul ID de brouillon. Après une modification manuelle substantielle dans Substack, comparer le texte publié au source et rétro-intégrer les changements autorisés dans le document souverain en augmentant sa version. Conserver la preuve de la publication et le résumé de rétro-intégration dans le paquet ou le registre.

## Cas documenté au 27 octobre 2026

- Source validée : `barons-Mariani/research/corse_selon_macron_autopsie_manoeuvre_avortee.md` au commit `3b6b591a37a0b77102fd1c0a709b1217b47eef80`.
- Paquet dérivé déjà préparé : `barons-Mariani/publications/2026-10-27-corse-selon-macron-substack.md`.
- Cible : `jeanhugues.substack.com`.
- Brouillon créé le 27 octobre 2026 : ID `222323343`, URL d'édition `https://jeanhugues.substack.com/publish/post/222323343`, depuis le commit source `3b6b591a37a0b77102fd1c0a709b1217b47eef80`.
- L'auteur a ensuite révisé manuellement le brouillon et publié l'article : https://jeanhugues.substack.com/p/la-corse-selon-e-macron-autopsie . La version source `0.2` rétro-intègre les ajouts de fond ; la fiche dérivée conserve le commit de création (source `0.1`) et consigne le texte après rétro-intégration (`0.2`).
- Le succès d'un appel de création prouve seulement la création du brouillon. Le statut `published` de cet exemple repose sur la page publique consultée, pas sur le CLI.

## Reality Test YanUg #50 — leçon d’architecture (2 janvier 2027)

Le Reality Test de publication vidéo YanUg a confirmé deux faits distincts.

1. Le composeur Web Substack accepte bien une vidéo locale et la traite comme média natif dans une Note.
2. Pour la partie texte et brouillon, Ubikia possédait déjà avant ce test une primitive HTTP directe (`POST /api/v1/drafts`) via `cli/publish.js --target=substack`.

La reprise manuelle effectuée pendant le test a donc emprunté une voie plus étroite que nécessaire pour la préparation textuelle. Cette constatation complète le **General Capability Principle** de `docs/concepts.md` : avant d'orchestrer une capacité de navigateur ou un connecteur spécialisé, rechercher la primitive générale déjà présente et composable.

La stratégie recommandée devient :

```text
source canonique
  ↓
publication package durable
  ↓
primitive HTTP générale : créer/réutiliser le brouillon
  ↓
primitive média nécessaire : joindre/traiter la vidéo native
  ↓
observation de l’état courant
  ↓
validation humaine
  ↓
geste final de publication
  ↓
observation publique + ledger
```

La primitive HTTP actuelle ne couvre pas encore, à elle seule, toutes les opérations média des Notes. Il ne faut donc pas prétendre avoir résolu ce point par simple abstraction : il constitue le prochain Reality Probe. Mais cela ne justifie pas de réimplémenter le texte par navigateur.

Le défaut de continuité observé dans #50 doit être traité au niveau du **publication package** : l'état préparé doit rester durable, identifiable et récupérable entre les primitives, de sorte qu'une interruption n'oblige pas le Principal à reconstruire manuellement le travail déjà effectué.

## Fiabilisation / anomalies à tester

1. **Corrigé le 24 décembre 2026 :** les deux voies HTTP et navigateur utilisent le même analyseur YAML existant et la même normalisation du titre, du sous-titre (prioritaire sur description) et du H1 redondant. Tests : apostrophes YAML, deux-points, sous-titre replié, CRLF et corps vide. Le rendu HTML historique et la sérialisation HTML sûre du navigateur restent distincts ; leur convergence n'est pas revendiquée.
2. `markdownToProseMirrorDoc()` traite chaque ligne non vide en paragraphe indépendant ; les paragraphes longs, les listes imbriquées et les liens doivent être inspectés dans le brouillon réel. L'HTML n'échappe pas systématiquement les caractères réservés : éviter d'en supposer la sûreté pour du Markdown non fiable.
3. L'endpoint HTTP de Substack est non contractuel ; erreurs d'authentification, exigences CSRF et évolutions du schéma sont possibles.
4. Avant chaque nouvelle tentative : vérifier si un brouillon correspondant existe déjà pour éviter les doublons. Le CLI actuel ne le fait pas.
5. Conserver un statut séparé : `package_prepared` / `draft_created` / `author_reviewed` / `published`. Jamais `published` par simple succès d'un POST de brouillon.
6. Ne jamais lancer l'envoi aux abonnés ni la publication sans autorisation explicite et spécifique du responsable éditorial.

## Traçabilité

Les étapes recommandées dans `docs/derivation_workflow.md` et `docs/publication_layer.md` s'appliquent : **source → dérivé → revue → paquet → brouillon → validation humaine → publication → registre → retour au Corpus**. L'absence de canal de calcul opérationnel est un blocage d'exécution, non une inexistence du mécanisme.

## Rendre un article dans un brouillon déjà ouvert

Le Renderer navigateur est une projection pure de Markdown commité : `cli/substack-render.js` réemploie l'analyseur ProseMirror existant et sérialise son arbre en HTML avec échappement des caractères et contrôle des liens HTTP(S). Le titre et le sous-titre sont séparés du corps ; seul le H1 identique au titre est retiré. Le paquet `ubikia.substack-draft/v1` contient dépôt, commit, chemin et empreintes de la source et du HTML. Aucun accès réseau, création de brouillon ou publication à cette étape. Il s'agit du sous-ensemble H1–H3, paragraphes, gras, italique, code en ligne, liens, citations et listes à puces de l'analyseur existant, non d'un support CommonMark intégral.

```sh
node cli/substack-render.js --checkout /chemin/vers/corpus \
  --repository OWNER/REPO --revision COMMIT_COMPLET --path chemin/note.md > /tmp/substack-draft.json
```

Le raccordement à l'Assistant de Navigation est décrit dans [Cogentia](https://github.com/JeanHuguesRobert/cogentia/blob/main/docs/substack-draft-navigation.md). Il exige le brouillon déjà ouvert, sa cible exacte et une comparaison du texte et de la structure. L'inspection est sans écriture ; une modification manuelle ultérieure doit être préservée et rapprochée du Corpus, jamais écrasée automatiquement. Aucun clic de publication ni envoi aux abonnés. Le chemin HTTP historique de création d'un nouveau brouillon reste distinct et inchangé.

Chantier : [Ubikia #45](https://github.com/JeanHuguesRobert/ubikia/issues/45).

## Observer et réconcilier la publication (20 décembre 2026)

Le paquet [Machine à Publier #45](https://github.com/JeanHuguesRobert/ubikia/issues/45) réutilise le paquet de rendu `ubikia.substack-draft/v1` et l'identité numérique du brouillon Substack. La navigation vers un article est un indice, pas une preuve : `src/publication/substack-observer.js` vérifie, par lecture HTTP publique sans cookie ni redirection, que l'identifiant du post est celui du brouillon, que la publication est effective et accessible à tous, et que son URL canonique est celle observée. Le corps HTML réellement retourné et son empreinte sont conservés. Une retouche éditoriale du Principal n'est pas assimilée à la version Git initiale.

Le [CLI Cogentia](https://github.com/JeanHuguesRobert/cogentia/blob/main/docs/substack-draft-navigation.md#observation-après-le-geste-de-publication) peut retrouver le permalien à partir de l'onglet et de l'inventaire borné du navigateur. Il est en lecture seule par défaut ; l'option `--reconcile` enregistre l'apparition vérifiée dans le registre existant.

Le writer commun du registre (`src/audible/publication-ledger.js`) conserve désormais les champs de snapshot de texte/HTML, sous-titre, date affichée et trace. Le mode `reconcileObserved` exige une observation publique vérifiée et l'empreinte du snapshot. Une entrée déjà constatée avec la même identité, source et empreinte est rejouée sans écriture ; une divergence de contenu ou de filiation retourne un conflit, non un remplacement de l'historique. Les écritures coopérantes sont sérialisées par un verrou local (`.lock`) et remplacement atomique ; la révision du fichier est relue avant remplacement. Un verrou résiduel après panne exige de vérifier qu'aucun écrivain n'est actif avant son retrait. Cela ne remplace pas la réconciliation Git ni une transaction COP distribuée.

Reality Test : l'article 230073045 déjà publié a été retrouvé dans un nouvel onglet inactif du navigateur de Fracta2 (rejeu du cas de l'onglet de brouillon disparu), avec empreinte HTML `832d367d6e3bbddb1234599ecbe665c5cd70b4fd67c3037db02c0544df084d32`. Les treize entrées du registre copié sont restées identiques octet pour octet ; insertion sur un registre temporaire vide puis réexécution sans écriture également vérifiées. Onglet et fichiers temporaires supprimés. Aucune publication sociale ni modification du registre réel. L'abonnement événementiel est testé sur fixture ; le déclenchement résident CPS/COP et l'observateur Facebook restent ouverts.

## Tags de publication

Le frontmatter canonique peut porter `publication.tags` (jusqu'à 20 tags existants). Le Renderer les transporte dans `ubikia.substack-draft/v1`; la bibliothèque Cogentia expose `selectSubstackArtifactTags()` pour appliquer directement ces tags au brouillon Substack. Ainsi, les tags ne sont plus ressaisis dans l'interface à chaque publication.

## Relais Facebook direct et réconciliation du permalien (27 décembre 2026)

Le partage social direct peut être effectué depuis le paquet `ubikia.substack-draft/v1`, sans passer par le bouton de partage de Substack. Cogentia ouvre `https://www.facebook.com/post/create`, identifie `facebook.post-composer` et prépare le texte de synthèse, le lien Substack et les hashtags ; le dernier clic « Publier » reste un acte du Principal.

Après publication, le permalien Facebook peut être récupéré de manière fiable depuis la carte de la publication sur le profil de l'auteur : le contrôle temporel « à l'instant / X min, ... voir la publication » est un lien Facebook avec `target="_blank"` dont le `href` contient le permalien `/jeanhuguesrobert/posts/pfbid...` accompagné de paramètres temporaires `__cft` / `__tn`. Conserver uniquement l'URL canonique `/posts/pfbid...` comme identifiant durable. La publication sociale doit être enregistrée dans `publications/ledger/publications.json` avec `product.linked_publication_id` vers l'entrée Substack correspondante et la source canonique de l'article.

Pour le partage direct, la chaîne désormais qualifiée est : source canonique → paquet Substack → publication Substack → paquet `publication.share.facebook/v1` → ouverture Facebook → compositeur → remplissage contrôlé → publication humaine → récupération du permalien → ledger de publication.

### Reprise après interruption du relais Facebook (28 décembre 2026)

Ne jamais assimiler l'absence de reçu au registre à l'absence de publication. Retrouver la carte du partage dans le profil, confirmer son incipit et son audience ; si le contrôle temporel n'expose pas le permalien, utiliser le dialogue « Intégrer à un site » de cette carte et le parseur `inspectFacebookEmbedPermalink` de Cogentia. Confirmer ensuite sur le permalien exact. Pour les partages directs, l'observateur peut vérifier l'ancre Substack indépendante du libellé tronqué par Facebook : seule une ancre unique de destination attendue, dans le message de l'auteur public au permalien identifié, est expansée pour la comparaison. Conserver le snapshot affiché, les deux représentations et la preuve de destination ; l'aperçu non concordant n'est pas vérifié. Le comparateur historique de share_channel reste distinct. En cas d'incertitude, observer avant tout rejeu.

### Révisions d'une apparition existante et maillage éditorial — 28 décembre 2026

Une mise à jour Substack conserve son identifiant et son permalien : ce n'est pas une nouvelle apparition. Le writer garde le snapshot initial et sa provenance intacts et ajoute un élément à `revisions` sous verrou, avec l'empreinte précédente, le nouveau HTML, la provenance du complément, la date d'observation et la date distante lorsqu'elle est fournie. `latestPublicationSnapshot(entry)` projette la dernière révision observée. Le mode historique `reconcileObserved` refuse toujours les modifications de contenu. Seul `observeSubstackRevision` puis `reconcileSubstackRevision`, avec plan explicite et deux empreintes attendues, admet ce changement ; identité, permalien, titre, sous-titre, date initiale et audience doivent être conservés. Une divergence inattendue ou une base périmée est un conflit ; un rejeu identique ne produit aucune écriture. Aucun envoi de courriel n'est déduit de l'observation.

La bibliothèque Navigation Assistant `substack-publication-edit.js` prépare une transaction additive dans l'éditeur existant (paragraphe, dernier item d'une liste ou section « Pour aller plus loin »), sans remplacer le contenu ni cliquer sur Update. Le Principal valide, puis l'observation publique clôt la révision. Trois révisions de décembre ont été confirmées par correspondance exacte du HTML attendu ; 22 apparitions dans le registre avant et après.

Le fichier `publications/ledger/substack-navigation.json` est un inventaire de navigation, distinct des apparitions et sans recopier leurs corps. Il conserve les identifiants, les URLs, les empreintes des articles observés et les relations dirigées. `cli/substack-navigation-audit.py` projette des observations publiques vérifiées fournies par l'agent, avec les propositions éditoriales et éventuellement le précédent inventaire. Une relation est identifiée par le couple source→destination. Une proposition n'est pas une publication ; une relation antérieurement présente mais maintenant absente demande un examen, et l'absence d'observation ne constitue pas une preuve d'absence. Un changement d'empreinte rend la proposition à réexaminer. Le rejeu d'observations identiques conserve les dates et le contenu du fichier. Les 24 articles chargés dans l'archive ont été vérifiés individuellement ; cette couverture n'est pas une preuve de l'exhaustivité historique. Les 17 articles sans entrée Ubikia et les trois entrées sans snapshot initial demandent un rapprochement de provenance avant révision ; ne pas inventer une source Git ni déclarer un brouillon créé par l'agent.

### Récupération du fonds documentaire existant

`src/publication/substack-archive.js` observe une apparition publique par son URL et son identifiant, indépendamment de la création d'un brouillon. `reconcileArchivedSubstackPost` remplit un snapshot manquant sous verrou, conserve les reçus antérieurs dans `prior_receipt` et ne substitue jamais un nouveau corps à un corps déjà enregistré. Les sources inconnues restent nulles ; les candidats de provenance versionnés dans l'inventaire ne sont pas des preuves d'identité historique. Le premier corpus de 24 articles a été récupéré sans créer de nouvelle apparition sur la plateforme ; le rejeu ne modifie aucun registre. Voir [le plan du fonds documentaire](../publications/substack-fonds-documentaire.md).

Les révisions d'une apparition récupérée rétrospectivement utilisent `source_role: editorial_complement`. L'API confirme le post existant, non un brouillon historique ; le complément possède sa propre source Git, distincte du texte ancien. La preuve `public_substack_api_existing_post_revision` conserve `post_id`, l'empreinte précédente et l'empreinte résultante, sans `draft_id`. L'entrée d'origine, ses reçus et sa provenance éventuelle restent inchangés. Cette distinction permet aussi les révisions successives d'un article ancien. Aucun relâchement du contrat historique pour les articles dont le brouillon est identifié.


### Propagation immédiate après réconciliation publiée (28 décembre 2026)

Après vérification publique, réconciliation des apparitions **et** projection
du registre de navigation, publier les fichiers concernés par la procédure
Git habituelle et vérifier la révision publique acquise. Depuis le checkout
canonique de Cogentia sur Fracta2, invoquer :

```sh
node scripts/run-corpus-sleep-cycle.js --derived-review-only --admit-derived-review --expected-ubikia-revision <commit-publie> --budget-ms 6000 --json --no-cop-evidence
```

Le contrôle exige la révision publiée indiquée ; il ne valide pas un WIP
local et ne consulte pas de nouveau Substack. Il réutilise le contrôle du
guide et la file de revue du Sleep Cycle. Le reçu indique `admitted`,
`already_present` ou `not_needed` avec l'identité du candidat éventuel.
Le handler actif peut poursuivre le Judgment dans Ubikia #45. Un résultat
différé ou partiel laisse la réconciliation publiée acquise ; le Sleep
Cycle reprend la conséquence non traitée. Aucune réécriture, publication
Substack ou avance du pin examiné n'est autorisée par le seul signal.
Ne pas créer un deuxième candidat lorsque l'identité existe déjà.

Cette étape est explicite dans la procédure de publication du graphe ; le
raccordement automatique à un événement COP et l'exécution distribuée du
Judgment restent des incréments ultérieurs (#116/#266).


### Restitution du Judgment sur le guide

Si la conséquence est admise, examiner la version du graphe liée au
candidat et consigner le Judgment motivé dans Ubikia #45. Publier le
guide après examen, avec le pin `reviewed_navigation_revision` égal à
la révision examinée du candidat. Un maintien motivé ne modifie que
ce pin ; une modification éditoriale implique un changement effectif
du texte. Depuis Cogentia sur Fracta2 :

```sh
node scripts/ops/resolve-derived-review.mjs --signal <id-candidat> --expected-ubikia-revision <commit-publie-du-guide> --outcome applied --reason "<motif>" --reviewer "<handler>"
```

Utiliser `maintained` pour un maintien motivé. Le reçu vérifie l'effet
publié et la couverture, puis clôture une seule fois dans le registre
des décisions du Sleep Cycle. Il ne publie ni guide ni article. Si le
graphe a évolué ou si l'effet n'est pas vérifié, reprendre dans le paquet
propriétaire ; ne pas clôturer ni avancer arbitrairement la frontière.
