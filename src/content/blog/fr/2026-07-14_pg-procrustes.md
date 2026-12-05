---
title: "Pourquoi le formatage du SQL reste le Far West — et comment pg_procrustes y change la donne"
description: "Comment pg_procrustes s’attaque au vieux problème du formatage du code SQL PostgreSQL grâce à un analyseur natif et à une configuration très fine — et pourquoi il ambitionne de devenir le gofmt du monde des bases de données."
locale: "fr"
categories: ["PostgreSQL"]
date: 2026-07-14
tags: ["PostgreSQL", "pg_procrustes", "SQL", "formatage", "DDL"]
draft: false
translation_id: "2026-07-14_1"
---

Dans le développement logiciel moderne, le formatage automatique du code va de soi. Go a `gofmt` intégré directement à la chaîne d’outils — personne ne discute d’indentation ou de placement des accolades, car la machine a tranché pour tout le monde. Rust a `rustfmt`, Python a `black` (sans compromis, sans options — et c’est une bonne chose), et l’écosystème JavaScript s’est mis d’accord sur `prettier`.

Et puis il y a **SQL**.

Un territoire où chaque développeur, chaque équipe, chaque entreprise définit son propre « standard ». Certains écrivent les mots-clés en majuscules, d’autres en minuscules, d’autres en mélangeant. Certains indentent avec quatre espaces, d’autres avec deux, d’autres avec des tabulations. Certains écrivent `INNER JOIN` sur une seule ligne, d’autres coupent chaque clause séparément.

Cet article explique pourquoi le formatage du SQL est un défi à part, qui résiste aux solutions simples, et présente [pg_procrustes](https://pg_procrustes.80.cz) — un nouvel outil qui adopte une approche radicalement différente : il utilise le même analyseur que PostgreSQL lui-même.

---

## 1. SQL n’est pas un langage comme les autres

Si SQL n’a pas de formateur universellement accepté, ce n’est pas par paresse de la communauté. SQL est objectivement plus difficile à formater que la plupart des langages de programmation courants.

### SQL n’est pas structuré comme les langages impératifs

En Go ou en Rust, le code est une suite d’instructions exécutées de haut en bas. Les règles de formatage sont relativement simples : indenter un bloc, aligner les paramètres, normaliser les espaces.

SQL est déclaratif. Une instruction `SELECT` se compose de clauses (`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `OFFSET`), mais leur ordre ne correspond pas à l’exécution — il correspond à la logique de la requête. Un formateur doit comprendre ces clauses pour les disposer de façon sensée.

```sql
-- Ces deux écritures sont sémantiquement identiques :
SELECT a FROM b WHERE c = 1 GROUP BY d ORDER BY e;

-- Mais celle-ci est plus lisible pour un humain :
SELECT a
FROM b
WHERE c = 1
GROUP BY d
ORDER BY e;
```

Pour qu’un formateur sache que `SELECT`, `FROM` et `WHERE` sont des clauses de même niveau (et non des blocs imbriqués), il doit **réellement comprendre la grammaire SQL**.

### Le DDL est encore plus difficile

Le langage de définition de données (DDL) — des instructions comme `CREATE TABLE`, `CREATE INDEX`, `ALTER TABLE` — ajoute une couche de complexité supplémentaire.

Un `CREATE TABLE` n’est pas une liste homogène. Il contient :
- des définitions de colonnes avec leurs types de données,
- des contraintes (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`),
- des paramètres de stockage (`WITH (fillfactor = 90)`),
- un `TABLESPACE`,
- un `COMMENT ON`,
- le tout pouvant apparaître dans n’importe quel ordre (à quelques exceptions près imposées par l’analyseur de PostgreSQL).

```sql
CREATE TABLE public.orders (
    id bigint NOT NULL GENERATED ALWAYS AS IDENTITY,
    user_id integer NOT NULL,
    total numeric(10,2) DEFAULT 0 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT orders_pkey PRIMARY KEY (id),
    CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
) WITH (fillfactor = 90) TABLESPACE fast_space;
```

Comment formater cela ? Chacun a un avis différent. Certains veulent les contraintes indentées sous les colonnes, d’autres au même niveau. Certains veulent les paramètres de stockage sur une ligne séparée, d’autres s’accommodent de les voir en fin d’en-tête.

Aucun formateur à base d’expressions régulières ne peut gérer cela de façon fiable — il faut un **véritable analyseur** qui comprend ce qu’est une colonne, ce qu’est une contrainte et ce qu’est un paramètre de stockage.

---

## 2. Pourquoi les outils existants sont insuffisants

Si l’on regarde le paysage actuel des formateurs SQL, plusieurs problèmes reviennent sans cesse.

### Les formateurs à base d’expressions régulières

Des outils comme `pg_format` (aussi connu sous le nom de `sqlformat`) sont écrits en Perl et fonctionnent surtout au niveau des expressions régulières. Ils s’en sortent raisonnablement avec des `SELECT` simples, mais dès qu’ils rencontrent une syntaxe plus complexe — blocs PL/pgSQL avec conditions imbriquées, `CREATE POLICY`, types de données composites — ils se mettent à échouer.

Les expressions régulières n’ont pas d’état. Elles ne peuvent pas déterminer correctement où se termine une expression `CASE` et où commence un nouveau `WHEN`, car il leur faudrait connaître le contexte — le nombre de niveaux d’imbrication en cours de traitement.

### Les formateurs universels avec leur propre analyseur

Un outil comme `SQLFluff` est écrit en Python et possède son propre analyseur SQL. Il est extrêmement flexible (des centaines de règles configurables), mais son analyseur n’est pas celui de PostgreSQL. Il peut donc arriver que SQLFluff interprète la syntaxe autrement que la base de données.

De plus, SQLFluff est plus lent — analyser et réécrire un gros fichier de migration peut prendre de quelques secondes à plusieurs dizaines de secondes. Pour un usage interactif dans un éditeur, cela se remarque.

### Les formateurs qui ne comprennent pas PostgreSQL

Aucun des outils existants n’utilise **libpg_query** — la bibliothèque qui encapsule le véritable analyseur C de PostgreSQL. C’est une différence fondamentale. Si un formateur n’utilise pas le même analyseur que la base de données, il existera toujours une classe d’erreurs où les interprétations divergent.

---

## 3. pg_procrustes : un formateur avec l’analyseur de PostgreSQL à l’intérieur

[pg_procrustes](https://pg_procrustes.80.cz) est un nouveau formateur écrit en Go qui adopte une approche radicalement différente :

**Il utilise `libpg_query` — le même analyseur que PostgreSQL.**

Cela signifie que si PostgreSQL peut lire votre instruction SQL et en construire un arbre syntaxique abstrait (AST), pg_procrustes la comprend exactement de la même manière. Il n’y a aucune place pour des écarts d’interprétation.

### Le principe de Procuste

Le nom de l’outil n’a rien d’un hasard. Dans la mythologie grecque, Procuste offrait aux voyageurs une nuit de repos — puis les étirait ou les amputait pour qu’ils tiennent dans son lit de fer. pg_procrustes fonctionne de la même façon : **vous définissez le lit (les règles de configuration) et votre SQL s’y adaptera. Qu’il le veuille ou non.**

### Comportement par défaut : rien

Une différence philosophique fondamentale avec les autres formateurs : par défaut, pg_procrustes ne change rien. Tous les réglages valent `preserve` par défaut. Si aucun fichier `.pg_procrustes.yaml` n’existe, le formateur lit le fichier et n’y apporte aucune modification.

```yaml
# Ceci est une configuration complète — rien ne changera :
```

Cette approche est cruciale pour l’adoption dans des projets existants. Vous pouvez déployer pg_procrustes dès maintenant sans qu’il change quoi que ce soit, puis activer progressivement des règles dans la mesure où votre équipe est à l’aise.

---

## 4. Ce qui peut être configuré

La configuration se trouve dans un fichier YAML `.pg_procrustes.yaml`. Passons en revue les options disponibles.

### La casse — chaque classe de jetons séparément

L’analyseur de PostgreSQL distingue des dizaines de classes de jetons. pg_procrustes vous permet de régler la casse de chacune indépendamment :

```yaml
reserved_keywords: { case: upper }        # SELECT, FROM, WHERE
keywords:          { case: upper }        # ANALYZE, CASCADE
data_types:        { case: lower, form: short }  # integer -> int, timestamp with time zone -> timestamptz
literals:          { case: upper }        # TRUE, FALSE, NULL
operators:         { case: upper }        # AND, OR, NOT, IN
schemas:           { case: lower }
tables:            { case: lower }
columns:           { case: lower }
functions:         { case: lower }
conditional_functions: { case: upper }    # COALESCE, NULLIF
system_functions:      { case: upper }    # CURRENT_DATE, SESSION_USER
```

Auxquelles s’ajoutent des catégories moins courantes mais importantes :

```yaml
plpgsql_variables: { case: upper }        # NEW, OLD, TG_OP, FOUND
plpgsql_keywords:  { case: upper }        # RAISE, PERFORM, LOOP, EXIT
```

Chaque catégorie accepte aussi une liste d’exceptions — des mots qui conservent leur casse propre quelle que soit la règle générale :

```yaml
columns:
  case: lower
  exceptions:
    - ID        # reste « ID », pas « id »
    - URL
    - CreatedAt
```

### La mise en page — en finir avec les débats d’indentation

pg_procrustes gère les espaces et les tabulations avec une largeur configurable et une normalisation. Mais surtout, il propose une coupure intelligente des clauses et de leur contenu :

```yaml
layout:
  line_length: 120
  indent:
    size: 3
    type: spaces

  clauses:
    break: auto       # couper les clauses quand la longueur dépasse line_length
    align: indent
    join:  { break: always }   # JOIN toujours sur une nouvelle ligne
    limit: { break: never }    # LIMIT reste sur la même ligne
```

Le contenu à l’intérieur des clauses (listes de sélection, conditions WHERE, VALUES) peut être configuré séparément :

```yaml
layout:
  content:
    break: auto
    first_item: break    # break = premier élément sur une nouvelle ligne
    select_list:  { break: always, first_item: inline }
    where_conds:  { break: always, first_item: inline }
    join_on:      { break: always }
    values_list:  { break: always }
```

On peut obtenir des styles comme celui-ci :

```sql
SELECT column1,
       column2,
       column3
FROM schema.table
WHERE condition1 = TRUE
  AND condition2 = FALSE
INNER JOIN other ON other.id = schema.table.ref_id
```

Ou comme celui-ci (selon le réglage `first_item`) :

```sql
SELECT
    column1,
    column2,
    column3
FROM schema.table
WHERE
    condition1 = TRUE
    AND condition2 = FALSE
```

### Ponctuation et détails

pg_procrustes gère des centaines de petits détails qui font du formatage un artisanat :

```yaml
trailing_whitespace:  strip       # supprimer les espaces en fin de ligne
semicolons:           add         # ajouter les points-virgules manquants
inequality_op:        c           # != au lieu de <>
cast_style:           operator    # x::integer au lieu de CAST(x AS integer)
order_asc:            remove      # supprimer les ASC redondants
not_in:               not_in      # NOT IN au lieu de != ALL( ... )
paren_spacing:        remove      -- pas d’espaces à l’intérieur des parenthèses
quoted_identifiers:   remove_safe # supprimer les guillemets là où ils sont inutiles, sans risque
schema_qualification: remove_public  # supprimer le préfixe public.
```

### DDL — formater CREATE TABLE

pg_procrustes analyse les instructions DDL de la même façon que PostgreSQL, ce qui lui permet de formater intelligemment `CREATE TABLE` avec ses contraintes, ses paramètres de stockage et ses tablespaces :

Entrée :

```sql
CREATE TABLE public.orders (id bigint NOT NULL GENERATED ALWAYS AS IDENTITY,user_id integer NOT NULL,total numeric(10,2) DEFAULT 0 NOT NULL,status text DEFAULT 'pending'::text NOT NULL,created_at timestamp with time zone DEFAULT now(),CONSTRAINT orders_pkey PRIMARY KEY (id),CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)) WITH (fillfactor = 90) TABLESPACE fast_space;
```

Sortie :

```sql
CREATE TABLE public.orders (
    id bigint NOT NULL GENERATED ALWAYS AS IDENTITY,
    user_id integer NOT NULL,
    total numeric(10,2) DEFAULT 0 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamptz DEFAULT now(),
    CONSTRAINT orders_pkey PRIMARY KEY (id),
    CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
) WITH (fillfactor = 90) TABLESPACE fast_space;
```

Remarquez que `timestamp with time zone` a été raccourci en `timestamptz` conformément au réglage `form: short`.

### PL/pgSQL — à l’intérieur du corps des fonctions

L’un des domaines les plus difficiles du formatage SQL est PL/pgSQL. La plupart des outils ne traitent pas du tout le corps de la fonction placé entre `$$`, ou le traitent mal.

pg_procrustes formate récursivement les corps de fonctions entre dollars :

```sql
CREATE OR REPLACE FUNCTION public.process_order(p_order_id integer)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
    v_total numeric;
    v_status text;
BEGIN
    SELECT total, status INTO v_total, v_status
    FROM orders WHERE id = p_order_id;

    IF v_status = 'pending' THEN
        UPDATE orders SET status = 'processing' WHERE id = p_order_id;
        RETURN jsonb_build_object('status', 'started');
    ELSIF v_status = 'processing' THEN
        RAISE EXCEPTION 'Order is already being processed'
            USING HINT = 'Wait for the current transaction to complete';
    ELSE
        RAISE EXCEPTION 'Cannot process order in status: %', v_status;
    END IF;
END;
$$;
```

La configuration des blocs PL/pgSQL permet de régler l’indentation de `DECLARE`, `BEGIN`, `END`, le formatage des structures `IF/CASE/LOOP`, l’ajout ou la suppression des points-virgules après `END`, et des centaines d’autres détails.

---

## 5. Déploiement dans un projet

### Interface en ligne de commande

pg_procrustes est un binaire unique (installable via Homebrew ou GitHub Releases), sans dépendances :

```bash
# Formater un fichier sur place
pg_procrustes -w query.sql

# Formater tout un dossier de migrations
pg_procrustes -w migrations/*.sql

# Vérification en CI — code de sortie 1 si quelque chose changerait
pg_procrustes --check migrations/*.sql

# Afficher un diff sans modifier les fichiers
pg_procrustes --diff query.sql
```

### CI/CD

Le moyen le plus simple de maintenir un formatage cohérent dans une équipe est d’ajouter une vérification à votre pipeline de CI :

```yaml
# GitHub Actions
- name: Check SQL formatting
  run: pg_procrustes --check migrations/*.sql
```

### Hook pre-commit

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/heptau/pg_procrustes
    rev: v0.1.0
    hooks:
      - id: pg-procrustes
```

---

## 6. L’ambition : être le gofmt de PostgreSQL

Si l’on regarde le succès de `gofmt`, `rustfmt` ou `prettier`, on observe un schéma commun :

1. **Un outil unique auquel la communauté fait confiance.**
2. **Assez configurable pour couvrir 99 % des besoins.**
3. **Assez ferme pour éliminer les débats interminables sur le formatage pendant les revues de code.**

pg_procrustes aspire à être cet outil pour l’écosystème PostgreSQL. L’utilisation de l’analyseur natif `libpg_query` est son principal atout — si le formateur comprend votre code comme le fait la base de données, toute une classe d’erreurs disparaît, celle où un formateur « retouche » quelque chose et change le sens de la requête.

L’outil est actuellement en développement actif. Ce sont les retours d’utilisateurs réels qui détermineront sa direction. Si le formatage SQL vous frustre, essayez-le et dites-nous ce qui manque ou ce qui pourrait fonctionner autrement.

---

## Conclusion : le formatage SQL n’est pas une cause perdue

Le formatage automatique du SQL est plus difficile que pour la plupart des langages de programmation. SQL est déclaratif, sa grammaire est complexe, le DDL ajoute sa propre couche de complexité, et PL/pgSQL est pratiquement un langage dans le langage.

Mais ce n’est pas impossible. En abordant le problème avec du respect pour la véritable grammaire de PostgreSQL (plutôt qu’avec des expressions régulières ou des analyseurs maison), on ouvre la voie à un outil capable d’unifier le formatage SQL entre équipes, projets et entreprises.

pg_procrustes n’est pas une énième tentative de formateur SQL. C’est une tentative de le faire correctement.

Plus d’informations sur [pg_procrustes.80.cz](https://pg_procrustes.80.cz) et sur [GitHub](https://github.com/heptau/pg_procrustes).
