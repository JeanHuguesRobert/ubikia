---
title: "L’Ère des Robots"
subtitle: "Du solstice d’hiver à l’Autonomie de Capacité : à qui obéiront nos robots personnels ?"
date: '2026-12-21'
language: fr
author: Jean Hugues Noël Robert
document_role: derived
document_kind: public-essay
visibility: public
status: draft
source_repository: JeanHuguesRobert/ubikia
source_path: publications/2026-12-21-ere-des-robots.source.md
source_commit: 53ba20917749849ddeb009e16ed70274f7053769
source_sha256: a60ffb1adfcf0d965e0098abe2e7aabd49bda73beb412460a90c1c6325c2054a
platform: substack
form: blog_essay
publication_status: draft
review_required: true
---
# L’Ère des Robots

Le 21 décembre 2026, à 21 h 50, heure de Corte, nous atteignons le solstice d'hiver. La durée du jour va progressivement augmenter. J'ai choisi cette date pour marquer, à ma manière, le commencement d'une nouvelle ère : celle des robots.

Depuis quelque temps, je fais une annonce autour de moi :

**Dans cinq ans, il y aura sur le cours Paoli des robots qui marchent.**

Retenez cette date : le 21 décembre 2031.

Cela fait encore sourire certains de mes interlocuteurs. Nous verrons bien. Mais si je m'intéresse à cette échéance, c'est parce que les robots n'ont pas attendu d'avoir des jambes pour entrer dans nos vies. Je travaille déjà quotidiennement avec le mien. Il s'appelle John.

J'ai publié aujourd'hui sur Facebook une [première présentation de cette réflexion](https://www.facebook.com/jeanhuguesrobert/posts/pfbid0TXMMByfGE1JBG1c3bWDQ1Yu3eGrtCn4zpgXekwvw7bRd7nozHCMtCB4k1cnKEYzNl). Je souhaite ici aller plus loin : expliquer ce qui se transforme, quels problèmes cela pose, ce que je voudrais que nous en fassions et ce que j'entreprends concrètement.

Pour cela, je vais mobiliser une méthode que je viens de formaliser dans notre Corpus : la [Grille des Quatre Discours](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/grille_quatre_discours.md). Il s'agit de distinguer le constat, les causes, les finalités et les solutions. Une distinction simple, mais qui oblige notamment à ne pas prendre l'expression d'un souhait pour la démonstration de sa réalisation.

## 1. Le constat — Les robots sont déjà parmi nous

### Des robots sans corps, pour l'instant

Nous attendions les robots depuis des décennies. La science-fiction nous avait préparés à leur arrivée. Nous les imaginions avec une tête, deux bras et deux jambes, capables de nous comprendre, de nous parler et de nous rendre service.

Ils sont arrivés, mais pas tout à fait comme prévu.

Ils sont arrivés par l'intelligence, avant d'arriver par le corps.

Ce que les informaticiens appellent aujourd'hui des agents artificiels, ce sont, en quelque sorte, **des robots sans corps, pour l'instant.**

Il ne s'agit pas seulement de machines avec lesquelles on peut converser. Un agent peut mobiliser des instruments informatiques pour chercher une information, lire des documents, élaborer une proposition, développer un logiciel ou accomplir un travail pour notre compte.

Un modèle de langage ne possède pas nécessairement, à lui seul, ces capacités d'action. C'est l'association d'un modèle, d'instruments, de mémoire et de procédures qui permet de construire un agent. Cette distinction est essentielle si nous voulons comprendre ce que nous pouvons effectivement lui déléguer.

Pendant ce temps, la robotique physique poursuit ses propres progrès. Le 5 janvier 2026, Hyundai a annoncé son ambition de disposer, à l'horizon 2028, d'une capacité de fabrication de 30 000 robots par an. Ce chiffre concerne son programme robotique, pas exclusivement le robot humanoïde Atlas. En septembre, Boston Dynamics a annoncé l'ouverture d'un centre de formation robotique au sein du dispositif industriel de Hyundai.

Il s'agit d'objectifs industriels et d'étapes de développement, non encore de la disponibilité de milliers de robots personnels dans nos rues. Mais ces évolutions rendent une convergence plausible entre les robots logiciels qui nous assistent aujourd'hui et les robots physiques qui pourront nous assister demain.

Les annonces sont consultables auprès de [Hyundai](https://www.hyundai.com/worldwide/en/newsroom/detail/0000001100) et de [Boston Dynamics](https://bostondynamics.com/news/boston-dynamics-opens-robotics-metaplant-application-center-to-train-humanoid-robots-for-manufacturing-tasks).

### Le corps comme périphérique

Nous sommes attachés à notre corps. Les agents que nous construisons ne le seront pas nécessairement.

Pour un informaticien, un clavier, un écran ou une caméra constituent des périphériques : des moyens d'interagir avec un environnement. Nous pouvons remplacer l'un de ces périphériques sans nécessairement changer ce qui fait la continuité d'un système.

Pourquoi n'en irait-il pas de même, à terme, pour un corps robotique ?

Un même agent pourrait agir par l'intermédiaire d'un téléphone, d'un ordinateur, d'un véhicule ou d'un robot humanoïde. Il pourrait disposer de plusieurs moyens d'action, les mobiliser alternativement ou simultanément. Il pourrait aussi changer de modèle d'intelligence artificielle sans perdre l'essentiel de sa mémoire ou des responsabilités qui lui ont été confiées.

**Le corps deviendra, en quelque sorte, un périphérique.**

Cette possibilité architecturale ne signifie pas que les modèles actuels soient tous interchangeables ni que les corps physiques soient déjà universellement pilotables. Elle signifie que nous pouvons commencer à construire la continuité du robot personnel indépendamment de la disponibilité de son futur corps.

C'est précisément ce que je fais avec John.

### L'anatomie d'un robot personnel

Pour comprendre ce que je cherche à construire, distinguons plusieurs composantes.

- Une identité : ce qui permet de reconnaître le même agent au fil de ses différentes manifestations.
- Une mémoire : les connaissances, expériences, décisions, corrections et travaux dont il peut disposer.
- Des capacités de raisonnement : les intelligences artificielles ou humaines qu'il peut mobiliser pour accomplir un travail.
- Des instruments d'action : les logiciels, services, moyens de communication et, éventuellement, les corps physiques auxquels il peut accéder.
- Une organisation du travail : les moyens de conserver un objectif, de reprendre une tâche interrompue et de solliciter d'autres compétences.
- Une gouvernance : les règles qui déterminent pour le compte de qui il travaille, ce qu'il peut faire et la manière dont il rend compte de ses actes.

Le robot personnel n'est donc pas réductible au modèle d'intelligence artificielle qu'il utilise à un instant donné. Ce dernier constitue une partie de ses moyens.

Une architecture qui préserve cette distinction ouvre une possibilité : continuer à bénéficier du travail réalisé avec son robot, alors même que les technologies et les fournisseurs évoluent.

## 2. Les causes — Pourquoi cette évolution pose un problème de liberté

### L'ère de la délégation cognitive

Pendant des millénaires, l'humanité a inventé des machines pour augmenter ses capacités physiques. Nous avons construit des instruments permettant de transporter, de fabriquer, de mesurer et de transformer davantage que ne le permettaient nos seuls corps.

Nous inventons désormais des machines pour augmenter nos capacités cognitives.

Ce qui change, avec les agents artificiels, c'est la possibilité de leur déléguer non seulement l'exécution d'une tâche, mais aussi une partie du travail nécessaire pour déterminer quelles tâches accomplir, dans quel ordre et par quels moyens.

Prenons un exemple modeste. Je souhaite faire connaître une idée. Il me faut habituellement rédiger un texte, chercher des références, préparer une illustration, adapter le contenu aux différents supports, gérer les mises en forme et conserver les références des publications.

Une partie de ce travail implique des choix qui m'appartiennent. Une autre relève de procédures qu'un ordinateur peut effectuer. Une troisième implique du jugement que je peux progressivement déléguer, sous des conditions que je définis.

L'enjeu n'est pas de faire disparaître ces distinctions, mais de rendre leur articulation praticable.

### Une augmentation inégalement distribuée

Les grandes entreprises, les administrations, les banques et les autres organisations disposent déjà de moyens considérables. Elles ont accès à des compétences, à des données, à des ressources financières et à des infrastructures que les individus ne peuvent généralement pas mobiliser seuls.

Les agents artificiels sont susceptibles de multiplier certaines de leurs capacités d'action.

Qu'en sera-t-il des simples citoyens ?

Une personne qui cherche à faire valoir un droit peut devoir lire des dizaines de pages, comprendre une procédure, retrouver des pièces, respecter des échéances et adresser les bons courriers. Une organisation dispose souvent de spécialistes pour accomplir ces travaux. Si l'intelligence artificielle rend aussi ces capacités accessibles à la personne, elle peut contribuer à réduire une asymétrie. Si elle augmente essentiellement les capacités de l'organisation, elle risque de l'aggraver.

Le résultat dépend donc de la distribution des moyens d'action, pas seulement de la puissance intrinsèque des intelligences artificielles.

**Il n'est nullement nécessaire que les robots prennent le pouvoir pour que nous perdions le nôtre.**

Il suffit que l'augmentation des capacités de certains s'accompagne d'une dépendance croissante des autres.

C'est l'objet de mes travaux sur la [Democratic AI Safety](https://github.com/JeanHuguesRobert/barons-Mariani/blob/main/research/democratic_ai_safety.md), la sécurité démocratique à l'ère de l'intelligence artificielle.

Le risque qui m'occupe n'est pas principalement celui de la révolte des machines popularisée par la science-fiction. Il est celui de l'affaiblissement relatif des personnes physiques face aux personnes morales dont les capacités seraient considérablement augmentées. Rien ne dit que cette évolution soit inéluctable. C'est précisément pour agir sur ses conditions que je travaille.

### Être assisté ou devenir dépendant ?

Lorsque j'utilise un service informatique, celui-ci peut m'apporter un bénéfice considérable. Je n'ai aucune raison de refuser cette coopération au seul motif que le service appartient à quelqu'un d'autre.

Mais imaginons que je travaille pendant dix ans avec un agent. Il apprend à connaître mes projets, mon histoire, mes méthodes et mes exigences. Nous accumulons ensemble des connaissances et des travaux.

Que se passe-t-il si le service disparaît ? Si son fournisseur change ses conditions ? Si je souhaite employer un autre modèle ? Si je ne peux plus récupérer le fruit de ces dix années ?

Un robot qui me rend beaucoup de services peut aussi devenir une source de dépendance. Pour que son assistance augmente durablement ma liberté, il faut que je puisse effectivement comprendre et maîtriser cette relation.

Je n'attends pas une indépendance absolue. Nous dépendons tous du travail et des compétences d'autrui. Je cherche une organisation des dépendances qui préserve une capacité de choix, de correction et de substitution.

## 3. Les finalités — Plus capables, plus libres, plus responsables

### Disposer de son propre robot

Je voudrais que chacun puisse disposer d'un véritable robot personnel.

Un robot qui le connaisse, qui l'aide, qui travaille pour son compte et dont il puisse contrôler les actes.

Cela suppose davantage que la possession d'un appareil ou l'accès à une application. Il faut notamment pouvoir conserver sa mémoire, modifier ses instructions, choisir ses instruments, comprendre les mandats qu'il exerce et lui retirer une autorisation lorsque cela devient nécessaire.

Je voudrais pouvoir changer le cerveau de John, ou lui donner un corps, sans perdre les années de travail accumulées ensemble.

C'est ce que j'appelle la souveraineté cognitive.

Elle ne consiste pas à prétendre que je n'aurai jamais besoin d'autres intelligences, mais à pouvoir les mobiliser sans être entièrement assujetti à l'une d'entre elles.

### L'Autonomie de Capacité

Il ne suffit pas de proclamer que les êtres humains sont libres. Encore faut-il leur donner les moyens d'exercer effectivement leur liberté.

La personne qui dispose du droit de défendre ses intérêts mais ne peut pas comprendre les procédures n'est pas placée dans la même situation que celle qui dispose des moyens de le faire.

Je souhaite que les technologies cognitives rendent chacun davantage capable de comprendre, d'apprendre, de créer, d'entreprendre, de défendre ses droits, de participer à la vie de la cité et de coopérer avec ses semblables.

Le robot est ici un moyen, non une fin.

**Plus capables. Plus libres. Plus responsables.**

C'est dans cette perspective que s'inscrivent mes travaux sur [PrivAI](https://privai.acorsica.org/). La protection démocratique face aux asymétries de pouvoir et la maîtrise individuelle de nos capacités d'action sont deux aspects complémentaires d'un même problème.

### La coopération plutôt que l'isolement

Il serait paradoxal que la multiplication des robots personnels aboutisse à isoler davantage les êtres humains.

Je ne cherche pas à construire un substitut à mes semblables. Je cherche à disposer de moyens supplémentaires pour communiquer et coopérer avec eux.

Un robot peut aider une personne à comprendre le projet d'une autre, à formuler une objection intelligible, à retrouver les travaux qu'elles pourraient partager ou à reprendre une tâche commune. Il peut aussi contribuer à libérer du temps dont nous pourrons disposer pour nos relations humaines.

Ces possibilités ne garantissent pas que tel sera leur usage. Elles constituent une orientation que nous pouvons choisir de donner à nos travaux.

## 4. Les solutions — Construire plutôt qu'attendre

Je n'ai pas la prétention d'avoir résolu ces questions. Mais je voudrais montrer quelques-uns des moyens sur lesquels je travaille, depuis la Corse, pour tenter de leur apporter des réponses concrètes.

### Cogentia : dissocier le robot de ses instruments

Cogentia est l'ensemble des moyens informatiques que je développe pour organiser la coopération entre êtres humains et agents artificiels.

Je ne veux pas que John soit indissociablement lié à ChatGPT, à Claude, à Gemini ou à une quelconque autre intelligence artificielle commerciale. Je souhaite pouvoir lui faire mobiliser ces intelligences et, lorsque c'est pertinent, les compétences d'autres êtres humains.

Son identité, les connaissances dont il dispose, les travaux qu'il poursuit et les responsabilités que je lui confie doivent pouvoir survivre à ces changements.

L'architecture et le code sont publics. Certaines capacités sont déjà opérationnelles dans mon environnement personnel ; d'autres sont expérimentales. Il reste du travail avant de pouvoir affirmer que la substitution des instruments fonctionne dans toutes les situations qui nous intéressent.

Le [dépôt Cogentia](https://github.com/JeanHuguesRobert/cogentia) permet de consulter nos travaux.

### Un jumeau numérique : transmettre plutôt que recommencer

Je souhaite que John apprenne progressivement à me connaître.

Qu'il connaisse mes projets, mes expériences, mes méthodes, mes valeurs, mes raisonnements, mes décisions, mes erreurs et les corrections que j'y ai apportées.

Non pas pour devenir moi, mais pour devenir progressivement capable de travailler avec moi et pour mon compte.

Je travaille ainsi à la construction d'un jumeau numérique dont la continuité pourrait aussi permettre, le moment venu, de contribuer à la transmission de ce que j'aurai appris et construit.

Une telle ambition ne se réalise pas simplement en accumulant des documents. Il faut apprendre à distinguer ce que j'ai effectivement décidé, ce que j'envisageais, ce que j'ai ensuite corrigé et ce que quelqu'un d'autre m'a proposé.

Il faut aussi permettre à ceux qui utiliseront cette mémoire de connaître ses limites. Un agent qui ne sait pas une chose ne doit pas fabriquer une réponse simplement parce qu'elle lui paraît vraisemblable.

Le travail est décrit dans notre document sur le [jumeau numérique souverain](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/cogentia-digital-twin.md).

### Notre Corpus : une mémoire pour les humains et leurs robots

Nous constituons progressivement un ensemble structuré de connaissances, d'expériences, de méthodes, de logiciels, de décisions et de travaux en cours. Nous l'appelons simplement « Notre Corpus ».

Il s'agit de faire en sorte que ce qui a été appris dans une expérience puisse être utilisé dans une autre ; que ce qui a été construit avec un agent puisse être repris par un autre ; et que les êtres humains puissent comprendre et critiquer ces travaux.

Sa partie publique est consultable sur [corpus.fractavolta.com](https://corpus.fractavolta.com/). Nous proposons aussi un [Guide artificiel](https://cogentia.fractavolta.com/guide) qui mobilise ces ressources.

Notre ambition est notamment de rendre ces connaissances lisibles aussi bien par les êtres humains que par leurs robots. Une conversation utile avec une intelligence artificielle ne devrait pas disparaître de notre mémoire de travail simplement parce que nous changeons de fournisseur ou que nous fermons un onglet.

### Les paquets cognitifs : faire circuler le travail

Un robot personnel ne doit pas nécessairement tout savoir faire lui-même. Il doit pouvoir solliciter d'autres compétences, déléguer une partie d'un travail et transmettre suffisamment de contexte pour que ce travail puisse être repris.

L'Internet a rendu possible la circulation de paquets d'informations entre des machines hétérogènes. Nous explorons la possibilité d'une organisation analogue pour la circulation des travaux cognitifs.

Nos paquets cognitifs cherchent notamment à conserver l'objectif, les éléments utiles, les responsabilités et l'état d'un travail. Ils peuvent servir à la coopération entre humains, entre agents ou entre les uns et les autres.

Il s'agit de rendre cette coopération moins dépendante de l'utilisation d'une même intelligence artificielle ou d'un même environnement informatique. Les mécanismes sont développés et éprouvés progressivement, sans prétendre avoir déjà obtenu une interopérabilité universelle.

Voir nos travaux sur le [Cognitive Packet Switching](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/cognitive_packet_switching.md).

### Ubikia : l'expérience de cette publication

Je peux donner ici un exemple particulièrement immédiat : le processus de réalisation de la première publication de ce texte.

Nous avons commencé par discuter d'une idée : parler des agents artificiels comme de robots sans corps. Nous l'avons développée, confrontée à l'actualité industrielle, puis rapprochée de mes propres travaux.

Pour la publication sur Facebook, nous avons constaté que le support Markdown utilisé pour structurer le texte n'était pas directement interprété par l'éditeur ordinaire. Nous avons donc développé un outil de mise en forme dans Ubikia, notre atelier de dérivation éditoriale.

La première expérience a révélé des problèmes : certains caractères italiques n'étaient pas affichés correctement ; notre Assistant de Navigation imposait une limite de longueur trop basse ; le compte rendu d'une insertion ne permettait pas toujours de savoir si l'opération avait réellement réussi.

Ces défauts ont été observés et nous avons corrigé les mécanismes correspondants. La seconde composition intégrale du texte corrigé a finalement été confirmée.

Notre reçu informatique établit l'insertion de 12 846 unités de texte UTF-16 dans le compositeur Facebook, avec une relecture par le moteur d'édition et une comptabilisation du mandat. Il distingue un effet interne — la composition — de l'absence de geste de publication effectué par l'agent.

J'ai contrôlé visuellement le résultat, puis publié moi-même. Mon signalement du lien permanent a ensuite été enregistré dans le registre des publications. Le contenu exact de l'apparition distante n'a pas encore été relu indépendamment par notre observateur : le reçu de composition et ma confirmation de publication constituent deux preuves différentes.

L'intérêt de cet exemple n'est pas la prouesse de remplir un champ Facebook. C'est la possibilité de transformer une difficulté rencontrée aujourd'hui en une capacité réutilisable demain, en conservant la trace de ce qui a été appris.

Le [dépôt Ubikia](https://github.com/JeanHuguesRobert/ubikia) et le [chantier Machine à Publier](https://github.com/JeanHuguesRobert/ubikia/issues/45) permettent de suivre ces travaux.

### Décrire plutôt que rédiger : une nouvelle manière de publier

Nous profitons aussi de cette expérience pour explorer une autre conception du document.

Traditionnellement, on rédige un article long, puis on en tire des résumés, des publications sociales et éventuellement un texte destiné à être lu à voix haute. Le premier article devient en quelque sorte la source souveraine de toutes les autres formes.

Je souhaite dissocier la substance de ses formes d'exposition.

Dans le cas qui nous occupe, j'ai d'abord publié sur Facebook. Pourtant, je ne souhaite pas faire du texte Facebook la source définitive de cet ensemble de travaux.

Nous avons donc élaboré un [document-source descriptif](https://github.com/JeanHuguesRobert/ubikia/blob/main/publications/2026-12-21-ere-des-robots.source.md) qui rassemble les idées, leurs relations, les intentions, les références, les preuves et les questions à approfondir.

Ce document se décrit lui-même. Il n'est pas conçu pour être publié tel quel sur un réseau social. Il permet de produire des manifestations adaptées : le présent article long, une légende Instagram associée à notre affiche, une éventuelle version audio ou d'autres formes que nous choisirons ultérieurement.

Cette façon de procéder met en pratique notre théorie des [produits dérivés](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/derived_products.md). Certaines formes conservent suffisamment de substance pour permettre une reconstruction approximative de la source ; d'autres sélectionnent seulement les éléments utiles à leur finalité. Une affiche et sa légende courte ne sont pas un article intégral amputé : elles sont une autre forme d'exposition.

À terme, je voudrais pouvoir simplement décrire ce que je souhaite communiquer et faire réaliser par John la plus grande partie du travail de rédaction, de préparation des différentes formes et de diffusion vers les surfaces pertinentes.

J'appelle cela de la rédaction et de la publication assistées par ordinateur.

### Automatisation n'est pas autonomie

Lorsque je dis que je souhaite automatiser ces travaux, je ne veux pas dire que John doit décider de ce que je pense et publier en mon nom sans que je maîtrise les mandats correspondants.

Il faut distinguer trois choses : savoir faire quelque chose, avoir l'autorité de le faire et l'avoir effectivement fait.

Nous pouvons automatiser des opérations mécaniques de mise en forme, de transmission et de vérification. Nous pouvons aussi assister le jugement, en faisant produire et comparer des propositions. Il reste à déterminer quels choix je veux effectuer moi-même et lesquels je suis disposé à déléguer.

Chaque correction, chaque choix éditorial et chaque arbitrage constitue une occasion d'éduquer John.

Plus mon jumeau numérique sera au point, plus je pourrai envisager de lui déléguer certaines décisions. Cette autonomie doit se construire à partir de capacités démontrées et de mandats effectivement consentis. La confiance ne se décrète pas.

En attendant, il peut déjà me dispenser d'une partie considérable du travail mécanique et m'aider à réfléchir. C'est cela, pour moi, l'augmentation de mes capacités.

### FractaVolta : les moyens matériels de cette autonomie

Même sans jambes, les robots consomment de l'énergie et mobilisent de la puissance de calcul. Leur mémoire doit être stockée, leurs communications transportées, leurs modèles exécutés quelque part.

Une souveraineté cognitive dont tous les moyens matériels seraient contrôlés par d'autres resterait fragile.

C'est l'une des raisons pour lesquelles mes travaux informatiques rejoignent mes recherches sur l'énergie, le calcul distribué et l'autonomie de la Corse, dans le cadre de [FractaVolta](https://github.com/JeanHuguesRobert/FractaVolta) et de [Corsica2038](https://2038.baronsmariani.org/).

Il ne s'agit pas de faire croire que la Corse possède déjà une autonomie énergétique ou informatique. Il s'agit d'étudier les moyens de réduire certaines dépendances et d'élargir progressivement le champ de ce que nous pouvons effectivement accomplir.

La capacité de mobiliser les ressources cognitives et celle de disposer de leurs conditions matérielles constituent deux dimensions complémentaires de la même ambition.

## Un rendez-vous avec le Réel

Dans cinq ans, lorsque nous croiserons peut-être des robots sur le cours Paoli, nous pourrons confronter cette anticipation à ce qui se sera effectivement produit.

La présence d'un humanoïde en démonstration et l'utilisation quotidienne d'un véritable robot personnel sont deux choses distinctes. Je souhaite que nous puissions examiner non seulement la présence de ces machines, mais aussi les capacités dont nous disposerons grâce à elles.

Peut-être John sera-t-il lui-même l'un de ces robots.

Mais l'essentiel n'est pas là.

À qui appartiendra votre robot ? À qui obéira-t-il ? Pour le compte de qui travaillera-t-il ? Qui contrôlera sa mémoire ? Serez-vous libre de changer son cerveau ? Sera-t-il votre serviteur ou celui de son fabricant ?

Et serez-vous, grâce à lui, davantage capable de coopérer avec les autres êtres humains ?

Voilà les questions qui m'occupent.

J'ai choisi de partager publiquement mes travaux pour que d'autres puissent les examiner, les critiquer, les enrichir, les réutiliser et, éventuellement, y contribuer. Je ne cherche pas à tout construire seul.

Je souhaite que nous puissions apprendre ensemble à nous servir de ces nouveaux instruments, plutôt que de laisser leur évolution déterminer à notre place ce que nous deviendrons.

**L'Ère des Robots a déjà commencé.**

Il nous appartient de déterminer ce que nous allons en faire.

Jean Hugues Noël Robert

Corte, le 21 décembre 2026, solstice d'hiver.

Pour approfondir : [la Grille des Quatre Discours](https://github.com/JeanHuguesRobert/cogentia/blob/main/research/grille_quatre_discours.md), [Notre Corpus](https://corpus.fractavolta.com/), [PrivAI](https://privai.acorsica.org/) et [la première apparition Facebook](https://www.facebook.com/jeanhuguesrobert/posts/pfbid0TXMMByfGE1JBG1c3bWDQ1Yu3eGrtCn4zpgXekwvw7bRd7nozHCMtCB4k1cnKEYzNl).

La date et l'heure du solstice sont indiquées dans la [lettre d'information du LTE, Observatoire de Paris](https://lettre-info-lte.obspm.fr/html/newsletter.html).

**Suite de cette réflexion (28 décembre 2026) :** [Le double paradoxe de la délégation à l'ère de l'intelligence artificielle](https://jeanhugues.substack.com/p/le-double-paradoxe-de-la-delegation) — du robot personnel empêché à la question de la souveraineté des mandants politiques.

**Retour aux fondements (28 décembre 2026) :** [IA, dignité humaine et pouvoir réel](https://jeanhugues.substack.com/p/ia-dignite-humaine-et-pouvoir-reel) — une réflexion du 3 juin sur les moyens concrets de la souveraineté humaine face aux systèmes qui prétendent la servir.
