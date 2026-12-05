---
title: "La fin de l’ère Python ? Comment l’IA m’a aidé à réécrire en Go un outil vieux de 10 ans"
description: "La réécriture d’OmniDB de Python vers Go comme étude de cas — pourquoi, à l’ère de l’IA, il n’a plus de sens de sacrifier les performances à l’exécution au confort du codage."
locale: "fr"
categories: ["AI", "PostgreSQL", "Software Engineering"]
date: 2026-08-26
tags: ["OmniDB", "Python", "Go", "IA", "PostgreSQL", "Rust", "réécriture de logiciel"]
draft: false
translation_id: "2026-08-26_1"
---

Est-ce moi, ou bien est-il récemment devenu rentable de recourir à un langage compilé même là où, il y a quelques années, Python aurait été le choix automatique ?

OmniDB était autrefois un outil graphique populaire pour PostgreSQL — construit sur Python/Django, avec un frontend de bureau qui a commencé sur Electron avant d’être remplacé par le plus léger NW.js. Le projet a fini par s’enliser. Non pas parce que l’idée était mauvaise, mais parce que maintenir une pile Python monolithique était devenu intenable. Cet article n’est pas un tutoriel de réécriture. C’est une réflexion sur les raisons pour lesquelles des projets comme celui-ci meurent — et sur la façon dont une pile moderne, combinée à l’IA, change les règles du jeu.

**Thèse :** réécrire un vieux logiciel passait autrefois pour quasiment suicidaire (« ne réécrivez jamais de zéro »). Aujourd’hui, grâce aux évolutions technologiques et à l’IA, la réécriture devient de plus en plus un choix rationnel — et je ne suis pas seul à le constater, comme le montreront quelques exemples bien connus de grandes entreprises.

---

## 1. L’ancien dogme : le temps du développeur coûte plus cher que le CPU

> « Le matériel est bon marché, le temps des développeurs est cher. »

Ce principe a remporté les guerres de langages des quinze dernières années. Le développement en Python était rapide, la syntaxe accueillante, l’écosystème de bibliothèques énorme. Et alors, si l’application consomme 150 Mo de RAM et met quelques secondes à démarrer ? Pas grave — on attendra, ou on achètera une machine plus costaude. Pratiquement tous les langages populaires de cette époque (Python, JavaScript/TypeScript, Java) sont soit interprétés, soit exécutés sur une machine virtuelle. Personne ne se souciait beaucoup de l’efficacité à l’exécution, parce que « le matériel rattrapera son retard ».

## 2. L’IA change l’équation

L’IA se charge désormais du code répétitif, de la refactorisation et même de la conversion de logique d’un langage à l’autre. Le temps passé à écrire du code typé et compilé n’est plus automatiquement plusieurs fois supérieur à celui d’écrire du Python — l’IA peut le générer en quelques secondes aujourd’hui.

La conséquence : à mesure que le coût d’écriture du code baisse, **l’efficacité à l’exécution, la vitesse de réponse et l’empreinte mémoire** reviennent au premier plan — précisément les choses qu’on a allègrement sacrifiées au confort des développeurs ces quinze dernières années.

Quelque chose qui mérite réflexion : est-il encore judicieux de payer le « codage confortable » avec les performances d’une application, alors qu’un LLM écrit de toute façon la majeure partie de ce code à votre place ?

## 3. L’illusion du confort, ou l’enfer du déploiement Python

Python est confortable à **écrire** — mais le mettre entre les mains d’un utilisateur est une autre histoire :

- environnements virtuels et conflits de dépendances,
- versions d’interpréteur différentes selon Linux/macOS/Windows,
- bibliothèques C à compiler séparément pour chaque plateforme,
- PyInstaller/cx_Freeze comme « solution » — avec pour résultat un énorme dossier rempli de fichiers `.so`/`.dll`,
- une configuration de CI sur mesure pour chaque plateforme cible.

Go résout tout cela autrement :

- **un seul binaire statique** — pas d’environnement d’exécution, pas de dépendances,
- **compilation croisée en une seule commande** (`GOOS=linux`, `GOOS=darwin`, `GOOS=windows`) directement depuis une seule machine,
- **pérennité à long terme** — dans dix ans, il suffira de télécharger le binaire et de le lancer. Pas de danse du `pip install`, pas de chaînes de dépendances cassées.

Le paradoxe : le développement en Go finit par être plus simple et plus durable, parce qu’il élimine le bagage opérationnel du déploiement. Ce que le confort de Python semble vous faire économiser au départ revient sous forme de dette que vous payez à chaque version.

## 4. Je ne suis pas le seul — les grandes entreprises font le même genre de réécritures

Ce n’est pas seulement le ressenti d’un développeur qui ressuscite un projet personnel vieux de dix ans. De nombreuses grandes entreprises ont pris la même direction ces dernières années — loin des environnements d’exécution confortables mais plus lents, vers des environnements plus rapides et plus prévisibles :

- **Discord** a réécrit son service Read States (qui suit les messages que vous avez lus) de Go vers Rust. La raison n’était pas « Go est mauvais », mais un point de douleur précis : le ramasse-miettes de Go provoquait des pics de latence sous charge. Rust, sans ramasse-miettes, a réglé le problème — et même avec une optimisation de base, il a surpassé la version Go réglée à la main ([Discord Blog](https://discord.com/blog/why-discord-is-switching-from-go-to-rust)).
- **Dropbox** a réécrit le cœur de son moteur de synchronisation (nom de code interne Nucleus) de Python vers Rust. L’ancien modèle de données n’avait pas d’identifiants de fichiers stables à travers les déplacements, et les limites d’empreinte mémoire ne pouvaient pas être corrigées par des rustines successives — il fallait un nouveau cœur déterministe et monothread, testable par fuzzing à très grande échelle. Selon les mots de l’équipe, Rust a été un « multiplicateur de force » et l’une des meilleures décisions qu’elle ait prises ([Dropbox Tech](https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine)).
- **Uber** a réécrit les nœuds de travail de sa couche de stockage de données Schemaless de Python (Flask/uWSGI, une requête par processus) vers Go, afin de tirer parti de la concurrence légère plutôt que de monter en charge uniquement en lançant davantage de processus. Une grande partie de sa plateforme plus large a ensuite pris la même direction — Python et Node.js ne tenaient plus dans leur budget de latence à l’échelle de leur trafic ([Uber Blog](https://www.uber.com/en-IT/blog/schemaless-rewrite/)).
- **Cloudflare** a publié en février 2026 un article décrivant comment un ingénieur, avec l’aide de l’IA, a construit **vinext** de zéro en une seule semaine — une réimplémentation complète de Next.js sur Vite à la place de Turbopack, déployable directement sur Cloudflare Workers. Elle couvre 94 % de la surface d’API de Next.js 16, compile 4,4 fois plus vite (1,67 s contre 7,38 s) et livre un bundle client 57 % plus petit (72,9 Ko contre 168,9 Ko compressés en gzip). Coût : environ 1 100 $ de jetons d’API sur quelque 800 sessions OpenCode. Selon les mots de Cloudflare, « presque chaque ligne de code de vinext a été écrite par l’IA » — l’humain s’est occupé des décisions d’architecture, de la priorisation et de sortir l’IA des impasses ([Cloudflare Blog](https://blog.cloudflare.com/vinext/)).

Le fil conducteur des trois premiers cas : il n’a jamais été question de mode ni de « réécrivons-le parce que Go/Rust est tendance ». Il s’agissait toujours d’un plafond concret et mesurable — latence, mémoire, prévisibilité — qu’on ne pouvait pas lever dans le langage d’origine sans un changement fondamental d’architecture. Cloudflare va ensuite plus loin et met en scène la thèse même de cet article : ce qui prenait autrefois des mois à une équipe, une seule personne l’a réalisé en une semaine, pour un coût bien inférieur au salaire mensuel d’un développeur.

## 5. Étude de cas : OmniDB en chiffres

Une comparaison directe de l’ancien OmniDB 3.2 (Python/Django + NW.js) et du nouvel OmniDB 4.2 (Go/Wails), mesurée sur la même machine :

| Métrique | Ancien OmniDB 3.2 (Python/NW.js) | Nouvel OmniDB 4.2 (Go/Wails) | Différence |
|---|---|---|---|
| Taille du `.app` | 478 Mo | 73 Mo | −405 Mo (−85 %) |
| Archive de téléchargement | 201 Mo | 28 Mo | −173 Mo (−86 %) |
| Démarrage du serveur backend (jusqu’à l’état « à l’écoute ») | 0,32 s | 0,05 s | ~6 fois plus rapide |
| RSS du backend au repos | 104 Mo | 19 Mo | ~5 fois moins |

Une note de méthode, par honnêteté : je n’inclus pas de chiffre pour le démarrage complet de l’application graphique (NW.js/Chromium contre la vue web système de Wails) — l’écart est probablement encore plus grand, mais sans mesure propre, je ne ferais que deviner. La RAM totale de l’application ne peut pas non plus être comparée équitablement : NW.js transporte en lui toute son instance de Chromium, tandis que Wails utilise le WebKit du système, dont la mémoire est comptabilisée séparément sous les processus `com.apple.WebKit.*` sur macOS. Les chiffres ci-dessus ne portent donc que sur le serveur backend — une affirmation plus modeste, mais vérifiable.

Ce qui s’est perdu dans la réécriture : le système de plugins (plugins Python) et le débogueur pas à pas de PL/pgSQL, qui nécessitait sa propre extension C dans `shared_preload_libraries` — quelque chose qu’aucun PostgreSQL managé ne vous laisserait charger aujourd’hui de toute façon. Avec eux ont disparu trois intégrations de plugins pour des projets amont morts depuis longtemps (pglogical, Postgres-BDR, Postgres-XL). Toutes les réécritures ne se font pas sans perte, et il est inutile de prétendre le contraire.

## 6. Python à l’ère de l’IA — performances réelles contre performances apparentes

Python connaît un essor en ce moment grâce à l’IA et au ML, mais il y a un hic : dans l’entraînement et l’inférence des modèles, il fait surtout office de « colle » — le calcul proprement dit s’exécute en C++/CUDA/PyTorch en dessous. Pour les outils de bureau, les utilitaires en ligne de commande et les clients de bases de données, en revanche, Python apporte tout le poids de son environnement d’exécution — démarrage lent, empreinte mémoire plus élevée — sans que l’utilisateur profite réellement de sa flexibilité. Il ne fait que la payer.

Python joue aussi, à l’ère de l’IA, un second rôle qu’il vaut la peine de distinguer du premier : celui de **langage d’exécution des agents IA eux-mêmes**. Les interpréteurs de code, les environnements isolés de traitement de fichiers et les frameworks d’agents se tournent presque toujours vers Python — il dispose d’un riche écosystème de bibliothèques de traitement de données (pandas, openpyxl, Pillow), c’est le langage sur lequel les LLM ont le plus de données d’entraînement et, surtout, un script qu’un agent génère et exécute une fois n’est distribué nulle part. Il vit quelques secondes dans un bac à sable isolé, puis disparaît.

C’est une situation fondamentalement différente d’une application que des centaines de personnes installent sur leur propre machine et ouvrent tous les jours. Personne ne se soucie de la vitesse de démarrage d’un script ponctuel dans un bac à sable ; la vitesse de démarrage d’une application de bureau que l’on ouvre dix fois par jour, en revanche, intéresse beaucoup de monde. Python comme colle pour les agents et Python comme environnement d’exécution d’une application de bureau distribuée sont deux métiers différents aux exigences différentes — et c’est une erreur de les confondre simplement parce que c’est le même langage.

## 7. Conclusion : des leçons pour les projets futurs

1. Réécrire un projet dans un langage plus efficace n’est plus un caprice élitiste — l’IA a considérablement réduit le coût de la conversion comme de la maintenance courante, et de grandes entreprises comme Discord, Dropbox, Uber et Cloudflare le font aussi, dès qu’elles se heurtent à un plafond de performance concret ou veulent tirer parti du développement assisté par l’IA.
2. Python garde sa place là où il domine — science des données, prototypage d’IA, scripts ponctuels d’agents.
3. Pour les outils distribués et les applications clientes, en revanche, il est désormais judicieux de revenir à des langages compilés et autonomes — Go, Rust, Zig.
4. N’ayez pas peur de ressusciter de bons vieux outils — une pile moderne associée à l’IA peut leur offrir une seconde vie pour une fraction du coût de maintenance.

Le nouvel OmniDB 4.2 est téléchargeable gratuitement sur 🔗 [www.omnidb.net](https://www.omnidb.net).

---

*Vous avez une histoire similaire de réécriture d’un vieil outil dans un autre langage ? J’aimerais la connaître.*
