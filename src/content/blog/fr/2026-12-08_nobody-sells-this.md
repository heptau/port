---
title: "Je paierais pour ça. Personne ne le vend."
description: "Je voulais une application simple pour ma balance connectée et j’aurais volontiers payé pour en avoir une. Il n’en existe aucune, alors j’ai écrit Zygos."
locale: "fr"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "vie privée", "ia", "open source"]
image: "/images/2026-12-08_zygos-overview-en.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

J’ai une balance connectée, une famille, et l’envie de ne faire qu’une seule chose : monter sur la balance et voir un chiffre. Le reste, j’aimerais le laisser à un programme. Je paierais même volontiers pour cela, une fois. Mais personne ne vend un tel programme.

## Ce que proposait le fabricant

J’avais déjà la balance, j’ai donc commencé par l’application officielle du fabricant. Elle gère plusieurs utilisateurs, je lui accorde cela. Le reste est pire.

L’inscription est formellement facultative, mais elle se fait d’elle-même en arrière-plan. Me voilà donc inscrit quelque part sans avoir rien cliqué. Mes mesures sont stockées dans un cloud que je n’ai pas choisi, et ce sont des données de santé de toute la famille, enfants compris. Ensuite, il y a la publicité : au démarrage, à l’export, et probablement à d’autres endroits que je n’ai pas croisés.

Ce qui a le plus retenu mon attention, c’est pourtant autre chose. L’application affiche vingt valeurs différentes. Cela a l’air magnifique, jusqu’à ce qu’on comprenne d’où elles viennent. La balance mesure un seul nombre. La taille dans le profil est périmée. Tout le reste est une estimation construite sur ces deux entrées. Vingt chiffres qui ressemblent à des mesures, alors qu’il s’agit en réalité d’une valeur et d’une valeur périmée. Pour un adulte, c’est simplement trompeur. Pour un enfant qui grandit chaque mois, c’est tout simplement faux.

## Ce que j’ai trouvé ailleurs

J’ai cherché des alternatives. En dehors de l’application officielle, j’en ai trouvé exactement une : une application Android sous licence GPL. Je suis sous iOS.

La GPL me permettrait de la modifier. Mais la porter sous iOS, ou la transformer en application de bureau, demanderait plus de travail que d’en écrire une moi-même à partir de zéro. C’est un moment étrange : du code libre existe, et pourtant il est plus rapide de repartir de zéro.

## Ce que je n’arrive pas à comprendre

Je comprendrais si les balances connectées ne se vendaient pas. Mais elles se vendent. Je n’ai pas trouvé de chiffres précis, et il n’existe nulle part, gratuitement, de chiffre fiable sur le nombre d’unités vendues. Pourtant, ouvrez n’importe quelle boutique en ligne tchèque et vous trouverez des dizaines de modèles à partir de quelques centaines de couronnes, et en Bluetooth, ils diffusent tous essentiellement la même chose que Zygos lit. Le matériel est donc au point, l’offre est large, et personne ne fait un logiciel correct et abouti.

Une explication possible : le fabricant de balances vend des balances. L’application est un poste de coût, et un cloud avec de la publicité est un moyen de la financer au moins en partie. Personne n’a intérêt à faire un programme sans compte, sans cloud et sans publicité, et à le vendre à prix unique. Ce marché est trop petit pour une entreprise et trop laborieux pour un particulier.

## Alors je l’ai écrit

Zygos est un moniteur local de balance connectée pour tout le foyer. Il écoute les diffusions Bluetooth de la balance et stocke les mesures dans une base SQLite sur mon propre disque. Pas de compte, pas de cloud, pas de télémétrie.

J’ai finalement opté pour une application de bureau avec une interface web. La raison est simple : à terme, je veux que Zygos tourne en permanence sur un serveur, pour qu’il n’y ait rien à lancer avant de se peser, et pour que chacun dans le foyer puisse consulter les synthèses depuis son propre téléphone ou ordinateur. Le serveur web est déjà dans l’application et fonctionne, mais il est désactivé par défaut et tout n’est accessible que depuis cet unique ordinateur. Quand je l’active, je choisis le port et les adresses autorisées à se connecter, et les navigateurs sont en lecture seule par défaut.

![Vue d’ensemble d’une personne dans Zygos : dernière mesure, poids, IMC et un graphique avec la plage typique pour l’âge donné (exemple avec des données fictives)](/images/2026-12-08_zygos-overview-en.webp)

L’image montre des données d’exemple fictives, pas mes mesures.

Les fonctionnalités sont nées des griefs de l’introduction. La décision la plus importante est de ne mettre dans la base que les mesures brutes. Tout le reste, c’est-à-dire l’IMC, la composition corporelle, le métabolisme de base et le poids idéal, est calculé à l’exécution. Ainsi, quand quelqu’un trouve une meilleure formule, c’est tout l’historique qui s’améliore, pas seulement les futures pesées. La taille est traitée de la même façon : Zygos ne la conserve pas comme un nombre unique dans un profil, mais comme une série temporelle avec une estimation fondée sur les courbes de croissance de l’OMS. Pour les enfants, il n’affiche donc pas la plage d’IMC de l’adulte, qui ne signifie rien pour un enfant, mais un percentile selon l’âge et le sexe, et le graphique montre comment le poids et la taille évoluent par rapport à la plage habituelle.

Un foyer avec une seule balance, c’est plusieurs personnes qui montent dessus. Zygos reconnaît une personne grâce à son historique de poids. Quand il n’est pas sûr, il n’attribue pas la mesure à l’aveugle, mais la laisse dans une file de mesures non attribuées, et je l’attribue d’un clic, les attributions pouvant être corrigées à tout moment. Les balances elles-mêmes sont traitées de façon similaire. Chacune a son propre étalonnage (décalage et échelle), qui peut aussi être réglé à partir d’un poids connu, et une nouvelle balance attend d’être approuvée avant que ses mesures ne commencent à compter.

Pour que les données ne restent pas enfermées, Zygos peut importer du JSON et du CSV ainsi que l’historique de l’application d’origine, accepter la saisie manuelle de mesures et exporter en Markdown pour chaque personne séparément. Il dispose aussi d’un serveur MCP, car la question « comment mon poids a-t-il évolué ces six derniers mois ? » peut être posée à un agent IA, sans avoir à lire des graphiques. Et pour que d’autres puissent aussi utiliser l’application, elle est traduite en neuf langues et propose des thèmes clair et sombre.

Le développement s’est révélé étonnamment fluide. Tout s’est déroulé comme sur des roulettes, sans aucun retard. J’y ai passé deux jours, et seulement le soir. Le plus long a été de découvrir que ma balance ne mesure aucune impédance. Je l’ai d’abord déduit de ce que la balance diffuse, puis vérifié avec des calculs à partir des valeurs que l’application officielle affichait. Et c’est une découverte qui rejoint l’introduction : l’application affiche des valeurs de composition corporelle pour une balance qui ne mesure rien de tel.

Dans l’ensemble, cela montre que quelque chose est en train de changer. Il y a quelques années, écrire le même programme m’aurait pris des mois, et j’aurais probablement renoncé. Avec l’IA, c’est devenu un projet de quelques jours, littéralement. Il existe des milliers de besoins aussi étroits pour lesquels un produit n’est pas rentable. Ce qui est nouveau, c’est seulement le prix auquel une personne peut les résoudre seule.

Si quelqu’un me l’avait proposé il y a une semaine à un prix unique raisonnable, je l’aurais acheté sans hésiter et je me serais épargné le travail avec l’IA. J’aurais volontiers payé davantage que ce que m’ont coûté en jetons la construction de Zygos.

## Ce qui fonctionne et ce que j’espère seulement voir fonctionner

Honnêtement : jusqu’ici, seul le poids sur les balances OKOK/Chipsea est vérifié. Ma balance ne mesure pas l’impédance corporelle, je ne vois donc sur elle aucune valeur de composition corporelle issue d’une vraie mesure.

Mais Zygos est prêt pour de telles balances. Si une balance envoie l’impédance en plus du poids, le programme en dérive d’autres valeurs, par exemple la masse grasse ou le métabolisme de base. Comme pour tout le reste, seule la valeur brute est stockée dans la base et les chiffres dérivés sont calculés à l’exécution. Et comme l’impédance est une entrée d’une estimation, pas une mesure de la graisse, Zygos ne la présentera pas comme plus que ce qu’elle est.

La prise en charge de balances d’autres fabricants, comme Xiaomi, Renpho ou Beurer, est préparée de façon similaire. Je l’ai écrite à partir de descriptions publiques des protocoles et vérifiée uniquement avec des captures de communication enregistrées par quelqu’un d’autre et avec des échanges simulés. Si cela fonctionne sur un appareil réel, je ne le sais pas. Zygos n’est pas un produit commercial, je ne peux donc pas me permettre d’acheter diverses balances juste pour les essayer. L’application fonctionne sous macOS. Des versions pour Windows et Linux existent, mais elles sont fraîchement construites et non testées.

Si vous voulez que votre balance fonctionne dans Zygos (le fabricant est lui aussi le bienvenu), j’ajouterai volontiers la prise en charge et la corrigerai. Mais cela ne marchera pas sans une certaine coopération. Il suffit de me prêter une balance, ou de lancer une capture de communication et de m’envoyer le journal avec ce que l’écran affichait. La procédure se trouve dans le README sur GitHub.

Zygos est gratuit, sous licence MIT, sur [zygos.80.cz](https://zygos.80.cz/en/).
