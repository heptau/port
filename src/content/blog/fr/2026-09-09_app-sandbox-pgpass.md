---
title: "Applications en bac à sable : quand l’isolation coupe la base de données de .pgpass"
description: "Comment j’ai placé OmniDB dans le bac à sable de macOS et me suis heurté à un fichier .pgpass inaccessible — et à quoi ressemble une UX de permissions à la demande, sûre, sur macOS, Linux et Windows."
locale: "fr"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-09-09
tags: ["bac à sable", "macOS", "Linux", "Windows", "sécurité", "PostgreSQL", "OmniDB", "Flatpak", "MSIX"]
draft: false
translation_id: "2026-09-09_1"
---

En tant que développeurs, nous voulons construire des applications sûres. L’une des meilleures mesures pour protéger l’utilisateur consiste à placer l’application dans un bac à sable (un environnement isolé). Un bac à sable garantit que, même si une vulnérabilité est découverte dans l’application, un attaquant ne peut pas parcourir librement le disque de l’utilisateur ni lire les données sensibles appartenant à d’autres programmes.

Mais la sécurité a un prix, payé en obstacles pour les développeurs comme pour les utilisateurs. J’ai récemment placé OmniDB dans le bac à sable sous macOS et je me suis très vite heurté à un problème classique : sans prévenir, l’application ne pouvait plus lire les mots de passe de mes bases de données PostgreSQL.

---

## 1. Une histoire de terrain : où est mon `.pgpass`, et pourquoi est-il juste qu’il soit caché ?

PostgreSQL utilise couramment le fichier `~/.pgpass`, stocké dans le répertoire personnel de l’utilisateur. Ce fichier contient des identifiants en clair — hôtes, ports, bases de données, noms d’utilisateur et mots de passe.

Dès que j’ai enfermé [OmniDB](https://www.omnidb.net) dans le bac à sable de macOS, le système a strictement coupé l’application du répertoire personnel. OmniDB ne pouvait pas se connecter à la base de données, car il ne voyait tout simplement pas `.pgpass`.

## 2. Pourquoi un accès « uniquement sur demande » est-il en réalité un gain de sécurité ?

Au premier abord, c’était une gêne, mais avec le recul, c’est une excellente fonction de sécurité. Un fichier `.pgpass` contient souvent des dizaines de mots de passe de bases de production et de développement. Voulez-vous vraiment que n’importe quelle application téléchargée ait un accès automatique à un tel coffre au trésor ? Certainement pas. Si une application non vérifiée obtenait un accès complet à ce fichier, elle pourrait envoyer tous vos mots de passe ailleurs sans que vous le sachiez jamais.

## 3. Comment l’ai-je résolu sous macOS ?

Au lieu de demander une large autorisation d’accès complet au disque (qui va à l’encontre de tout l’intérêt d’un bac à sable), j’ai choisi une solution pilotée par l’utilisateur et fondée sur le principe du moindre privilège :

1. Si OmniDB tente de se connecter à une base de données et échoue faute de l’autorisation de lire `.pgpass`, l’interface affiche un message d’erreur clair.
2. Ce message comprend un bouton pour accorder l’accès.
3. Un clic ouvre une boîte de dialogue système (`NSOpenPanel`) dans laquelle l’utilisateur choisit manuellement le fichier `.pgpass` (ou confirme l’accès à celui-ci).
4. macOS remet à l’application ce qu’on appelle un Security Scoped Bookmark — une exception qui donne à l’application un accès permanent et légitime à ce seul fichier précis.

L’utilisateur sait ce qu’il expose et pourquoi, tandis que le reste du disque et tous les autres fichiers restent protégés hermétiquement.

## 4. Le bac à sable de macOS du point de vue de l’UX et du développeur : une excellente idée, une logique étrange

Ce qui est formidable avec le bac à sable de macOS, c’est qu’il peut faire partie de n’importe quelle application, quelle que soit la façon dont elle est arrivée sur la machine — depuis l’App Store, depuis GitHub ou sous forme de paquet `.dmg` téléchargé sur le site du développeur. En travaillant avec lui, quelques incohérences m’ont toutefois frappé :

### 4.1 On n’apprend l’existence du bac à sable que lorsqu’il est peut-être déjà trop tard

En tant qu’utilisateur soucieux de sécurité, avant de lancer une application inconnue, je voudrais savoir si elle s’exécutera dans un bac à sable isolé ou si elle aura un accès complet à mon système.

Où s’attendrait-on à trouver cette information ? Logiquement, dans la fenêtre d’informations du fichier (Cmd + I dans le Finder). Sauf qu’il n’y est question du bac à sable nulle part. L’interface graphique de macOS n’offre qu’un seul endroit pour le savoir — le Moniteur d’activité, où il faut activer la colonne Sandbox et regarder un processus déjà en cours d’exécution. Ce qui est absurde : quand on le voit dans le Moniteur d’activité, l’application dangereuse tourne déjà et a peut-être déjà fait des dégâts.

La seule façon de vérifier à l’avance est la ligne de commande :

```bash
codesign -d --entitlements - /Applications/OmniDB.app
```

Dans la sortie, on cherche `com.apple.security.app-sandbox`. Cela fonctionne, mais un utilisateur ordinaire — précisément la personne que le bac à sable est censé protéger — n’ouvrira pas le Terminal.

### 4.2 Apple devrait se montrer plus indulgent envers les applications en bac à sable

Apple bloque aujourd’hui très agressivement l’exécution d’applications de sources inconnues (Gatekeeper, nécessité d’un compte développeur payant, notarisation). Mais si un développeur décide volontairement d’enfermer son application dans un bac à sable strict et de se lier lui-même les mains, le système devrait être plus indulgent quand cette application est téléchargée depuis un endroit inconnu. Si une application exécutée en isolation n’a accès ni aux fichiers ni au système, le risque pour l’utilisateur chute considérablement.

### 4.3 Des obstacles absurdes avec la signature ad hoc

Si un développeur signe l’application seulement en local/ad hoc (`codesign -s -`), macOS ne lui permet pas de définir certains droits (entitlements) du bac à sable. Le développeur est obligé de créer son propre certificat auto-signé rien que pour pouvoir tester localement le bac à sable avec ses entitlements. En pratique, cela n’ajoute aucune sécurité réelle — c’est simplement une étape bureaucratique absurde pendant le développement.

## 5. Comment transposer le même concept sous Linux et Windows ?

Pour l’instant, ce système de permissions à la demande fonctionne entièrement sous macOS. Mais OmniDB est un outil multiplateforme, je cherche donc maintenant comment transposer exactement le même concept (bouton dans l’application → boîte de dialogue système → exception accordée) aux autres systèmes.

- **Linux (Flatpak et XDG Portals) :** pour Linux, je prévois d’utiliser Flatpak. Pour communiquer avec le système en dehors du bac à sable, il utilise ce qu’on appelle les XDG Desktop Portals. Sur le plan architectural, les portails fonctionnent très comme sous macOS — quand une application demande un fichier via un portail, la boîte de dialogue est affichée par le système lui-même, pas par l’application. Une fois que l’utilisateur choisit `.pgpass` dans la boîte de dialogue, le portail donne à l’application l’autorisation de lire ce fichier précis.
- **Windows (MSIX et AppContainer) :** sous Windows, l’objectif est un empaquetage en MSIX, où l’application s’exécute dans un AppContainer. C’est ici qu’intervient l’interface système `FileOpenPicker`. Si l’utilisateur choisit un fichier via cette boîte de dialogue native de Windows, l’AppContainer accorde à l’application un jeton d’accès à ce fichier.

Le principe reste donc identique sur toutes les plateformes : par défaut, l’application ne voit rien, mais d’un seul clic dans une boîte de dialogue d’erreur, l’utilisateur peut exposer en toute sécurité exactement le seul fichier dont elle a besoin.

## 6. Un panorama des options de bac à sable : à quoi cela ressemble-t-il, en général, selon les systèmes d’exploitation ?

Au-delà de ce que je prévois d’utiliser pour OmniDB, chaque plateforme offre toute une gamme d’autres approches. Elles se répartissent entre solutions système (natives) et outils ou conteneurs tiers.

### 6.1 macOS

- **Solution native :** Apple App Sandbox (via les entitlements, intégré directement au système).
- **Alternatives :** exécution dans Docker ou dans une machine virtuelle légère (par exemple via Virtualization.framework, UTM, Parallels).

### 6.2 Linux

- **Solutions natives/d’empaquetage :**
  - **Flatpak :** utilise `bubblewrap` sous le capot (espaces de noms, seccomp). La référence pour les applications graphiques isolées.
  - **Snap :** la solution de Canonical, fondée sur des profils AppArmor.
- **Alternatives pour les paquets classiques (DEB, RPM, AppImage) :**
  - **Firejail :** un excellent outil qui permet à l’utilisateur d’envelopper lui-même n’importe quelle application existante et de l’empêcher de lire, par exemple, `~/.ssh` ou `~/.pgpass`.
  - **systemd/cgroups/bubblewrap :** des scripts maison pour isoler des processus au niveau du système.
  - **Docker/Podman :** excellents pour les outils en ligne de commande et les serveurs, mais avec les applications graphiques, ils se heurtent à l’épineuse question du passage des sockets X11/Wayland.

### 6.3 Windows

- **Solution native :**
  - **MSIX (AppContainer) :** le conteneur isolé officiel de Microsoft, avec un registre et un système de fichiers virtuels.
- **Alternatives :**
  - **Sandboxie-Plus :** un outil open source populaire. Il permet d’exécuter n’importe quel `.exe` classique dans un bac à sable isolé, sans modifier l’application.
  - **Windows Sandbox :** un environnement virtuel rapide et jetable, construit sur Hyper-V. Pratique pour tester un fichier suspect venant d’Internet (tout est effacé à la fermeture).

## 7. Pourquoi la solution système native est-elle toujours le meilleur choix ?

Même si Linux et Windows proposent divers outils tiers (Firejail, Sandboxie) ou conteneurs (Docker), un développeur d’application de bureau a toujours intérêt à choisir la solution système native (App Sandbox, Flatpak, MSIX).

Les raisons sont simples :

1. **Confort de l’utilisateur (UX) :** un bac à sable natif peut afficher à l’utilisateur une boîte de dialogue système au moment où l’application a besoin d’un fichier. L’utilisateur ne remarque même pas que l’application s’exécute en isolation.
2. **Performances :** l’isolation native utilise directement le noyau du système d’exploitation (espaces de noms, AppArmor, AppContainer). Il n’y a pas de lourde couche de virtualisation en dessous.
3. **Pérennité :** on s’appuie sur un standard maintenu par l’éditeur du système (Apple, Microsoft, la communauté Flatpak), et non sur des outils tiers qui peuvent casser à la prochaine mise à jour du système.

## 8. Conclusion : la sécurité doit avoir du sens pour les utilisateurs comme pour les développeurs

Le cas d’OmniDB et de `.pgpass` montre deux choses :

1. **La sécurité à la demande fonctionne :** refuser à une application l’accès automatique à des fichiers de mots de passe sensibles et exiger à la place une action explicite de l’utilisateur dans l’interface est la bonne voie pour protéger la vie privée.
2. **Les systèmes ont des lacunes dans l’UX du bac à sable :** il est dommage que macOS ne dise pas clairement à l’utilisateur (dans `Cmd+I`, par exemple) qu’il lance une application en isolation sûre, et qu’il mette des obstacles absurdes sur le chemin des développeurs, comme la nécessité de certificats auto-signés rien que pour des tests locaux.

Un bac à sable ne devrait pas être une « boîte noire » pour les utilisateurs et un « mal nécessaire » pour les développeurs, mais un standard transparent qui profite aux deux parties.

---

*Vous êtes confronté à un problème de bac à sable semblable dans votre propre application ? Écrivez-moi pour me dire comment vous l’avez résolu.*
