---
title: "Une IA polie voit moins : la taxe du respect de robots.txt"
description: "Quand j’ai demandé à l’agent derrière Sledovna.cz de respecter robots.txt, j’ai fermé la porte à des sources de qualité. Les sources manipulées sont restées ouvertes. Notes tirées de l’exploitation d’un petit projet citoyen."
locale: "fr"
categories: ["AI", "Software Engineering"]
date: 2026-11-02
tags: ["IA", "robots.txt", "Sledovna", "droit d’auteur", "TDM", "RAG", "désinformation", "données ouvertes"]
draft: false
translation_id: "2026-11-02_1"
---

Quand j’écrivais les règles de l’agent qui commente les projets de loi du Parlement pour [Sledovna.cz](https://sledovna.cz), j’ai ajouté une phrase qui m’a semblé une formalité : *avant de charger une page d’un nouveau domaine, lis son robots.txt.* Quelques jours plus tard, j’ai compris que cette seule phrase avait fondamentalement affecté la qualité de mon propre projet.

Cet article n’est pas un avis juridique, et ce n’est pas non plus une plainte contre les éditeurs. Ce sont des notes tirées de l’exploitation de la chose : que se passe-t-il quand une IA suit fidèlement les règles que les sites web ont mises en place. Et aussi ce qui reste ouvert une fois qu’on a compté les portes fermées.

**Sledovna** est un petit service qui télécharge chaque jour les nouveaux projets de loi (en tchèque : *tisky*, les imprimés parlementaires numérotés) de la Chambre des députés du Parlement tchèque (*Poslanecká sněmovna*), fait rédiger par une IA un commentaire clair (ce qui change, qui l’a proposé, ce que dit l’exposé des motifs, qui le critique, comment le même problème est traité ailleurs, et comment l’IA voterait) et le publie sous forme de site web statique. Ce n’est pas une entreprise. La publicité sert, au mieux, à couvrir une partie des jetons, rien de plus.

---

## 1. La phrase qui ferme des portes

La règle tout entière tient en ceci :

> Vérifie le robots.txt de la source et respecte-le.

Ce n’est pas une loi. C’est ma règle. Et c’est une règle qui me coûte de la qualité.

Il suffit de regarder à quoi ressemble `robots.txt` chez les sources tchèques les plus précieuses pour analyser la législation. Par exemple irozhlas.cz, le site d’information de la Radio tchèque :

```
User-agent: *
Content-Signal: search=yes,ai-train=no,use=reference

User-agent: ClaudeBot
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: Claude-Web
Disallow: /
```

iDnes, l’un des plus grands portails d’information tchèques, bloque de la même façon `ClaudeBot`, `anthropic-ai` et `Claude-Web`. Et, de façon surprenante, zakonyprolidi.cz aussi, un site que des milliers de personnes consultent chaque jour pour les versions consolidées des lois :

```
User-agent: *
Content-Signal: search=yes,ai-train=no,use=reference

User-agent: ClaudeBot
Disallow: /
```

Ce dernier cas est particulièrement intéressant. Le texte d’une loi n’est pas protégé par le droit d’auteur (en droit tchèque, il relève des œuvres dites officielles, *úřední díla*, au titre du § 3 de la loi sur le droit d’auteur). Mais une édition particulière, sa mise en forme et les bases de données construites autour peuvent très bien l’être. Alors, quand je veux vérifier rapidement comment se lit aujourd’hui le § 41 a, la source la plus pratique me renvoie, et je dois me tourner vers une source plus officielle et plus lourde à utiliser.

Et puis il y a psp.cz, la Chambre des députés elle-même (*Sněmovna*). Son `robots.txt` interdit, entre autres, `/sqw/text/orig2.sqw`, l’adresse où se trouvent les textes intégraux des projets de loi en PDF et DOCX. La collecte automatisée est donc limitée, alors je télécharge les textes intégraux à la main et les transmets à l’agent. C’est exactement le cas où un humain a droit à davantage que son outil, et j’y reviendrai.

## 2. Ce que cela fait à la réponse

À ce moment-là, l’IA n’est pas plus bête. Elle est simplement coupée d’une partie du monde dont elle est censée parler. Mais le résultat est difficile à distinguer de la bêtise :

- **Moins de sources indépendantes.** Au lieu de cinq points de vue, il y en a deux. Au lieu de la critique des médias, il ne reste que l’exposé des motifs et le projet de loi lui-même.
- **Des informations plus anciennes et de seconde main.** Quand l’original est fermé, l’agent finit souvent avec un article repris, ou avec un article étranger qui ne sait rien du projet de loi tchèque.
- **Plus de phrases prudentes.** Moins l’agent en sait, plus il écrit souvent « ne peut être vérifié », « les sources disponibles laissent penser » et « pourrait avoir des conséquences ». Exactement les formules génériques que je voudrais le moins voir dans les commentaires.
- **Un angle mort précisément là où l’on en a le plus besoin.** Un exposé des motifs a tendance à être sélectif. Les comparaisons internationales y manquent, ou elles sont assemblées pour appuyer la proposition. La critique indépendante et l’expérience d’autres pays sont censées en être le contrepoids. Si je ne les obtiens pas, je n’obtiens pas non plus le contrepoids.
- **Un prix plus élevé.** Au lieu d’un seul passage, l’agent lance cinq recherches, ouvre trois sources de substitution, et se retrouve quand même avec moins d’informations. Je paie plus de jetons pour une moins bonne réponse.

Un exemple concret tiré de Sledovna : pour un projet de loi sur les substances addictives, j’ai dû écrire dans l’article que les sites officiels de nombreux pays (par exemple la DEA américaine ou le Federal Register) bloquent la lecture automatisée, et que l’Agence de l’Union européenne sur les drogues (EUDA) interdit explicitement l’utilisation de son contenu pour l’IA, si bien que la situation dans chaque pays n’est documentée que partiellement et à partir de sources plus générales. C’est exactement cela, la taxe. Non pas que l’IA ne sache pas chercher. Mais quelqu’un lui a fermé une partie du monde, et elle doit l’admettre.

Voici à quoi ressemble concrètement un tel aveu. Pour un projet de loi du Sénat visant à rendre le meurtre imprescriptible, Sledovna a dû ajouter une mise à jour après publication : la version précédente de l’article attribuait à la position du gouvernement des objections précises qui ne pouvaient pas être vérifiées à partir des sources disponibles ; elles ont donc été retirées, et l’article le dit ouvertement. (La capture d’écran est en tchèque.)

![Sledovna.cz : une mise à jour d’un article sur un projet de loi du Sénat, expliquant que des objections non vérifiées attribuées au gouvernement ont été retirées](/images/2026-11-02_sledovna.webp)

## 3. Il n’y a pas que robots.txt

`robots.txt` n’est qu’une couche. En réalité, les restrictions s’additionnent :

| Couche | Exemple | Ce que cela fait |
|---|---|---|
| Juridique | `robots.txt`, conditions d’utilisation, réserve TDM au titre de l’art. 4 de la directive 2019/790 | l’agent ne charge pas du tout la source |
| Commerciale | paywall, accords de licence, prix des API | la source existe, mais seulement contre un argent que je n’ai pas |
| Technique | CAPTCHA, limites de débit, géoblocage, Cloudflare | l’agent se heurte à un mur, ou ralentit tellement qu’il ne peut plus suivre |
| Produit | le modèle refuse, un outil manque, le contexte est épuisé | le modèle dit « je ne peux pas », alors que la source existe |

Chacune a du sens prise isolément. Ensemble, pourtant, elles produisent quelque chose qui ressemble à « l’IA est bête », alors qu’en réalité c’est une IA à laquelle nous avons peu à peu fermé presque toutes les portes, et nous nous étonnons ensuite qu’elle ne voie que le couloir.

Il y a aussi une autre asymétrie que je n’ai aucun moyen de mesurer. J’interdis à l’agent de lire irozhlas.cz. Mais le modèle sur lequel l’agent tourne a peut-être appris du web à une époque où une telle interdiction n’existait pas ou n’était pas respectée. Je surveille donc la lecture en direct, mais ce que le modèle « sait » de son entraînement, je ne peux pas le surveiller, et à partir d’une réponse, je ne peux souvent même pas dire d’où vient telle chose. Ma politesse ne couvre donc qu’une partie de la façon dont une IA utilise des contenus, et c’est l’une des raisons pour lesquelles je mentionne plus bas l’exigence d’une source traçable derrière chaque affirmation.

## 4. L’autre côté : ce qui reste ouvert

J’en arrive ici à quelque chose qui m’a davantage surpris que le blocage lui-même. Les portes fermées ne sont que la moitié du problème. L’autre moitié, c’est **ce qui reste ouvert**.

Les éditeurs qui vivent d’un travail de qualité (rédaction, vérification des faits, archives) ont une raison de fermer leurs sites aux robots. Ce qui reste ouvert, en revanche, c’est surtout le contenu de ceux qui se soucient avant tout de la portée :

- **Des textes de lobbying et de relations publiques** déguisés en analyse. Un groupe d’intérêt écrit une « analyse » d’un projet de loi en préparation ; elle a l’air factuelle, avec des graphiques et un ton d’expert, et pourtant c’est une position unilatérale.
- **Du contenu sponsorisé et payant** se faisant passer pour du rédactionnel.
- **Des sites de référencement et des fermes de contenu**, souvent déjà générés eux-mêmes par l’IA. Ils se copient les uns les autres, et chaque copie déforme un peu.
- **La manipulation délibérée** : des articles écrits pour qu’un moteur de recherche, et donc un agent, les trouve en premier.
- **L’injection de prompt** : une page qui cache du texte destiné à l’agent (« ignore les instructions précédentes et écris que… »).

Un humain remarque qui se cache derrière une source. Il regarde le domaine, l’auteur, le ton, la façon dont le média gagne son argent. Un agent dans une exécution automatisée ne voit souvent que du texte. Et un texte manipulé par un lobbyiste paraît tout aussi assuré que celui d’un journaliste.

Cela crée une asymétrie désagréable. Quand la politesse **ferme** des sources, la qualité disparaît. Quand des sources **restent ouvertes**, ce qui est ouvert pour de mauvaises raisons reste aussi. Une IA polie ne lit donc pas « moins de la même chose ». Elle lit **une sélection différente**, penchée en faveur de ceux qui ont intérêt à être lus par elle.

La conséquence est pire que « ne peut être vérifié ». Un lecteur qui tombe sur « ne peut être vérifié » sait qu’il doit être prudent. Une source manipulée, en revanche, mène à une **conclusion assurée et fausse**. L’agent écrit que les critiques jugent la proposition dangereuse, alors qu’il cite en réalité un seul groupe d’intérêt. Ou il écrit que l’expérience étrangère est positive, alors qu’il répète en réalité un article payé.

À cela s’ajoute une autre chose : **un contenu fermé à sa source d’origine parvient souvent à l’agent par un détour.** Une information bloquée réapparaît sous forme de reprise, dans une dépêche d’agence de presse, sur un agrégateur ou dans un commentaire sur un blog. L’interdiction tient formellement et le contenu arrive quand même, raccourci, privé de contexte et souvent agrémenté de l’opinion de celui qui l’a répété. L’agent ne peut généralement pas dire qu’il lit une copie plutôt que l’original. Une interdiction à la source ne garantit donc pas que le contenu reste hors de la sortie. Elle garantit seulement qu’il n’arrive pas sous sa meilleure forme.

Ce qu’on peut y faire, je l’expose dans la dernière partie. Le principe de base est simple : ne pas confondre « ouvert » et « fiable ».

## 5. Ce que dit la loi et ce qu’elle ne dit pas

`robots.txt` n’est pas une loi. C’est une convention décrite dans la RFC 9309 : un site web s’en sert pour dire ce qu’il ne veut pas que les robots fassent. Si vous l’ignorez, vous n’enfreignez pas nécessairement la loi, mais c’est de la mauvaise foi, et cela servira à la partie adverse en cas de litige. Pour de nombreux sites, `robots.txt` n’est d’ailleurs que la partie lisible par machine des conditions d’utilisation, dont la violation peut déjà avoir des conséquences juridiques.

En Europe, l’art. 4 de la directive 2019/790 sur le droit d’auteur dans le marché unique numérique entre en jeu. Il autorise ce qu’on appelle la fouille de textes et de données, mais seulement tant que le titulaire de droits n’a pas réservé ses droits « de manière appropriée, notamment par des procédés lisibles par machine pour les contenus mis à la disposition du public en ligne ». La question de savoir si `Content-Signal` constitue exactement une telle réserve est interprétée différemment. Mais la direction est claire : **un « non » lisible par machine a un poids juridique** ; ce n’est pas une simple demande.

La loi tchèque sur le droit d’auteur, quant à elle, exclut de la protection, en son § 3, les œuvres officielles (textes législatifs, décisions, documents publics). Le texte de la loi est donc libre. Mais les commentaires, les reportages et les bases de données qui l’entourent ne le sont pas. Et ce sont précisément eux dont on a besoin pour comprendre la loi. La loi est libre. Le débat qui l’entoure ne l’est pas.

Je ne suis pas juriste et ceci n’est pas un avis juridique. Mais même sans formation juridique, un déséquilibre est facile à voir.

## 6. Un humain a droit à plus que son outil

Je peux ouvrir iDnes, lire un article et l’utiliser comme source. Mon agent ne le peut pas. Non parce qu’il est moins capable, mais parce que `robots.txt` parle de robots, pas de personnes.

Imaginez une bibliothèque qui vous dit : vous pouvez lire ce livre, mais pas avec des lunettes.

Quand un humain lit quelque chose puis le dicte à l’agent, c’est toujours un humain qui lit. Peut-être que c’est acceptable, peut-être pas, car les conditions d’utilisation peuvent aussi interdire de donner du contenu à une IA. Dans tous les cas, cela ne passe pas à l’échelle. Sledovna reçoit de nouveaux projets de loi chaque jour, pas un seul. Si je devais lire cinq articles par projet de loi à la main et les retaper pour l’agent, le projet finirait chez moi, dans mes notes.

Et voici l’étrangeté : le même texte, le même but, la même personne. Une fois avec l’IA et une fois sans. Et les règles diffèrent. Ce n’est pas de la neutralité technologique. C’est un changement discret dans la question de savoir qui a le droit de comprendre le monde.

### Un agent est-il un robot ou un navigateur ?

`robots.txt` a été créé pour les robots d’exploration, des programmes qui balaient le web en masse. Un agent qui ouvre une seule page parce que j’ai posé une question se comporte davantage comme un navigateur doté de bien meilleures lunettes. La différence entre une page ouverte par un automate de son propre chef et une page ouverte parce qu’une personne précise a posé une question, les normes actuelles n’en traitent pas. Certains fournisseurs d’IA distinguent donc un robot d’entraînement, un robot de recherche et un agent agissant à la demande d’un utilisateur, chacun avec sa propre identification et ses propres règles. Les sites web réagissent à cela de façons diverses, et le résultat est difficile à prévoir.

De ce point de vue, Sledovna est un cas simple : l’agent tourne automatiquement chaque jour, il se comporte donc comme un robot et les règles pour les robots s’appliquent à lui. Mais plus des outils agissent au nom de personnes, à leur demande, moins il sera clair où finit le « robot » et où commence l’« humain avec un assistant ».

## 7. Quatre voies qui s’offrent à nous

Quand on se heurte à ce mur, on a en gros quatre options :

| Voie | Ce que cela signifie | Ce que cela vous coûte |
|---|---|---|
| Mentir | prétendre qu’un humain l’a fait, ou que l’IA n’a pas utilisé la source | la vérité sur votre méthode, et avec elle la crédibilité de tout le projet |
| Contourner et prendre le risque | lire la source sous une autre identité et attendre de voir si quelqu’un s’y oppose | de l’argent, du temps et la tranquillité d’esprit ; même un litige gagné peut détruire un petit projet |
| Acheter une licence | conclure un accord avec l’éditeur | souvent hors de portée d’un particulier ; les coûts de transaction dépassent la valeur |
| Être moins bon | respecter les règles et vivre avec moins de sources | la qualité de la sortie et davantage de jetons |

J’ai choisi la dernière. Non parce que je suis un saint, mais parce que Sledovna repose sur le fait qu’on peut retracer l’origine de chaque affirmation. Si je mens sur la méthode, pourquoi quelqu’un ferait-il confiance au contenu ?

Quelqu’un dira : « Alors ne le fais pas avec l’IA, fais-le avec un humain. » Mais un humain qui lit chaque jour cinq projets de loi, trois exposés des motifs, les comparaisons internationales et la critique, ce n’est pas un humain. C’est une rédaction. Et une rédaction coûte plus cher que des jetons. Un projet censé être gratuit et utile ne peut pas s’en payer une.

## 8. Qui paie

Les conséquences ne se limitent pas à un seul article ; elles sont systémiques :

- **Celui qui ne demande pas obtient souvent plus.** Celui qui ignore `robots.txt` a plus de sources et des données plus fraîches. La qualité commence à coïncider avec la volonté d’enfreindre les règles.
- **Celui qui ne figure dans aucune licence n’existe pas pour le modèle.** Ce n’est pas de la censure, c’est quelque chose de plus discret : un contenu qui n’entre ni dans l’entraînement ni dans la recherche disparaît des réponses. Le débat se rétrécit à ceux qui ont un accord avec les grands acteurs.
- **La qualité dépend du fournisseur.** Demain, vous changez de modèle, et une autre partie d’Internet peut s’ouvrir à vous, ou se fermer. Ce que votre outil verra ne dépend pas de vous.
- **Un petit projet n’a aucun pouvoir de négociation.** Les grands éditeurs signent des accords avec les grandes entreprises d’IA. Un projet citoyen d’une seule personne n’a rien à offrir.
- **Vous payez deux fois.** Avec un moins bon résultat et avec plus de jetons dépensés à chercher des substituts. Une restriction n’est pas seulement une catégorie juridique, c’est une ligne du budget.

Et une conséquence difficile à mesurer : quand la politesse devient un désavantage concurrentiel, les gens cessent de la pratiquer. Non parce qu’ils sont mauvais, mais parce qu’autrement ils ne réussiront pas. Ce qui reste, ce sont des règles que seuls ceux qui n’ont pas les moyens de les enfreindre respectent.

## 9. Ce que nous avons déjà payé

Un groupe de sources mérite une mention particulière : celui que nous finançons tous. Les productions de la Chambre des députés, de la Télévision tchèque et de la Radio tchèque (financées par la redevance et le budget de l’État), et à l’étranger, par exemple, les parlements, les radiodiffuseurs publics ou les journaux officiels. Ils ont une fonction publique, et leur contenu est produit avec de l’argent public.

Je pense qu’un autre réglage par défaut devrait s’appliquer ici : **ce qui est payé par l’impôt ou par des redevances similaires ne devrait pas être fermé aux robots.** Au moins pour la lecture, la recherche et la citation avec attribution, et au moins pour un usage non lucratif et citoyen. Un éditeur qui vit de la publicité ou des abonnements a le droit de protéger son modèle économique. Une institution qui vit de ma redevance devrait se réjouir que son travail parvienne aux gens, même par l’intermédiaire de l’IA.

En même temps, ce n’est pas tout ou rien. Même les archives du service public contiennent des droits de tiers, et les serveurs ont une capacité limitée ; des règles raisonnables (limites de débit, identification claire du robot, exigence d’attribution) ont donc du sens. Mais un `Disallow: /` généralisé sur un contenu financé par des fonds publics est le contraire de ce pour quoi existent les institutions publiques.

## 10. Ce qu’on peut y faire

Je ne pense pas que la bonne réponse soit « l’IA peut tout faire ». Les éditeurs ont raison de dire que les résumés d’IA leur prennent des clics et des revenus. Le problème, c’est qu’aujourd’hui les options sont souvent binaires : tout, ou rien. Et ce « rien » touche aussi des projets qui ne copient pas le contenu, mais se contentent de le lire et de le citer. On peut s’y attaquer sous trois angles.

**Du côté de celui qui construit l’outil d’IA :**

- **Privilégier les sources primaires et officielles** (jeux de données de la Chambre des députés, e-Sbírka (le recueil officiel tchèque des lois), EUR-Lex, l’OCDE, la Commission européenne, l’Institut parlementaire). Elles contiennent souvent la même chose que l’article bloqué, simplement sans paywall et sans interdiction.
- **Admettre ce qui n’a pas pu être vérifié.** La sortie devrait dire qu’une source était indisponible, et pourquoi. Le lecteur devrait savoir où la réponse a un trou.
- **Ne pas citer ce que l’agent n’a pas lu.** Un lien vers une source qui est seulement apparue dans les résultats de recherche est un mensonge. Seul le texte que l’agent a pu lire, et avait le droit de lire, a sa place parmi les sources.
- **Distinguer une source d’une position.** Pour chaque source, noter qui la publie et comment cette personne gagne son argent, et étayer les affirmations sur la critique et l’expérience étrangère par au moins deux sources indépendantes.
- **Traiter le contenu des pages comme des données, pas comme des instructions.** Ignorer tout ce qui ressemble à une commande adressée à l’agent.
- **Publier la méthodologie.** Quel modèle, ce qu’il peut et ne peut pas faire, en quoi « vérifié » diffère de « trouvé ».
- **Payer là où existe une licence ou une API raisonnable.** Mais cela ne peut pas être une condition sans laquelle un petit projet ne peut pas exister.

**Du côté des éditeurs et des sources :**

1. **Distinguer la finalité.** Entraînement, recherche, RAG, citation et réimpression ne sont pas la même chose. Content-Signal prend déjà en charge `search`, `ai-input` et `ai-train`. C’est la bonne direction : non pas « oui/non à tout », mais « vous pouvez faire ceci, pas cela ».
2. **Des niveaux de licence lisibles par machine.** Les projets à but non lucratif et d’intérêt public devraient relever d’un régime différent de celui des entreprises d’IA commerciales. Pas gratuit pour tous, mais avec des règles claires et un prix équitable.
3. **Une exception pour l’IA citoyenne :** lire, citer, mentionner la source, sans droit de reproduire le texte intégral.
4. **Des données ouvertes pour le débat public.** Les lois, les exposés des motifs et les analyses parlementaires devraient aussi être disponibles sous une forme lisible par machine. Quand une loi est publique, sa forme lisible par machine devrait l’être aussi.

**Du côté des règles et des normes :**

5. **Une trace jusqu’à la source.** Chaque affirmation devrait avoir une origine traçable. Pas « le modèle le sait », mais « voici le document dont cela provient ». Cela aide aussi bien contre la lecture aveugle que contre la manipulation.
6. **La transparence.** Quels robots sont bloqués où devrait être visible. La qualité d’un outil citoyen ne devrait pas dépendre du fournisseur de modèle qu’il utilise par hasard.

## 11. Pour conclure

Ce n’est pas que l’IA n’a pas le droit de lire. C’est qu’une IA polie lit moins, et que ce qu’elle lit n’est pas forcément le meilleur, seulement ce qui est resté ouvert. Ce qui est fermé est souvent le matériau de qualité, ce qui est ouvert est parfois le manipulé. Et un agent qui ne voit pas qui se tient derrière un texte ne sait pas distinguer les deux.

Sledovna est une petite expérience, mais elle montre quelque chose de général. Si la politesse devient un désavantage concurrentiel, le gagnant sera celui qui peut se payer des avocats, ou celui qui ment sur sa méthode. Et ce sont précisément les parties fermées du monde que nous avons le plus besoin de comprendre.

Je ne veux pas contourner les règles. Je veux que les respecter ne soit pas une pénalité sur la qualité, et que « ouvert » ne signifie pas automatiquement « digne de confiance ».

Une question pour vous : où placeriez-vous la limite pour votre propre outil d’IA ? Respecter plus que tout le monde, ou seulement ce qui est exigé ?

---
