---
title: "Une version, cinq gestionnaires de paquets : faciliter l’installation et les mises à jour pour les utilisateurs"
description: "Installer est facile ; ce sont les mises à jour qui comptent vraiment. Comment livrer une application à partir d’un seul tag via Homebrew, winget, Scoop, Flatpak et Docker."
locale: "fr"
categories: ["Software Engineering", "PostgreSQL"]
date: 2026-11-19
tags: ["Homebrew", "winget", "Scoop", "Flatpak", "GoReleaser", "Docker", "distribution", "open source"]
draft: false
translation_id: "2026-11-19_1"
---

Publier une nouvelle version d’une application est facile. Une release apparaît sur GitHub, vous y joignez les archives, et c’est terminé. Mais un utilisateur qui a téléchargé votre application il y a six mois ne sait pas que la nouvelle version existe. Et ce n’est pas sa faute si elle ne lui parvient jamais ; c’est la faute de la façon dont vous avez livré l’application au départ.

L’installation est un événement ponctuel. La vraie différence entre « téléchargez-le sur le site » et un logiciel correctement distribué, ce sont les **mises à jour** : qui les lance, avec quelle facilité, et si l’on peut revenir en arrière. J’ai travaillé sur cette question pour mes propres outils (OmniDB, PgArachne, pg_procrustes, pg_dbml et d’autres) et j’ai abouti à une répartition qui n’a pas de réponse unique pour toutes les plateformes.

## Comment je choisis

Pour chaque plateforme, je me suis posé quatre questions :

- Comment l’application est-elle **installée** ?
- Comment est-elle **mise à jour**, et qui déclenche la mise à jour ?
- Peut-on **revenir** à une version antérieure ?
- Qui la **maintient** : moi, la communauté ou un relecteur tiers ?

## macOS : Homebrew

Sous macOS, Homebrew est pertinent pour tout. Une **formula** sert pour la ligne de commande, un **cask** pour les applications à interface graphique.

```bash
brew install --cask heptau/tap/omnidb   # GUI (cask)
brew install heptau/tap/pg-procrustes   # CLI (formula)
brew install heptau/tap/pg-dbml         # CLI (formula)
brew upgrade                            # tout mettre à jour
```

La décision qui mérite réflexion est celle d’un **tap personnalisé** contre le dépôt officiel. Un tap personnalisé (`heptau/tap`) fonctionne tout de suite : il suffit d’un dépôt GitHub et de quelques fichiers dedans. On n’entre dans le `homebrew-cask` officiel que lorsque le projet est assez connu et, surtout, que votre application est **signée et notarisée par Apple** (ce qui suppose un compte Apple Developer payant).

Homebrew ne contourne d’ailleurs pas Gatekeeper. Il marque une application téléchargée avec l’indicateur de quarantaine, exactement comme un navigateur, de sorte que macOS la vérifie au premier lancement. Il existait autrefois une option `--no-quarantine` qui permettait aux utilisateurs de désactiver la quarantaine, mais depuis Homebrew 5.0.0, elle est obsolète, car Homebrew ne veut pas faciliter le contournement des fonctions de sécurité de macOS. Les casks non signés sont signalés comme obsolètes, et le dépôt officiel devait supprimer, à partir de septembre 2026, tous les casks que Gatekeeper rejette (je l’ai vérifié dans l’annonce de Homebrew 5.0.0, pas en pratique).

Ce qu’il faut en retenir est simple : **la signature et la notarisation sont votre travail, pas celui de Homebrew.** Sans elles, Gatekeeper bloque l’application au premier lancement quelle que soit la manière dont elle a été installée, et vous n’entrerez pas dans le dépôt officiel. Dans votre propre tap, personne ne retire un cask, mais Gatekeeper sur la machine de l’utilisateur s’applique tout de même.

Une chose qui aide les utilisateurs, quelle que soit la manière dont ils ont installé l’application : si vous l’avez déjà installée manuellement (en téléchargeant un `.dmg` ou un zip) et voulez que Homebrew la gère désormais, il n’est pas nécessaire de la supprimer et de la télécharger à nouveau. Il suffit d’exécuter :

```bash
brew install --cask --adopt heptau/tap/omnidb
```

L’option `--adopt` reprend une application existante dans `/Applications` si elle est identique à celle que le cask installerait, et dès lors Homebrew la gère, de sorte que `brew upgrade` la mettra à jour. D’après la documentation, les fichiers existants doivent être **identiques** à ceux qui seraient installés, c’est donc surtout utile quand on a la même version que le cask. Elle ne peut pas être combinée avec `--force`. Pour un auteur, c’est une bonne nouvelle : les utilisateurs qui ont téléchargé l’application sur le site peuvent être basculés vers Homebrew sans réinstallation.

## Windows : winget et Scoop

**winget** est un gestionnaire de paquets livré avec Windows 11 comme avec Windows 10 (depuis la version 1809, dans le cadre du composant App Installer). L’utilisateur tape `winget install` et `winget upgrade` et n’a besoin de rien d’autre. Pour vous, cela signifie soumettre un manifeste sous forme de pull request au dépôt `microsoft/winget-pkgs`. Les exigences sont une URL d’installateur stable et une installation silencieuse. L’approbation est plus lente qu’avec votre propre tap, mais une fois le premier paquet accepté, les versions suivantes peuvent être soumises automatiquement.

J’ai un exemple fonctionnel avec l’application graphique **OmniDB**. L’utilisateur tape :

```powershell
winget install heptau.OmniDB
winget upgrade heptau.OmniDB
```

Pour une application graphique, le choix le plus naturel est un **véritable installateur** (`.exe` ou `.msi`), car il doit créer des raccourcis, enregistrer un désinstallateur, etc. C’est pourquoi OmniDB construit un installateur NSIS au moment de la release, et un script génère le manifeste à partir de celui-ci et des sommes de contrôle. Le manifeste se compose de trois fichiers YAML (version, installateur et description). Le fichier de l’installateur est le plus important :

```yaml
PackageIdentifier: heptau.OmniDB
PackageVersion: 5.5.0
InstallerType: nullsoft
Scope: machine
InstallModes:
  - interactive
  - silent
  - silentWithProgress
UpgradeBehavior: install
Installers:
  - Architecture: x64
    InstallerUrl: https://github.com/heptau/omnidb/releases/download/v5.5.0/OmniDB-win-x64-setup.exe
    InstallerSha256: …
ManifestType: installer
```

La partie `silent` est l’« installation silencieuse » dont j’ai parlé ; sans elle, `winget upgrade` ne pourrait pas s’exécuter sans intervention de l’utilisateur. L’identifiant `heptau.OmniDB` suit le format `Éditeur.Nom`, qui est une convention de winget.

Winget a une propriété que je n’ai vue dans aucun autre gestionnaire de paquets : **il peut mettre à jour même une application que l’utilisateur a installée manuellement**, en téléchargeant l’installateur sur le site. Cela fonctionne parce que tout installateur Windows classique écrit une entrée dans le registre pour la liste « Applications et fonctionnalités » (ARP, Ajout/Suppression de programmes) : nom, éditeur et version. Winget lit ces entrées et essaie de les faire correspondre à des paquets du dépôt. Quand il y parvient, `winget list` affiche l’application installée manuellement à côté des autres, et `winget upgrade` peut la mettre à jour comme si winget l’avait installée dès le départ.

Cela mène à un conseil pratique pour l’auteur : **veillez à ce que le nom et l’éditeur dans l’installateur correspondent au manifeste**, ou indiquez-les dans le manifeste dans le champ `AppsAndFeaturesEntries`. La correspondance repose sur les noms et les versions, et quand elle échoue, l’application n’apparaît pas dans `winget upgrade` ou a la version « Unknown ». Ne la considérez donc pas comme une garantie, mais comme un bonus qu’il faut surveiller. Homebrew a quelque chose de semblable, mais de différent : il ne peut pas trouver l’application de lui-même, et l’utilisateur doit l’« adopter » manuellement (voir la commande `--adopt` dans la section macOS).

La release elle-même se termine alors automatiquement : un script crée une branche dans le fork `heptau/winget-pkgs` et ouvre une pull request avec la nouvelle version. Le premier paquet a dû être soumis à `winget-pkgs` à la main, car un nouveau paquet passe par une approbation différente de celle d’un simple changement de version. Le script le sait et refuse de soumettre automatiquement un paquet qui n’existe pas encore en amont.

**Pour les outils en ligne de commande, un installateur n’est pas nécessaire.** Winget connaît le type `portable` (un `.exe` autonome) et, depuis la version 1.4, aussi `zip`, dont il extrait un fichier portable imbriqué. Une archive que vous publiez déjà suffit donc, et le manifeste a simplement un autre type. Voici à quoi cela ressemblerait pour l’archive que pg_procrustes publie déjà (je ne l’ai pas encore soumise à `winget-pkgs` ; ce n’est qu’une démonstration) :

```yaml
InstallerType: zip
NestedInstallerType: portable
NestedInstallerFiles:
  - RelativeFilePath: pg_procrustes.exe
Installers:
  - Architecture: x64
    InstallerUrl: https://github.com/heptau/pg_procrustes/releases/download/v0.6.1/pg_procrustes-0.6.1-windows-amd64.zip
    InstallerSha256: 6d361058befc5176516b52017428abd271d41a2b2d5192968b73097de3b549bc
```

Winget décompresse un tel outil dans le répertoire de l’utilisateur et l’expose dans le `PATH`, sans droits d’administrateur et sans installateur. Jusqu’ici, je n’ai essayé cette voie qu’au niveau de la documentation, pas dans une vraie pull request vers `winget-pkgs` ; vérifiez donc les noms exacts des champs dans le schéma du manifeste avant de soumettre.

**Scoop** est une bonne alternative pour la ligne de commande et les applications portables. Il s’installe dans le répertoire de l’utilisateur sans droits d’administrateur, et l’on peut mettre en place son propre **bucket** (l’équivalent d’un tap) en quelques minutes.

```powershell
scoop bucket add heptau https://github.com/heptau/scoop-bucket
scoop install pgarachne
scoop update pgarachne
```

**Chocolatey** mérite aussi d’être mentionné : c’est un gestionnaire de paquets plus ancien, utilisé surtout en entreprise. Pour les nouveaux projets, cependant, winget et Scoop sont plus pratiques.

## Linux

Ici, les chemins divergent pour les applications graphiques et en ligne de commande.

### Applications graphiques : Flatpak

Pour les applications à fenêtre, Flatpak est un choix raisonnable. L’application s’installe depuis Flathub, se met à jour avec `flatpak update` et s’exécute dans un bac à sable. Le bac à sable est précisément ce qui compte pour un client PostgreSQL. L’application ne peut pas voir `~/.pgpass` ni les sockets Unix d’elle-même, les permissions doivent donc être listées explicitement dans le manifeste (j’en parle plus en détail dans l’article [Applications en bac à sable : quand l’isolation coupe la base de données de .pgpass](https://port.80.cz/fr/2026-09-09_app-sandbox-pgpass/)).

Je mentionnerai Snap et AppImage en une seule phrase : Snap est lié à Canonical, et AppImage n’a pas de mécanisme de mise à jour propre.

### Ligne de commande : Homebrew

À ce stade, j’avais d’abord envisagé des paquets `.deb` et `.rpm`. J’ai rencontré deux problèmes :

- Un simple `.deb` ou `.rpm` téléchargé depuis GitHub **ne se met pas à jour**. L’utilisateur devrait surveiller lui-même les nouvelles versions.
- Pour qu’il se mette à jour, il faut son propre dépôt apt ou dnf : une clé de signature, de l’hébergement et la maintenance des métadonnées. C’est une charge disproportionnée pour un seul auteur.

C’est pourquoi, sous Linux, le choix pragmatique pour moi est **Homebrew**. C’est la même commande que sous macOS, il s’installe dans `/home/linuxbrew/.linuxbrew`, ne demande pas les droits root et n’entre pas en conflit avec le gestionnaire de paquets du système. Et la formula peut être exactement la même. Ma formula PgArachne contient simplement des blocs `on_macos` et `on_linux` pointant vers des archives précompilées de la release GitHub :

```ruby
on_linux do
  if Hardware::CPU.arm?
    url "https://github.com/heptau/pgarachne/releases/download/v#{version}/pgarachne-linux-arm64.tar.gz"
    sha256 "…"
  else
    url "https://github.com/heptau/pgarachne/releases/download/v#{version}/pgarachne-linux-amd64.tar.gz"
    sha256 "…"
  end
end
```

Pas de compilation, seulement le téléchargement d’un binaire prêt à l’emploi et sa vérification par rapport à la somme de contrôle.

Homebrew sous Linux a toutefois des inconvénients, et il est juste de les nommer :

- Il apporte ses propres dépendances (git, curl, ruby), il est donc plus lourd qu’un simple binaire. Sur un petit conteneur, cela peut compter.
- Si une formula n’a pas d’archive précompilée, Homebrew compilerait à partir des sources sur le serveur. C’est pourquoi il faut pointer vers des binaires prêts à l’emploi.

## Serveur : l’exemple de PgArachne

Un serveur se met à jour autrement qu’un poste de travail. La mise à jour de la passerelle à laquelle se connectent les applications doit être **contrôlée**, pas silencieuse. Je ne veux pas qu’elle bascule d’elle-même vers une nouvelle version un vendredi soir.

Homebrew gère bien cela :

```bash
brew install heptau/tap/pgarachne
brew services start pgarachne      # crée le service
brew upgrade pgarachne             # nouvelle version
brew services restart pgarachne    # redémarrage après la mise à jour
```

Sous Linux, `brew services` crée un service **utilisateur** systemd. Pour qu’il tourne sans utilisateur connecté, il faut activer une fois `loginctl enable-linger`. Si l’on veut automatiser les mises à jour, il suffit d’appeler `brew upgrade` depuis cron ou un timer systemd, mais délibérément et à un moment que l’on choisit.

### Et `git pull` ?

J’ai aussi envisagé la solution la plus simple : garder un clone du dépôt sur le serveur et le mettre à jour avec `git pull`. Il y a deux variantes, et toutes deux ont un hic.

- **Un dépôt avec le code source.** Le serveur a besoin d’un compilateur (une chaîne d’outils Go, dans ce cas), et après chaque `git pull`, l’application doit être **recompilée**. Une mise à jour n’est alors pas seulement un téléchargement mais aussi une compilation, qui peut échouer sur le serveur.
- **Un dépôt avec uniquement des binaires prêts à l’emploi.** Je l’ai envisagé comme un raccourci. On n’a rien à compiler, mais git n’est pas fait pour cela : chaque version d’un binaire reste à jamais dans l’historique, si bien qu’après quelques releases, le clone atteint des centaines de mégaoctets. De plus, toutes les plateformes sont clonées, pas seulement la vôtre. Et rien ne vérifie que le binaire téléchargé est bien celui que vous avez publié (pas de sommes de contrôle).

Fait intéressant, Homebrew fait lui aussi cela : un tap est un dépôt git, et `brew update` est essentiellement un `git pull`. La différence est que le dépôt ne contient que de petites descriptions textuelles (les formulas), pas de binaires. Les binaires eux-mêmes sont téléchargés depuis les releases, vérifiés par rapport à une somme de contrôle, et la version est choisie selon la plateforme. C’est donc `git pull` pour les métadonnées et un téléchargement pour les données, et c’est cette séparation qui en fait une solution utilisable.

Pour le développement, `git pull` suffit. En production, je ne l’utiliserais que via un tap, pas directement.

## Docker : le chemin le plus court pour les serveurs

Pour les applications serveur, la mise à jour la moins douloureuse passe souvent par une **image Docker** avec un tag de version :

```yaml
services:
  app:
    image: ghcr.io/your-account/your-app:2.0.2
```

Une mise à jour consiste à changer le numéro de version et à lancer `docker compose pull && docker compose up -d`. Un retour en arrière, c’est la même chose avec le numéro précédent. C’est la manière la plus directe de gérer les versions, mais elle suppose que vous avez déjà Docker sur le serveur et que vous l’utilisez.

J’avoue que je ne publie pas encore d’image PgArachne. C’est un autre canal que GoReleaser pourrait gérer à partir du même tag, et si je l’ajoute, ce ne sera qu’un bloc de plus dans la configuration.

## Et les applications web (PWA) ?

Avec les PWA, la situation est l’inverse de tout ce qui précède : elles n’ont pas besoin d’être mises à jour, car la mise à jour se fait au prochain chargement de la page. Un gestionnaire de paquets ne peut rien y améliorer. Il ne reste que l’**installation**, et celle-ci ne prend que deux clics dans un navigateur.

Je me suis tout de même demandé si l’on pouvait installer l’icône de l’application via Homebrew, pour qu’elle soit à côté de vos autres applications et dans votre `Brewfile`. Sous macOS, cela s’avère étonnamment simple. Quand on ajoute une PWA au bureau dans Safari, on obtient un `.app` qui ne contient qu’un `Info.plist` (avec tout le manifeste de l’application web), une icône et une signature. Aucun code exécutable ; c’est le système qui le fournit. Une telle application peut simplement être zippée et publiée comme cask. Pour l’instant, ce n’est qu’une démonstration (je ne publie pas encore de release de Lumifex avec ce fichier, l’URL et la somme de contrôle sont donc des substituts) :

```ruby
cask "lumifex" do
  version "1.0"
  sha256 "…"

  url "https://github.com/heptau/lumifex/releases/download/v#{version}/Lumifex.app.zip"
  name "Lumifex"
  homepage "https://lumifex.80.cz/"

  depends_on macos: ">= :sonoma"

  app "Lumifex.app"
end
```

Je l’ai essayé, et une copie avec l’indicateur de quarantaine (comme après un téléchargement sur Internet) se lance sans la moindre erreur, alors qu’elle n’est signée qu’ad hoc. Mais je ne l’ai testée que sur le Mac même où le bundle a été créé ; considérez donc cela comme une vérification assortie d’une réserve.

Il faut être honnête sur ce que l’on gagne et ce que l’on ne gagne pas. Les mises à jour se font toujours à l’intérieur de la PWA, et `brew upgrade` n’y change rien. Ce que l’on obtient, c’est une seule commande d’installation, une icône dans le Launchpad et la possibilité de garder l’application dans un `Brewfile`. Je ne m’attendrais à rien d’aussi simple sous Windows et Linux. Un raccourci qui lance le navigateur en mode application pourrait être créé via Scoop ou un petit installateur, mais je ne l’ai pas essayé, et sous Linux, un Flatpak serait une enveloppe avec son propre environnement d’exécution, pas un lien.

## Comparaison

| Voie | Installation | Mise à jour | Retour en arrière | Maintenu par |
|---|---|---|---|---|
| Téléchargement manuel | télécharger et décompresser | manuelle | manuel | l’utilisateur |
| Homebrew (macOS, Linux) | `brew install` | `brew upgrade` | `brew install` d’une version précise (limité) | moi (tap) |
| winget | `winget install` | `winget upgrade` | version précise | moi + relecteur |
| Scoop | `scoop install` | `scoop update` | `scoop reset` | moi (bucket) |
| Flatpak | `flatpak install` | `flatpak update` | `flatpak update --commit` | moi + Flathub |
| Docker | `docker pull` | changer le tag | changer le tag | moi (registre) |

## Comment éviter que cela fasse du travail en plus

Cinq canaux ressemblent à cinq tâches à chaque release. La réponse est l’automatisation : tous les artefacts doivent se générer d’eux-mêmes à partir d’**un seul tag**. Pour cela, j’utilise **GoReleaser**, qui construit des binaires pour toutes les plateformes à partir d’une seule base de code, les range dans des archives et calcule les sommes de contrôle.

La base de la configuration de PgArachne ressemble à ceci :

```yaml
version: 2

project_name: pgarachne

builds:
  - id: cli
    main: ./cmd/pgarachne
    binary: pgarachne
    env:
      - CGO_ENABLED=0
    goos: [darwin, linux, windows]
    goarch: [amd64, arm64]
    ldflags:
      - -s -w
      - -X github.com/heptau/pgarachne/internal/version.Version={{ .Version }}

archives:
  - id: cli-archive
    ids: [cli]
    name_template: "{{ .ProjectName }}-{{ .Os }}-{{ .Arch }}"
    formats: [tar.gz]
    format_overrides:
      - goos: darwin
        formats: [zip]
      - goos: windows
        formats: [zip]

checksum:
  name_template: checksums.txt
```

C’est la vraie configuration. La formula du tap est ensuite générée par mon script à partir des sommes de contrôle que produit GoReleaser. Mais GoReleaser peut faire plus : il peut créer lui-même la formula, le manifeste Scoop et le manifeste winget et les pousser vers le dépôt approprié :

```yaml
brews:
  - repository:
      owner: heptau
      name: homebrew-tap
    homepage: "https://www.pgarachne.com/"
    description: "PostgreSQL JSON-RPC gateway"

scoops:
  - repository:
      owner: heptau
      name: scoop-bucket
    homepage: "https://www.pgarachne.com/"
    description: "PostgreSQL JSON-RPC gateway"
```

(J’inclus cette seconde partie pour montrer ce qui est possible ; je ne l’utilise pas encore pour PgArachne.)

Ce qui ne peut pas être automatisé, ou difficilement : la **notarisation** d’Apple, l’approbation sur **Flathub** et la pull request vers **winget-pkgs**, où un humain ou un bot se tient toujours à la fin pour vérifier le paquet.

## Conclusion

Ma recommandation, qui est ce que j’utilise actuellement :

- **macOS :** Homebrew (cask pour les applications graphiques, formula pour la ligne de commande), avec notarisation.
- **Windows :** winget, ou Scoop pour la ligne de commande et les applications portables.
- **Linux :** Flatpak pour les applications graphiques, Homebrew pour la ligne de commande.
- **Serveur :** Homebrew avec `brew services`, ou Docker avec un tag de version.

Le noyau commun tient en une chose : **la mise à jour est une fonctionnalité du produit, pas une réflexion après coup.** Les utilisateurs devraient l’obtenir aussi facilement que l’installation, et vous devriez l’obtenir à partir d’un seul tag, sans aucun clic manuel.
