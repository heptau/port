---
title: "Une facture à laquelle on ne peut plus se fier : comment signer et vérifier un ISDOC directement dans le navigateur"
description: "L’IA peut désormais falsifier de façon convaincante presque n’importe quoi en quelques secondes, factures comprises. La signature électronique ISDOC est une réponse qui existe depuis des années. L’histoire de la naissance du lecteur et du signataire ISDOC isdoc.80.cz."
locale: "fr"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "facturation électronique", "signature électronique", "XMLDSig", "PWA", "IA", "open source"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Il y a encore quelques années, quand une facture arrivait au format PDF, elle était très probablement authentique. On pouvait en falsifier une, bien sûr, mais cela demandait du temps, un certain savoir-faire et, surtout, un motif. Aujourd’hui, on peut envoyer la facture d’origine à un outil d’IA, taper « change le numéro de compte et le montant », et quelques secondes plus tard, on a un document qui a exactement le même aspect : même police, même logo, même alignement. Personne ne peut le voir à l’œil nu, ni le comptable, ni la banque, ni vous.

Et il n’y a pas que les factures. Aujourd’hui, on ne peut vraiment se fier à rien de ce qui arrive sous forme d’image : photo, scan, capture d’écran ou PDF. Une voix peut être clonée à partir de quelques secondes d’enregistrement, et même un appel vidéo n’est pas tout à fait sûr. Pour les factures, c’est particulièrement vilain, car il y a de l’argent derrière. L’arnaque où quelqu’un glisse un numéro de compte bancaire modifié à la place de celui d’un fournisseur existait bien avant l’IA. Elle est désormais bon marché, rapide et parfaitement convaincante.

La bonne nouvelle, c’est qu’il existe une réponse, et que nous l’avons en République tchèque depuis longtemps. Elle est simplement peu utilisée.

## Électroniser partout où c’est possible

Je suis un grand partisan de la numérisation. Partout où le papier, la ressaisie et la « vérification manuelle » peuvent être remplacés par des données lisibles par machine, je suis pour. Et la facturation était l’un des domaines que j’attendais le plus. Une facture est pour l’essentiel un enregistrement structuré : fournisseur, client, lignes, taux de TVA, montants, mode de paiement. L’envoyer sous forme d’image, que quelqu’un (ou un moteur de reconnaissance de caractères) ressaisit ensuite dans le système comptable, est un manège absurde. Des erreurs s’introduisent à chaque ressaisie.

Alors, quand la norme **ISDOC** est apparue, j’ai été ravi. ISDOC est la norme tchèque de facturation électronique : pour l’essentiel, un fichier XML qui contient toutes les données de la facture sous forme lisible par machine. Elle a été créée sous l’égide de l’[ICT Union (ICT Unie)](https://ictu.cz) (anciennement SPIS) et est maintenue depuis 2021 par le ministère de l’Intérieur. Elle repose sur des schémas XML, ce qui permet de vérifier automatiquement si un document est bien formé. Il existe aussi une variante **ISDOCX**, une archive qui regroupe un PDF ou d’autres pièces jointes avec la facture.

## Comment j’ai rencontré ISDOC chez UOL

Quand ISDOC est sorti, je travaillais chez [UOL](https://www.uol.cz), qui était (et reste) le plus grand cabinet comptable de République tchèque. Je l’ai donc implémenté tout de suite. Il ne s’agissait pas seulement de permettre aux factures d’exporter de l’ISDOC. Cela comprenait aussi l’**échange automatique de factures entre les clients d’UOL** : quand un client émettait une facture à destination d’un autre, le document était transféré automatiquement entre eux et personne n’avait à rien ressaisir. Et UOL elle-même utilisait ISDOC pour facturer ses propres clients, comme quelques autres fournisseurs.

C’était l’une de ces choses qui sont amusantes à programmer : la norme est claire, le résultat est visible immédiatement, et cela épargne vraiment du travail à tout le monde.

## Le lecteur qui n’a jamais été construit

Même à l’époque, pourtant, il manquait une chose : un vrai **lecteur de fichiers ISDOC**. Il en existait quelques-uns, mais pratiquement uniquement pour Windows. Je travaillais sous macOS, et dans l’entreprise, nous utilisions Linux. Quelqu’un qui recevait un ISDOC par e-mail avait deux options : l’ouvrir comme du XML (ce qui est inutile) ou avoir un logiciel de comptabilité sous la main.

J’ai commencé quelque chose à l’époque, mais je ne l’ai jamais terminé. Comme d’habitude, il y avait toujours quelque chose de plus important. L’idée est restée dans ma tête, cependant.

## Et maintenant, enfin terminé

Aujourd’hui, j’ai des assistants IA capables qui transforment « j’aimerais faire ça un jour » en « c’est fait en quelques jours ». Je suis donc revenu au lecteur et l’ai poussé plus loin que ce que j’avais prévu au départ. Le résultat se trouve sur **[isdoc.80.cz](https://isdoc.80.cz)**.

C’est une **PWA**. On peut l’utiliser directement sur le web, ou l’installer sur son ordinateur via le navigateur, et elle fonctionne alors aussi hors ligne. Les fichiers ne sont jamais envoyés nulle part ; tout se passe sur votre appareil.

![Le lecteur ISDOC sur isdoc.80.cz : avis verts pour un document valide et une signature valide, options d’affichage de la facture et de paiement par QR, et aperçu de la facture](/images/2026-12-01_isdoc-viewer.webp)

Actuellement, elle sait :

- **ouvrir et afficher** les fichiers `.isdoc` et `.isdocx` (les pièces jointes peuvent être téléchargées depuis l’archive), sur n’importe quel système : Windows, macOS et Linux
- **valider le document**, c’est-à-dire vérifier qu’il est conforme aux schémas XSD officiels d’ISDOC. L’application affiche la version du document et une liste d’erreurs avec les numéros de ligne
- **vérifier la signature électronique** d’un document : si la signature correspond au contenu, et lister les détails du certificat avec lequel le document a été signé, y compris son empreinte ; on peut enregistrer un certificat précis comme de confiance
- **afficher un code QR de paiement**, aussi bien le QR de paiement tchèque que le QR SEPA pour les euros
- **signer une facture** (j’y reviens dans un instant)

Elle existe en huit langues, avec un mode sombre et quelques options pour l’aspect de la facture. Mais les deux fonctions principales tournent autour de la signature.

## Ce que montre la vérification de la signature, et ce qu’elle ne montre pas

La signature électronique ISDOC est une signature XML (XMLDSig). Elle est jointe directement au fichier et contient deux éléments essentiels : une somme de contrôle du contenu et une signature de cette somme de contrôle réalisée avec la clé privée du signataire. Si quelqu’un modifie ne serait-ce qu’un seul caractère après la signature, par exemple le numéro de compte, **la signature ne correspond plus**.

L’application le vérifie et indique qui a signé le document, qui a émis le certificat, combien de temps il est valide et quand la signature a eu lieu. Sur le site, vous trouverez des fichiers d’exemple, dont une **facture modifiée après signature**, qui montre à quoi ressemble la vérification quand quelqu’un tente de falsifier une facture.

Maintenant, en toute équité, voici ce que l’application **ne peut pas** faire : vérifier la **fiabilité du certificat**, c’est-à-dire qu’il a été émis par une autorité de certification reconnue et n’a pas été révoqué. Cela dépasse malheureusement ce que peut faire une application web dans un navigateur. L’application vous dit donc « le contenu correspond à la signature et c’est ce certificat qui l’a signé », mais c’est à vous (ou à un outil capable de le faire) de décider si vous faites confiance à ce certificat. Je préfère le dire clairement plutôt que de promettre « vérifié » là où ce ne serait pas vrai.

### Votre propre liste de certificats de confiance

En pratique, pourtant, la confiance ressemble souvent à autre chose qu’« une chaîne jusqu’à une autorité racine ». Vous connaissez votre fournisseur. Vous savez qu’il vous envoie toujours des factures signées avec le même certificat, et vous pouvez le confirmer une fois, par téléphone ou en personne.

C’est pourquoi j’ai ajouté la possibilité d’**enregistrer un certificat précis comme de confiance**. Dans les détails de la signature, il y a un bouton *Faire confiance à ce certificat*. Une fois que vous l’avez utilisé, le document suivant signé avec le même certificat est affiché d’emblée comme valide et de confiance, sans autre décision à prendre.

Un détail important : un certificat est identifié par son **empreinte (SHA-256)**, pas par son nom. Un attaquant peut facilement fabriquer un certificat portant le même nom que votre fournisseur, mais pas un certificat ayant la même empreinte. C’est pourquoi l’application affiche l’empreinte juste à côté de la signature, et vous retrouverez la même valeur dans la boîte de dialogue de signature, afin de pouvoir la comparer avec celle de votre fournisseur.

Mais c’est **votre liste personnelle, pas une vérification auprès d’une autorité de certification**. Elle n’est stockée que dans ce navigateur et n’est synchronisée nulle part. Elle évalue « c’est le certificat auquel j’ai décidé de faire confiance », pas « ce certificat est légalement reconnu et non révoqué ». Ni plus, ni moins.

Quand vous imprimez une facture signée, l’application peut ajouter une mention de signature à l’impression : qui a signé, quand, l’empreinte du certificat et l’empreinte SHA-256 du fichier. Une copie papier peut ainsi toujours être rapprochée de l’original électronique.

## Signer : quand votre logiciel de comptabilité ne le peut pas

La deuxième chose que fait le site et qui peut s’avérer utile, c’est la **signature** d’un fichier ISDOC terminé. Le bouton *Signer* se trouve à côté du bouton Imprimer.

Pourquoi voudrait-on cela ? Deux cas typiques :

- Vous utilisez une **comptabilité dans le cloud** et n’osez pas lui confier votre signature électronique. C’est d’ailleurs une prudence sensée : la clé privée est votre signature et il n’y a aucune raison de la stocker ailleurs.
- Votre logiciel de comptabilité **ne sait pas du tout signer l’ISDOC**. Il génère la facture mais n’ajoute pas de signature.

Dans les deux cas, vous téléchargez l’ISDOC terminé, vous le signez ici et vous l’envoyez à votre client. La clé reste chez vous : l’application la stocke dans le navigateur sous forme de clé non exportable et ne l’envoie nulle part. Une remarque pratique : le certificat est ajouté à partir de fichiers PEM (le certificat et une clé privée non chiffrée) ; pour cet usage, utilisez donc un **certificat distinct, dédié à la facturation**, plutôt que celui, personnel, que vous utilisez aussi pour d’autres choses.

La signature est ajoutée au fichier sous forme d’un XMLDSig standard, de sorte que d’autres outils peuvent aussi la vérifier. L’application ne signera pas une seconde fois un document déjà signé, car une seconde signature invaliderait la première.

## Pourquoi cela a du sens maintenant

Une signature ne dit rien sur le caractère **véridique** d’une facture. On peut signer n’importe quoi. Mais elle dit deux choses qui comptent : que personne n’a **modifié le contenu après la signature**, et qu’elle a été signée par le **détenteur d’une clé précise**. Exactement ce que l’IA peut falsifier dans une image ou un PDF, elle ne peut pas le falsifier dans un XML signé, car elle n’a pas la clé.

À une époque où l’IA peut transformer de façon convaincante n’importe quoi en n’importe quoi d’autre en un instant, une facture signée électroniquement est un très bon choix. Ce n’est pas une technologie nouvelle. C’est une technologie qui existe depuis des années, et combinée à ISDOC, on peut l’utiliser dès aujourd’hui, gratuitement et sans programme particulier.

Une signature a une faiblesse qu’il est bon de connaître : elle ne protège que la personne qui la **vérifie réellement**. Une facture signée dont personne ne vérifie la signature est inutile. Et une facture non signée ne se distingue en rien d’une falsification. Tant que votre logiciel de comptabilité ne vérifie pas lui-même les signatures, la bonne vieille règle s’applique donc : **si un fournisseur vous dit par e-mail que son numéro de compte a changé, vérifiez-le par un autre canal avant de payer**, par exemple en appelant vous-même le fournisseur à un numéro que vous connaissez déjà. L’essentiel est que ce soit vous qui preniez l’initiative de l’appel, et non la personne qui vous a écrit. La signature rend toutefois cette vérification moins coûteuse et plus simple : au lieu de « ça a l’air bon », vous obtenez une réponse sans ambiguïté sur la concordance du document.

## Essayez

Si vous travaillez avec des fichiers ISDOC, jetez un œil à **[isdoc.80.cz](https://isdoc.80.cz)**. Vous y trouverez des exemples de factures (signées, non signées et modifiées après signature), de sorte que vous pouvez tout essayer sans rien envoyer. Le code source est sur [GitHub](https://github.com/heptau/isdoc) sous licence MIT ; les idées, les rapports de bogues et les modèles de factures supplémentaires sont donc les bienvenus.

Et si vous n’utilisez pas ISDOC, il est peut-être temps de réfléchir à la possibilité de retirer « un PDF comme preuve » de votre facturation.
