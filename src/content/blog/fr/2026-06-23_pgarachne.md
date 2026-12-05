---
title: "Une architecture sans code répétitif : quand la base de données devient la passerelle d’API et l’IA devient l’interface"
description: "Comment supprimer toute une couche de backend avec PgArachne et MCP, distribuer un système à partir d’un seul binaire et laisser des agents IA servir d’interface utilisateur."
locale: "fr"
categories: ["AI", "PostgreSQL"]
date: 2026-06-23
tags: ["PostgreSQL", "PgArachne", "MCP", "IA", "architecture"]
draft: false
translation_id: "2026-06-23_1"
---

L’ingénierie logicielle a une vieille tendance à empiler les abstractions. Quand on construit aujourd’hui une application web typique, la pile technologique standard comprend une base de données relationnelle, une couche ORM (Object-Relational Mapping), un framework backend (Node.js, Python, Go, .NET), des bibliothèques de validation, des sérialiseurs JSON, et seulement ensuite un serveur HTTP qui expose tout cela au réseau.

Résultat : les développeurs backend passent énormément de temps à écrire du code dit « répétitif » (boilerplate) — traduire mécaniquement des structures de base de données en routes HTTP et valider des choses qui le sont souvent déjà au niveau de la base.

Mais si la logique métier de l’application est étroitement liée au modèle de données et à l’intégrité des données, une question légitime se pose : *a-t-on vraiment besoin d’une application backend distincte juste pour faire passer du JSON à travers ?*

L’approche « Database-as-a-Backend » n’est pas nouvelle sur le plan conceptuel. Toutefois, combinée à [PgArachne](https://www.pgarachne.com) et au nouveau standard Model Context Protocol (MCP), elle acquiert une dimension architecturale entièrement nouvelle. Cet article examine en détail comment cette pile peut supprimer toute une couche applicative, distribuer un système complet à partir d’un seul binaire et permettre à des agents IA de jouer le rôle de l’interface utilisateur elle-même.

---

## 1. Le changement d’architecture : des contrôleurs à la pure logique de base de données

Une API REST traditionnelle exige, pour chaque entité, une définition de route, un contrôleur, un middleware de validation, une gestion des erreurs et un mappage des requêtes SQL. Si la structure d’une table ou une règle métier change, le développeur doit mettre à jour le code à plusieurs endroits du backend, puis du frontend.

PgArachne supprime complètement cette couche intermédiaire. Le développement backend se réduit ici à la définition du schéma de la base et des fonctions PL/pgSQL (ou PL/v8 ou PL/Python). L’outil lui-même agit comme une passerelle d’API fine et très performante, écrite en Go, qui s’exécute directement devant PostgreSQL et fait correspondre automatiquement les procédures et fonctions stockées à une **API JSON-RPC 2.0**.

### Comment fonctionne la réflexion en pratique

Dès qu’une fonction acceptant et renvoyant le type de données `jsonb` existe dans la base, PgArachne l’enregistre et l’expose immédiatement par réflexion sur les catalogues système de PostgreSQL (`pg_proc`, `pg_namespace`, `pg_argument`). Pas de redémarrage du serveur, pas de compilation.

Prenons une fonction d’inscription d’utilisateur simple :

```sql
CREATE OR REPLACE FUNCTION api.register_user(params jsonb)
RETURNS jsonb AS $$
DECLARE
   new_user_id uuid;
   user_email text;
BEGIN
   user_email := lower(trim(params->>'email'));

  -- Validation directement dans la base de données
   IF user_email !~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$'
   THEN
      RAISE EXCEPTION 'Invalid email address' USING ERRCODE = '22000';
   END IF;

   INSERT INTO users (email, password_hash)
   VALUES (user_email, crypt(params->>'password', gen_salt('bf')))
   RETURNING id INTO new_user_id;

   RETURN jsonb_build_object(
      'status', 'success',
      'user_id', new_user_id
   );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION api.register_user(jsonb) IS 'Registers a new user and returns the user ID. Expects email and password fields.';
```

PgArachne fait automatiquement correspondre cette fonction à un point d’accès JSON-RPC. L’application cliente (ou l’agent IA) envoie alors une requête POST standard avec le corps suivant :

```json
{
   "jsonrpc": "2.0",
   "method": "api.register_user",
   "params": {
      "email": "user@port80.cz",
      "password": "SuperSecretPassword123"
   },
   "id": 1
}
```

### L’approche hybride : du CRUD universel à la logique stricte

Ce modèle suscite souvent des craintes de rigidité excessive. Et si, au début d’un projet, on ne veut pas écrire une fonction SQL pour chaque table ? Et si, plus tard, on a besoin de validations extrêmement complexes ? PgArachne prend en charge une stratégie hybride :

1. **Fonctions universelles (MVP rapide) :** au lancement du projet, on peut activer des fonctions CRUD génériques qui permettent aux applications clientes d’interroger, de filtrer et de modifier directement les tables (comme le fait PostgREST). Le développement du frontend peut ainsi commencer immédiatement.
2. **Fonctions RPC dédiées (durcissement pour la production) :** quand le projet grandit et exige des processus métier stricts (par exemple un traitement transactionnel des commandes lié à l’état des stocks), l’approche universelle est fermée pour cette entité et remplacée par une fonction SQL isolée. Rien ne change de l’extérieur pour l’application cliente — elle continue de communiquer via le protocole JSON-RPC.

---

## 2. Le modèle de sécurité : changement d’identité via `SET LOCAL ROLE`

L’une des objections les plus courantes à l’architecture « base de données comme backend » concerne la sécurité. Si l’application cliente communique directement avec la passerelle de la base, comment empêcher l’utilisateur A de lire les données de l’utilisateur B ?

PgArachne ne gère pas lui-même l’autorisation ni les droits d’accès. Il délègue au contraire la sécurité à cent pour cent au cœur éprouvé de PostgreSQL et au mécanisme de **sécurité au niveau des lignes (Row-Level Security, RLS)**.

### Comment cela fonctionne au niveau de la base de données :

1. **Authentification (BYO-JWT) :** PgArachne prend en charge un modèle *Bring Your Own JWT*. On peut utiliser n’importe quel fournisseur d’identité externe (Auth0, Clerk, Supabase Auth ou un microservice maison) qui signe les jetons. Il suffit de fournir à la passerelle la clé publique (JWKS) pour vérifier la signature.
2. **Contexte de la requête :** quand une requête HTTP arrive, PgArachne vérifie le JWT, en extrait les revendications (par exemple l’identifiant de l’utilisateur et son rôle) et ouvre une transaction vers PostgreSQL.
3. **Isolation au niveau de la transaction :** tout au début de la transaction, la passerelle exécute une série de commandes de définition du contexte :
   ```sql
   SET LOCAL ROLE authenticated;
   SELECT set_config('app.current_user_id', '123e4567-e89b-12d3-a456-426614174000', true);
   ```
4. **Application des politiques RLS :** si une politique RLS est définie sur la table `orders`, PostgreSQL garantit automatiquement que toute requête ultérieure (même imbriquée dans une fonction complexe) ne voit que les données appartenant à cet utilisateur :
   ```sql
   CREATE POLICY order_isolation_policy ON orders
   FOR ALL
   TO authenticated
   USING (user_id = current_setting('app.current_user_id')::uuid);
   ```

Cette approche élimine complètement toute une classe de vulnérabilités de sécurité connue sous le nom d’IDOR (Insecure Direct Object Reference), qui découlent couramment d’erreurs de développeurs dans les contrôleurs backend. La sécurité est définie de façon déclarative, là où se trouvent les données.

---

## 3. Distribution à partir d’un seul binaire : frontend statique et JAMstack sans compromis

Le déploiement moderne ressemble souvent à un cauchemar d’infrastructure. Il faut gérer des conteneurs Docker pour le backend Node.js, mettre en place un CDN (Content Delivery Network) pour distribuer l’application monopage (React/Vue/Svelte), résoudre les politiques CORS (Cross-Origin Resource Sharing) et configurer un reverse proxy (Nginx/Traefik) pour tout relier.

PgArachne aborde cela avec la simplicité pragmatique de Go. Il contient un serveur de fichiers statiques intégré et hautement optimisé. Cela permet de changer complètement la stratégie de déploiement de l’application.

### Distribution monolithique avec les avantages des microservices

On peut construire toute l’application cliente comme un frontend purement statique — pas de rendu côté serveur (SSR), juste du HTML, du CSS et du JavaScript côté client optimisés. Ces fichiers sont placés dans un dossier que PgArachne sert.

Les avantages de cette approche sont considérables :

* **Aucune surcharge d’API :** l’application cliente et l’API tournent sur le même domaine, le même port et depuis le même binaire. Cela élimine toute configuration CORS et réduit la surcharge des échanges réseau (tout passe par une seule connexion HTTP/2 ou HTTP/3).
* **Mise en cache parfaite :** les ressources statiques sont immuables. PgArachne génère automatiquement pour elles les bons en-têtes `ETag` et `Cache-Control`. Tout le frontend peut ainsi être mis en cache de façon extrêmement efficace directement dans le navigateur de l’utilisateur ou en périphérie du réseau (Edge/Cloudflare), tandis que PgArachne ne traite que des données JSON-RPC pures.
* **Simplicité du CI/CD :** déployer une nouvelle version de l’application revient seulement à télécharger un seul binaire, copier le dossier du frontend statique et le démarrer. Aucune dépendance à `node_modules` en production, aucun risque de fuites de mémoire dues à de lourds environnements d’exécution backend.

### Communication en temps réel sans la complexité des WebSockets

Si l’application cliente a besoin de données en direct — notifications en temps réel, mises à jour de stocks ou chat, par exemple — les développeurs se tournent généralement vers les WebSockets. Mais les WebSockets consomment beaucoup de ressources, passent mal à l’échelle derrière des répartiteurs de charge et exigent une logique à état complexe côté backend.

PgArachne résout ce problème grâce à la prise en charge native des **Server-Sent Events (SSE)** couplés au mécanisme `LISTEN/NOTIFY` de la base de données.

Quand un changement survient dans la base (par exemple via un déclencheur), PostgreSQL émet un événement :
```sql
NOTIFY channel_orders_updates, '{"order_id": 501, "status": "shipped"}';
```
PgArachne capte la notification et la transmet immédiatement, via la connexion HTTP ouverte, au frontend en utilisant l’interface cliente JavaScript standard `EventSource` :

```javascript
const evtSource = new EventSource("/api/stream?channel=orders_updates");
evtSource.onmessage = (event) => {
   const data = JSON.parse(event.data);
   console.log("Commande mise à jour :", data);
};
```
Tout fonctionne de manière unidirectionnelle, efficace, sur le protocole HTTP standard, et sans avoir besoin de construire des courtiers de messages dédiés comme Redis.

---

## 4. Model Context Protocol (MCP) : l’ère des applications sans interface

L’avancée technologique la plus intéressante qu’apporte PgArachne ne consiste cependant pas à économiser des lignes de code dans le développement web classique, mais à l’intégration avec l’écosystème de l’intelligence artificielle grâce au **Model Context Protocol (MCP)**.

MCP est un protocole ouvert (conçu à l’origine par Anthropic) qui définit une manière uniforme, pour les modèles de langage (comme Claude, GPT ou des modèles locaux), de communiquer en toute sécurité avec des sources de données externes, des systèmes de fichiers et des interfaces d’applications. PgArachne contient une implémentation native d’un serveur MCP.

### Une API auto-documentée sous forme d’ensemble d’outils

Quand on connecte PgArachne à un environnement de développement (par exemple Cursor, Claude Desktop ou un agent autonome maison), la passerelle inspecte les fonctions SQL disponibles et les présente au modèle d’IA comme ses *outils* internes.

L’élément clé, ce sont les commentaires SQL standard. Les modèles d’IA n’ont pas besoin de lire le code source des tables — ils ont besoin d’une sémantique intelligible. PgArachne prend le texte de l’instruction `COMMENT ON FUNCTION` et le transmet au LLM comme instruction système pour cet outil.

Si l’on charge le modèle d’évaluer la situation commerciale, il parcourt le schéma des outils et trouve une fonction décrite ainsi : *« Renvoie le chiffre d’affaires total et le nombre de commandes pour une période donnée. »* Le modèle comprend de lui-même quels paramètres (`date_from`, `date_to`) il doit générer, assemble une requête JSON-RPC valide, PgArachne l’exécute de façon sécurisée, et le modèle interprète les données brutes pour l’utilisateur sous forme d’un texte compréhensible ou d’un graphique.

### Le concept Zero-UI : quand on ne construit aucune interface graphique

Pour un grand nombre de systèmes d’entreprise internes, d’outils d’analyse, d’interfaces B2B ou de consoles d’administration, construire une interface graphique (GUI) est une pure perte de temps d’ingénierie. Les développeurs passent des semaines à construire des tableaux, des filtres, des listes déroulantes et des graphiques uniquement pour qu’un manager ou un analyste puisse cliquer sur un bouton afin d’exporter des données.

Avec l’architecture PgArachne + MCP, la voie s’ouvre vers ce qu’on appelle le **Zero-UI** :

1. **Aucun code de frontend :** on ne crée ni React, ni formulaires, ni CSS.
2. **Le langage naturel comme interface universelle :** l’utilisateur communique directement avec un agent IA (par exemple par chat ou par interface vocale).
3. **Exécution autonome :** l’utilisateur dit : *« Trouve-moi les 5 meilleurs clients qui ont dépensé le plus d’argent chez nous ce mois-ci mais dont la dernière commande date de plus de 10 jours. Je veux leur envoyer un e-mail de fidélisation. »*
4. **Traitement :** l’agent IA identifie les fonctions nécessaires exposées par PgArachne, récupère les données exactes de manière transactionnelle et sécurisée (via la RLS), les met en forme dans un tableau clair et propose immédiatement le texte de l’e-mail.

La logique métier et l’intégrité des données restent à cent pour cent sous le contrôle de PostgreSQL, le transport des données est assuré par le serveur Go ultra-rapide, et la couche souple orientée utilisateur est générée dynamiquement par l’IA selon le besoin du moment.

---

## 5. Quand (ne pas) déployer cette architecture : limites et risques

Toute décision d’architecture est un compromis. L’architecture « base de données comme backend » n’est pas une solution miracle et présente des limites précises qu’il faut évaluer avant de l’adopter.

### Les cas où elle excelle
* **Applications riches en données et MVP :** des projets où le délai de mise sur le marché est critique et où la plupart des opérations sont des transactions sur le schéma de la base.
* **Outils d’entreprise internes et sous-systèmes d’ERP :** des systèmes dont les principales exigences sont la sécurité, la rapidité de recherche et la possibilité d’intégrer facilement des agents IA pour le reporting.
* **Applications à fortes exigences de mise à jour en temps réel :** grâce à l’intégration directe de SSE et de `NOTIFY` sans avoir à construire une infrastructure WebSocket complexe.

### Les mauvais cas (quand choisir plutôt un backend classique)
* **Forte dépendance à des tiers externes :** si votre API doit communiquer avec trois autres API REST (Stripe, Salesforce, microservices internes) à chaque requête, écrire ces intégrations directement en PL/pgSQL (par exemple via l’extension `http`) tend à être maladroit et difficile à tester. Un backend classique en Go ou en Node.js est plus adapté ici.
* **Opérations de calcul lourdes (CPU-bound) :** PostgreSQL est conçu pour des opérations d’E/S efficaces et la gestion des données. Si l’application exige du traitement d’image complexe, de la cryptographie avancée ou de lourdes simulations mathématiques, les exécuter dans le processus de la base pourrait priver d’autres transactions de ressources.
* **Orchestration complexe de microservices :** dans les systèmes distribués où la base n’est qu’un composant parmi d’autres et où la logique métier exige une coordination via des motifs comme Saga ou Event Sourcing, la couche backend classique sert d’orchestrateur — un rôle que la base de données seule ne peut pas remplir efficacement.

---

## Conclusion : une sobriété pragmatique pour l’ère moderne

Une architecture fondée sur la combinaison de PostgreSQL, de PgArachne et du Model Context Protocol représente un retour radical à la sobriété technique. Elle montre qu’une grande partie de la complexité que nous introduisons dans les projets logiciels modernes provient uniquement de l’effort constant pour faire circuler et transformer des données entre des couches incompatibles.

En supprimant les couches intermédiaires — en abolissant l’application backend classique pour la remplacer par une passerelle fine et hautement optimisée — on obtient un système au surcoût minimal, d’une extrême facilité de déploiement et nativement prêt pour l’intégration de l’IA. L’avenir du développement n’a pas à passer par l’écriture de milliers de lignes de code de transit, mais par la définition précise du modèle de données et de la logique métier directement là où se trouvent les données.
