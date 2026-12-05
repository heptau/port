---
title: "pg_regress : l’outil de test de PostgreSQL que vous avez déjà installé"
description: "Inutile d’écrire votre propre lanceur de tests SQL en bash ou en PHP. Depuis 2006, PostgreSQL fournit pg_regress, un outil de test écrit en C. Voici comment il fonctionne, d’où il vient et comment l’utiliser dans votre propre projet."
locale: "fr"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-11-23
tags: ["PostgreSQL", "pg_regress", "tests", "SQL", "CI", "extensions", "IA"]
draft: false
translation_id: "2026-11-23_1"
---

Je suis tombé plusieurs fois sur la même situation en pratique : une équipe doit exécuter des tests SQL contre PostgreSQL, alors elle écrit son propre lanceur. La première fois, c’était un script bash très simple. La deuxième fois, il était écrit en PHP, puis réécrit en bash, avec exécution parallèle des tests et des options maison pour choisir des groupes, des bases de données et des fichiers. Aujourd’hui, ce deuxième lanceur est peu à peu remplacé par le vrai pg_regress. Et tout cela uniquement parce que personne ne savait que **pg_regress existe**.

Ce n’est pas non plus un utilitaire obscur. C’est l’outil utilisé pour tester PostgreSQL lui-même, et il se trouve sur votre disque, à côté du serveur. Il faut toujours écrire les tests. Mais vous vous épargnez le travail de développement et de maintenance de l’outil qui les exécute.

## Un peu d’histoire

Les tests de régression de PostgreSQL sont aussi vieux que le projet lui-même. Ils étaient à l’origine lancés par un script shell, `pg_regress.sh`, qui appelait `psql` et comparait la sortie avec `diff`. Cela fonctionnait bien sous Unix, mais sous Windows, c’était inutilisable sans MSYS.

C’est pourquoi, en juillet 2006, Magnus Hagander et Tom Lane ont **réécrit pg_regress en C** (pendant le cycle de développement de la 8.2). Le comportement est resté le même ; il a simplement cessé de dépendre d’un shell. Depuis, c’est un binaire autonome unique, utilisé par tout l’écosystème : le cœur de PostgreSQL, les modules contrib et la plupart des extensions qui ont des tests.

## Comment ça marche

Le principe est d’une simplicité désarmante. On a deux répertoires :

```
sql/        ← tests : de simples fichiers .sql
expected/   ← sortie attendue : fichiers .out
```

pg_regress exécute chaque fichier de `sql/` via `psql`, enregistre la sortie dans `results/` et la compare avec `expected/`. Un test réussit si les sorties correspondent. Sinon, vous obtenez un fichier `regression.diffs` contenant un diff unifié ordinaire.

Un test n’est donc que du SQL. Pas d’assertions, pas de framework :

```sql
-- sql/orders.sql
CREATE TEMP TABLE t(id int);
INSERT INTO t VALUES (1), (2);
SELECT count(*) FROM t;
```

La sortie attendue est exactement ce que `psql` afficherait. Inutile de l’écrire à la main : lancez le test une première fois, vérifiez le résultat dans `results/` à l’œil et copiez-le dans `expected/`.

## L’usage le plus simple

Le chemin le plus rapide passe par une instance temporaire. pg_regress démarre de lui-même un PostgreSQL tout neuf dans un répertoire vide, exécute les tests, puis le jette :

```bash
mkdir expected && touch expected/orders.out   # le fichier doit exister dès la première exécution

pg_regress --bindir=/usr/lib/postgresql/17/bin \
           --temp-instance=/tmp/pgtest \
           --no-locale \
           orders
```

La sortie ressemble à ceci :

```
# initializing database system by running initdb
# using temp instance on port 65312 with PID 31968
ok 1         - orders                                     23 ms
1..1
# All 1 tests passed.
```

Si le résultat n’est pas celui que vous attendiez, vous verrez `not ok` et la différence exacte dans `regression.diffs` :

```diff
diff -U3 expected/orders.out results/orders.out
--- expected/orders.out
+++ results/orders.out
@@ -3,6 +3,6 @@
 SELECT count(*) FROM t;
  count 
 -------
-     3
+     2
 (1 row)
```

Le code de sortie est 0 en cas de succès, 1 quand un test échoue et 2 quand les tests n’ont pas pu être exécutés du tout. Il s’intègre donc à la CI sans colle supplémentaire.

> **Attention :** si un test n’a pas de fichier dans `expected/`, l’exécution se termine par un message `Bail out!` et le code de sortie 2 (vérifié sur PostgreSQL 16 et 18). Créez simplement un fichier vide (`touch`) ; le test « échoue » alors une fois, et vous validez le résultat en le copiant depuis `results/`.

### Contre une base de données existante

Si vous ne voulez pas démarrer une nouvelle instance (par exemple parce que vous testez contre une base préparée avec des extensions), utilisez `--use-existing` :

```bash
createdb mytest
pg_regress --use-existing --dbname=mytest --host=localhost --user=tester orders
```

Dans ce mode, la base n’est ni créée ni supprimée ; c’est à vous de le faire.

## Exécutions parallèles : le schedule

C’est là que l’on réinvente le plus souvent la roue. Le parallélisme est intégré à pg_regress. Il suffit d’un fichier `schedule` :

```
test: setup
test: orders customers invoices
test: cleanup
```

Les tests d’une même ligne s’exécutent **simultanément**, tandis que les lignes s’exécutent l’une après l’autre. On peut limiter le nombre de connexions simultanées avec `--max-concurrent-tests`.

```bash
pg_regress --temp-instance=/tmp/pgtest --schedule=schedule
```

## Quand on développe une extension

Avec une extension, on n’a à s’occuper de rien. PGXS a tout prévu ; dans le `Makefile`, il suffit de :

```makefile
REGRESS = setup orders customers
PGXS := $(shell pg_config --pgxs)
include $(PGXS)
```

Ensuite, `make install && make installcheck` installe l’extension et exécute les tests contre une instance en cours d’exécution. PGXS ne prend pas en charge une instance temporaire (`make check`) en dehors de l’arborescence des sources de PostgreSQL ; on y pourvoit soit avec `REGRESS_OPTS = --temp-instance=...`, soit en lançant directement pg_regress, comme indiqué plus haut.

## Concurrence et verrous : pg_isolation_regress

Le pg_regress simple exécute chaque test dans une seule session, il ne teste donc pas ce qui est souvent la partie la plus traîtresse des bases de données : les **transactions concurrentes**. Pour cela, il existe un frère, **`pg_isolation_regress`**. Il a la même interface et le même `expected/`, mais au lieu de fichiers `.sql`, il lit des fichiers `.spec`, dans lesquels on décrit plusieurs sessions et l’ordre de leurs étapes.

```
# specs/lost-update.spec
setup    { CREATE TABLE acc (id int PRIMARY KEY, bal int); INSERT INTO acc VALUES (1, 100); }
teardown { DROP TABLE acc; }

session s1
setup    { BEGIN ISOLATION LEVEL READ COMMITTED; }
step r1  { SELECT bal FROM acc WHERE id = 1; }
step w1  { UPDATE acc SET bal = bal - 10 WHERE id = 1; }
step c1  { COMMIT; }

session s2
setup    { BEGIN ISOLATION LEVEL READ COMMITTED; }
step w2  { UPDATE acc SET bal = bal - 20 WHERE id = 1; }
step c2  { COMMIT; }
step r2  { SELECT bal FROM acc WHERE id = 1; }

permutation r1 w1 w2 c1 c2 r2
```

La sortie montre exactement ce qui s’est passé, y compris le fait que la deuxième session a attendu un verrou :

```
Parsed test spec with 2 sessions

starting permutation: r1 w1 w2 c1 c2 r2
step r1: SELECT bal FROM acc WHERE id = 1;
bal
---
100
(1 row)

step w1: UPDATE acc SET bal = bal - 10 WHERE id = 1;
step w2: UPDATE acc SET bal = bal - 20 WHERE id = 1; <waiting ...>
step c1: COMMIT;
step w2: <... completed>
step c2: COMMIT;
step r2: SELECT bal FROM acc WHERE id = 1;
bal
---
 70
(1 row)
```

Si l’on omet `permutation`, l’outil essaie **chaque entrelacement possible des étapes**. Les bogues de concurrence qu’un script écrit à la main ne détecterait que par chance peuvent être trouvés systématiquement. Dans une extension, on l’active avec la variable `ISOLATION = lost-update` dans le `Makefile`.

## Où le trouver

Le point faible est la distribution. Ni pg_regress ni pg_isolation_regress ne se trouvent dans le paquet client habituel ; ils font partie des fichiers de développement (le second se trouve à côté du premier, dans `src/test/isolation/`) :

- **Debian/Ubuntu :** paquet `postgresql-server-dev-17`, chemin `/usr/lib/postgresql/17/lib/pgxs/src/test/regress/pg_regress`
- **Homebrew :** formule `postgresql@NN`, pas `libpq`
- **Postgres.app :** `…/lib/postgresql/pgxs/src/test/regress/pg_regress`

En général : `$(pg_config --pkglibdir)/pgxs/src/test/regress/pg_regress`.

## Pourquoi l’utiliser plutôt que son propre script

- **Vous ne développez ni ne maintenez rien.** Le lanceur appartient à PostgreSQL et évolue avec lui. Vous n’écrivez que les tests.
- **Le parallélisme, les diffs, les codes de sortie et l’instance temporaire** sont faits et éprouvés sur les milliers de tests de PostgreSQL lui-même.
- **La surcharge.** Le temps total des tests dépend bien sûr surtout de la base de données. Mais si vous lancez des centaines de petits tests, le démarrage d’un langage de script et la création de processus supplémentaires commencent à se voir. Un programme C natif n’a pas cette surcharge.
- **Les agents IA le connaissent.** pg_regress est bien documenté et figure dans les données d’entraînement, des sources de PostgreSQL à des milliers d’extensions. Un agent n’a pas à étudier une implémentation propriétaire écrite par quelqu’un il y a trois ans, et il sait à quoi doivent ressembler `expected/` et `schedule`.

## Quand ne pas l’utiliser

pg_regress compare du texte, et tout s’exécute dans une seule session (la concurrence est gérée par le pg_isolation_regress mentionné plus haut). Il n’est pas adapté quand on a besoin d’une sortie non déterministe (durées, OID, données aléatoires) ; il faut alors contourner cela dans les résultats (`ORDER BY`, ne pas afficher les durées et les OID, `\o /dev/null` pour les requêtes non déterministes). Et si l’on veut des assertions individuelles comme `is()` / `ok()` et des rapports détaillés par test, mieux vaut se tourner vers **pgTAP**. Les deux outils se complètent bien.

| | Script maison | pg_regress | pgTAP |
|---|---|---|---|
| Développement et maintenance du lanceur | les vôtres | aucun | aucun |
| Exécutions parallèles | à écrire soi-même | `schedule` | via `pg_prove` |
| Principe | n’importe lequel | diff de la sortie | assertions en SQL |
| Dépendances | shell/PHP / … | dans PostgreSQL | extension + Perl |
| Instance temporaire | à écrire soi-même | `--temp-instance` | non |

## Migrer depuis un lanceur maison

Si vous avez déjà votre propre lanceur, passer à pg_regress **peut coûter peu**, mais cela dépend de la façon dont le vôtre se comporte. S’il fonctionne déjà avec des paires de fichiers `.sql` et `expected/*.out` et exécute `psql`, le passage sera plus facile. Gardez à l’esprit que pg_regress lance `psql` avec les options `-a` (écho de l’entrée) et `-q` et définit ses propres variables `PGTZ`, `PGDATESTYLE` et d’autres. Si votre ancien lanceur appelait un `psql` simple, les sorties seront différentes. Un autre lanceur peut avoir un format de sortie ou une structure de tests différents, et vous n’échapperez alors pas à la modification des fichiers `expected`.

L’option `--launcher` aide ici, car elle permet d’insérer votre propre enveloppe entre pg_regress et `psql`. Dans un projet comptant des milliers de tests, cela a fonctionné : une vingtaine de lignes de bash qui retirent ces options et ces variables ont suffi, et les fichiers `expected` existants sont restés inchangés. Rien n’a dû être régénéré. Et l’exécution parallèle qui était auparavant codée à la main en bash fonctionne désormais là-bas grâce à `schedule`. Ce n’est toutefois qu’une expérience, pas une garantie. Avant de vous lancer, essayez d’abord pg_regress sur une petite partie de vos tests et regardez combien de différences de sortie apparaissent.

## En résumé

Avant de vous mettre à écrire votre propre lanceur de tests SQL, ouvrez `pg_regress --help`. Vous l’avez déjà installé, il est écrit en C, il gère le parallélisme, l’instance temporaire et les codes de sortie pour la CI, et il fonctionne de la même façon depuis 2006. Il faut toujours écrire les tests. Mais vous n’avez plus à écrire le lanceur.
