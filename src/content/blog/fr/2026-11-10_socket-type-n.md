---
title: "L’Europe a unifié la tension, mais pas les prises. On pourrait y remédier sans que personne n’ait à en remplacer une seule"
description: "Le type N (IEC 60906-1) est plus sûr, plus petit et normalisé au niveau international. L’Europe n’a pas besoin de l’imposer. Il suffirait de l’autoriser et de laisser le marché converger progressivement de lui-même."
locale: "fr"
categories: ["Standards & Society"]
date: 2026-11-10
tags: ["prises", "type N", "IEC 60906-1", "230 V", "UE", "sécurité", "normalisation", "marché unique"]
draft: false
translation_id: "2026-11-10_1"
---

Depuis le tournant du millénaire, la tension au mur est la même dans toute l’Europe : 230 V, 50 Hz. Pourtant, dès qu’on franchit une frontière, il faut souvent un adaptateur. L’Union sait unifier les chargeurs de téléphones mobiles, mais les prises dans lesquelles ces chargeurs se branchent sont restées telles que chaque pays les a inventées de son côté il y a cent ans.

![Aperçu des prises et des fiches utilisées en Europe et dans le monde, broches à la même échelle ; types par ordre alphabétique, avec les codes des pays](/images/2026-11-10_socket-overview.svg)

J’ai essayé de comprendre pourquoi, et j’ai trouvé deux choses. D’abord, il existe une norme internationale conçue précisément comme prise commune pour les régions en 230 V. Ensuite, l’Europe a envisagé sérieusement à plusieurs reprises d’unifier les prises, et chaque fois, tout a échoué sur un seul point : **le coût d’un remplacement forcé**. Aujourd’hui, je pense qu’il existe une voie qui ne demande aucun remplacement.

## La prise qui devait être commune

La norme **IEC 60906-1** (première édition en 1986, version actuelle de 2009) décrit une prise de courant et une fiche tripolaires de 16 A / 250 V, connues sous le nom de **type N**. Ses caractéristiques sont claires : la fiche ne peut pas être insérée à l’envers, donc la polarité est imposée par la forme ; la prise est équipée d’obturateurs sur les alvéoles sous tension ; les broches de phase et de neutre sont isolées à la base ; la broche de terre établit le contact en premier. Les broches ont un diamètre de 4,5 mm, un entraxe de 19 mm, et la broche de terre est décalée de 3 mm.

C’est aussi une petite prise. Une fiche de type N occupe environ 4,6 cm², contre environ 10 cm² pour le Schuko. On dit que deux prises N tiennent dans la place d’une seule prise Schuko ou britannique BS 1363.

Le plus simple est de le voir sur la face de la fiche : l’Europlug, le type N, sa variante brésilienne et le type suisse J ont pratiquement le même hexagone aplati, large d’environ 35 mm, et ne diffèrent que par la hauteur (de 13,7 à 20 mm).

![Faces des fiches Europlug, type N, variante brésilienne et type suisse J à la même échelle : le même hexagone aplati, qui ne diffère que par la hauteur](/images/2026-11-10_socket-shapes.svg)

Le type N ressemble beaucoup au type suisse J, utilisé en Suisse depuis les années 1950. La différence tient aux détails : le J a des broches de Ø 4,0 mm, la terre décalée de 5 mm et la polarité inverse. Ce n’est pas un hasard : le type N est né comme un perfectionnement de la même idée.

![Type N (broches pleines) et type suisse J (en rouge, en pointillés) superposés : le même entraxe de 19 mm, un diamètre de broche et un décalage de la terre différents](/images/2026-11-10_socket-n-vs-j.svg)

La rétrocompatibilité compte aussi. D’après les sources disponibles, l’**Europlug** à deux broches (Ø 4,0 mm, entraxe de 19 mm) s’insère dans une prise N : en Afrique du Sud, où le type N est bien implanté, on rapporte que la prise locale accepte l’Europlug et que c’est même explicitement voulu (norme SANS 164-5 pour l’Europlug et SANS 164-2 pour la prise). L’entraxe de 19 mm est le même que dans la plupart des prises européennes. Je n’ai pas réussi à savoir exactement pourquoi les auteurs de la norme l’ont conçue ainsi ; mais c’est précisément la propriété qui faciliterait une transition en Europe, car les chargeurs, les routeurs et de nombreux autres appareils iraient tels quels dans la nouvelle prise.

Et encore un détail, pour lequel je n’ai trouvé aucune réponse définitive dans les sources disponibles : **où placer la broche de terre de la prise, en haut ou en bas.** Une des informations disponibles dit seulement qu’avec le contact de terre en haut, la phase est à droite et le neutre à gauche, ce qui laisserait penser que l’orientation de montage elle-même n’est pas prescrite, seulement la polarité par rapport à la terre. Je ne sais pas si la norme la précise. Du point de vue de la sécurité, je préférerais **la terre en bas** : quand un câble un peu lourd arrache la fiche de la prise, elle pivote autour de son bord inférieur et ce sont les contacts du haut qui se déconnectent en premier. La terre resterait donc connectée le plus longtemps. C’est mon jugement technique, pas un fait vérifié, et comme le décalage de la broche de terre n’est que de 3 mm dans le type N, la différence sera probablement faible. Plus importantes sont la longueur des broches, la pression de contact, les broches isolées et les obturateurs.

## Ce qui se passe aujourd’hui avec la polarité

Avec les prises européennes les plus répandues, une fiche CEE 7/7 peut être insérée de deux façons dans une prise Schuko. La phase et le neutre peuvent donc être connectés à l’envers. Un appareil muni d’un interrupteur unipolaire peut alors rester sous tension après avoir été éteint. Les habitudes d’installation diffèrent aussi : en Tchéquie, la phase est câblée à gauche avec la broche de terre en haut, alors qu’en France, selon plusieurs sources, c’est la pratique de la phase à droite qui s’est imposée. Aucune de ces conventions ne peut être garantie au niveau de l’appareil.

Je ne veux pas exagérer. En 2017, la plateforme REFIT de la Commission européenne a conclu que tous les systèmes utilisés peuvent être considérés comme sûrs. Mais « ne présente pas de risque dans des conditions normales » n’est pas la même chose que « est conçu de manière à ce que le risque ne puisse pas apparaître ». Le type N relève de la seconde catégorie.

## Et en Tchéquie ?

Ici, le type N ne passerait pas dans une installation électrique domestique. Selon la norme ČSN 33 2130 (installations électriques intérieures ; ČSN désigne les normes nationales tchèques), les prises jusqu’à 16 A doivent être conformes aux normes nationales applicables, ce qui signifie en pratique la ČSN 35 4516, et doivent avoir un contact de protection relié au conducteur de protection. Le type N ne fait pas partie des normes nationales, et un technicien de contrôle vérifiant la conformité d’une installation à la ČSN ne l’approuverait donc très probablement pas. La même règle fait qu’on ne peut même pas installer ici une prise destinée uniquement aux fiches bipolaires, alors que dans un foyer, la plupart des appareils (chargeurs, lampes, routeur) se branchent justement ainsi. Chaque prise occupe donc de la place pour une broche souvent inutilisée.

Par souci d’exhaustivité : la ČSN 33 2130 en est à sa quatrième édition depuis le 1er janvier 2025, c’est donc à elle qu’il faut se référer pour le libellé exact ; ce que j’indique ici repose sur l’édition précédente et sur le fait que la ČSN 35 4516 définit la prise tchèque. Les normes tchèques ne sont en outre pas contraignantes en général : selon la jurisprudence, elles ne le deviennent que lorsqu’un texte réglementaire y renvoie, et la ČSN 33 1500 (contrôle) elle-même dit que les exigences de sécurité sont réputées satisfaites si l’équipement est conforme aux normes. Le technicien de contrôle évalue donc la conformité à la ČSN, pas à l’IEC, et une prise conforme à aucune norme tchèque ne passerait apparemment pas le contrôle. Je n’ai toutefois trouvé nulle part qu’un texte réglementaire l’interdise explicitement. Il s’agit donc d’une interprétation, pas d’une citation.

## Pourquoi personne ne les a unifiées

Au milieu des années 1990, une prise européenne commune a été sérieusement discutée au sein du CENELEC. D’après les sources disponibles, les experts se sont mis d’accord sur les paramètres techniques, mais le vote sur la norme s’est soldé par un échec et le CENELEC a déclaré qu’il n’y aurait pas de système européen harmonisé dans un avenir prévisible.

En 2017, la question a été reprise par la plateforme REFIT, qui évalue comment simplifier la réglementation de l’UE. Elle répondait à la contribution d’un citoyen demandant une seule prise pour toute l’UE. Elle a recommandé de **ne pas unifier**, et ses raisons méritent d’être lues. L’option qu’elle a évaluée supposait une **unification imposée par la loi** : remplacer les prises et les fiches des appareils dans toute l’Europe. L’estimation était de **100 milliards d’euros**, **une transition de plus de 75 ans** et environ **700 000 tonnes de déchets électroniques**. À un tel prix, le « non » se comprend.

Mais on peut aussi lire autre chose dans ce document. Seize États membres ont soutenu la recommandation de ne pas unifier par la loi, mais deux États ont suggéré que la Commission étudie une unification au sein des systèmes existants par la normalisation. Un État a suggéré d’examiner s’il fallait faire entrer les prises dans le champ de la directive Basse Tension. Le groupe d’experts LVD AdCo disposait déjà d’une proposition d’unification des systèmes français et allemand. Un autre État a fait remarquer que les produits à plusieurs types de fiches ne circulent pas librement sur le marché unique et que l’unification réduirait l’usage des adaptateurs, qui ne sont qu’une solution provisoire. Personne n’a dit aimer le statu quo ; on a dit que le remplacement coûte trop cher.

## Et si personne n’avait rien à remplacer

C’est précisément ce qui change la donne. Je ne propose pas que l’UE impose le type N et que tout le monde remplace ses prises. Je propose quelque chose de beaucoup plus modeste : que **le type N soit autorisé dans toute l’Union à côté des prises existantes**. Pas d’obligation, pas d’échéance, pas de coûts pour les ménages qui ne veulent pas s’en préoccuper.

La différence avec l’option REFIT est fondamentale :

| | Remplacement forcé (REFIT, option B) | Autorisation du type N |
|---|---|---|
| Ce qui est imposé | remplacement des prises et des fiches | rien |
| Coûts pour les ménages | estimés à 100 Md€ | aucun |
| Transition | plus de 75 ans | selon le marché |
| Déchets électroniques | environ 700 000 tonnes | aucun en plus |

Qu’est-ce que cela apporterait ? Les constructions neuves et les rénovations pourraient passer progressivement à une seule prise plus sûre. Les fabricants pourraient, à terme, se contenter d’une fiche au lieu de plusieurs. Un seul danger à long terme : l’usage parallèle temporaire d’adaptateurs. C’est le prix de toute transition, et l’Afrique du Sud le paie déjà aujourd’hui.

## Des exemples qui montrent que c’est possible

**L’Afrique du Sud** a adopté l’IEC 60906-1 sous la forme de la norme SANS 164-2, que, selon les informations disponibles, le SABS a rendue **obligatoire** pour les nouvelles installations. Une période de transition de 10 à 20 ans est prévue, pendant laquelle la nouvelle fiche peut être branchée sur une ancienne prise au moyen d’un adaptateur. La nouvelle prise accepterait aussi l’Europlug. Rien n’est jeté ; la nouvelle prise apparaît simplement dans les bâtiments neufs.

**Le Brésil** a introduit sa propre norme, proche de l’IEC, NBR 14136 (10 A et 20 A, sans obturateurs), avec une échéance finale au 1er juillet 2011, date à laquelle la vente des anciennes fiches a pris fin. Le Brésil avait auparavant un mélange de fiches différentes et deux tensions. Il a réussi sa transition.

**Le Paraguay** a adopté l’IEC 60906-1 en 2022, pour l’instant sur une base volontaire.

Et en Europe même : **l’USB-C**. Après des années de promesses volontaires des fabricants, la directive (UE) 2022/2380 a imposé un seul chargeur pour les téléphones, les tablettes et d’autres appareils à partir du 28 décembre 2024 et pour les ordinateurs portables à partir du 28 avril 2026. Personne ne doute que cela a aidé les utilisateurs comme les fabricants. Pour les prises, il suffit de moins : ne pas imposer une norme, seulement ne pas l’interdire.

## Ce que l’Europe pourrait faire

Les prises domestiques sont actuellement **exclues** de la directive Basse Tension 2014/35/UE et relèvent des réglementations nationales. C’est pourquoi rien ne bouge au niveau de l’UE : il n’y a aucun instrument pour commencer. Mais des instruments existent. La Commission peut demander au CENELEC une norme qui reconnaîtrait l’IEC 60906-1 comme système admissible. Elle peut examiner s’il faut faire entrer les prises dans le champ de la directive Basse Tension, comme l’a proposé l’un des États membres dans le cadre de REFIT. Et elle peut s’appuyer sur le travail que le groupe LVD AdCo a déjà accompli sur l’unification des systèmes français et allemand.

Nous n’avons pas besoin d’une révolution. Nous avons besoin d’une seule décision : qu’une meilleure norme ne soit pas interdite au seul motif qu’il en existe une ancienne.

## En résumé

| | Aujourd’hui | Après l’autorisation du type N |
|---|---|---|
| Types de prises dans l’UE | plusieurs, incohérents | les mêmes, plus une alternative reconnue |
| Polarité | dépend de l’installation et des habitudes | imposée par la forme |
| Taille | ≈ 10 cm² (Schuko) | ≈ 4,6 cm² |
| Coût pour les ménages | — | aucun |
| Transition | aucune | progressive, selon le marché |

*J’ai travaillé principalement à partir du document de la plateforme REFIT du 21 septembre 2017, du texte de l’IEC 60906-1 et de rapports publics ; là où les sources peuvent être inexactes, je le signale dans le texte. N’hésitez pas à m’écrire pour signaler des erreurs ou des compléments.*
