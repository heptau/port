---
title: "pg_regress: das Testwerkzeug für PostgreSQL, das Sie schon installiert haben"
description: "Sie müssen keinen eigenen Runner für SQL-Tests in Bash oder PHP schreiben. PostgreSQL bringt seit 2006 das in C geschriebene Werkzeug pg_regress mit – wie es funktioniert, woher es stammt und wie Sie es im eigenen Projekt einsetzen."
locale: "de"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-11-23
tags: ["PostgreSQL", "pg_regress", "Testing", "SQL", "CI", "Extensions", "AI"]
draft: false
translation_id: "2026-11-23_1"
---

Eine Sache ist mir in der Praxis schon mehrfach begegnet: Ein Team muss SQL-Tests gegen PostgreSQL ausführen und schreibt sich dafür einen eigenen Runner. Beim ersten Mal war es ein sehr einfaches Bash-Skript. Beim zweiten Mal war es in PHP geschrieben, dann wurde es nach Bash umgeschrieben, samt paralleler Testausführung und eigenen Optionen zur Auswahl von Gruppen, Datenbanken und Dateien. Heute wird dieser zweite Runner schrittweise durch das echte pg_regress ersetzt. Und das alles nur, weil niemand ahnte, dass es **pg_regress gibt**.

Dabei ist es keineswegs ein obskures Hilfsprogramm. Es ist das Werkzeug, mit dem PostgreSQL selbst getestet wird, und es liegt neben dem Server auf der Platte. Tests müssen Sie nach wie vor schreiben. Sie sparen sich aber die Entwicklung und Pflege des Werkzeugs, das sie ausführt.

## Ein bisschen Geschichte

Die Regressionstests von PostgreSQL sind so alt wie das Projekt selbst. Ausgeführt wurden sie ursprünglich von dem Shell-Skript `pg_regress.sh`, das `psql` aufrief und die Ausgabe per `diff` verglich. Unter Unix funktionierte es gut, unter Windows war es ohne MSYS nicht zu gebrauchen.

Im Juli 2006 haben deshalb Magnus Hagander und Tom Lane **pg_regress in C neu geschrieben** (Entwicklungszyklus von Version 8.2). Das Verhalten blieb gleich, nur die Abhängigkeit von der Shell fiel weg. Seitdem ist es ein einzelnes eigenständiges Binärprogramm, das das ganze Ökosystem nutzt: der PostgreSQL-Kern, die contrib-Module und die meisten Extensions, die Tests haben.

## Wie es funktioniert

Das Prinzip ist denkbar simpel. Man hat zwei Verzeichnisse:

```
sql/        ← Tests: gewöhnliche .sql-Dateien
expected/   ← erwartete Ausgabe: .out-Dateien
```

pg_regress führt jede Datei aus `sql/` über `psql` aus, speichert die Ausgabe in `results/` und vergleicht sie mit `expected/`. Ein Test ist erfolgreich, wenn die Ausgaben übereinstimmen. Bei einer Abweichung entsteht die Datei `regression.diffs` mit einem gewöhnlichen Unified Diff.

Ein Test ist also nur SQL. Keine Asserts, kein Framework:

```sql
-- sql/orders.sql
CREATE TEMP TABLE t(id int);
INSERT INTO t VALUES (1), (2);
SELECT count(*) FROM t;
```

Die erwartete Ausgabe ist genau das, was `psql` ausgeben würde. Sie müssen sie nicht von Hand schreiben: Man lässt den Test einmal laufen, prüft das Ergebnis in `results/` mit eigenen Augen und kopiert es nach `expected/`.

## Die einfachste Verwendung

Der schnellste Weg ist eine temporäre Instanz. pg_regress startet selbst ein frisches PostgreSQL in einem leeren Verzeichnis, testet und verwirft es wieder:

```bash
mkdir expected && touch expected/orders.out   # beim ersten Lauf muss die Datei existieren

pg_regress --bindir=/usr/lib/postgresql/17/bin \
           --temp-instance=/tmp/pgtest \
           --no-locale \
           orders
```

Die Ausgabe sieht so aus:

```
# initializing database system by running initdb
# using temp instance on port 65312 with PID 31968
ok 1         - orders                                     23 ms
1..1
# All 1 tests passed.
```

Ist das Ergebnis anders als erwartet, sehen Sie `not ok` und den konkreten Unterschied in `regression.diffs`:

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

Der Exit-Code ist 0 bei Erfolg, 1, wenn ein Test fehlgeschlagen ist, und 2, wenn sich die Tests nicht starten ließen. In die CI lässt es sich also ohne zusätzlichen Kleber einbinden.

> **Achtung:** Gibt es für einen Test keine Datei in `expected/`, endet der Lauf mit der Meldung `Bail out!` und dem Exit-Code 2 (geprüft mit PostgreSQL 16 und 18). Es genügt, eine leere Datei anzulegen (`touch`); der Test „schlägt“ dann einmal „fehl“, und Sie segnen das Ergebnis ab, indem Sie es aus `results/` kopieren.

### Auf einer bestehenden Datenbank

Wollen Sie keine neue Instanz starten (etwa weil Sie auf einer vorbereiteten Datenbank mit Erweiterungen testen), verwenden Sie `--use-existing`:

```bash
createdb mytest
pg_regress --use-existing --dbname=mytest --host=localhost --user=tester orders
```

In diesem Modus wird die Datenbank weder angelegt noch gelöscht, das ist Ihre Sache.

## Paralleler Lauf: schedule

Genau hier erfinden die Leute am häufigsten das Rad neu. Parallelität ist in pg_regress eingebaut. Es genügt eine `schedule`-Datei:

```
test: setup
test: orders customers invoices
test: cleanup
```

Tests in einer Zeile laufen **gleichzeitig**, die Zeilen selbst werden nacheinander abgearbeitet. Die Zahl der parallelen Verbindungen begrenzen Sie mit `--max-concurrent-tests`.

```bash
pg_regress --temp-instance=/tmp/pgtest --schedule=schedule
```

## Wenn Sie eine Extension entwickeln

Bei Extensions müssen Sie sich um nichts selbst kümmern. PGXS hat alles vorbereitet, im `Makefile` genügt:

```makefile
REGRESS = setup orders customers
PGXS := $(shell pg_config --pgxs)
include $(PGXS)
```

Und dann installiert `make install && make installcheck` die Extension und führt die Tests gegen eine laufende Instanz aus. Eine temporäre Instanz (`make check`) unterstützt PGXS außerhalb des PostgreSQL-Quellbaums nicht; die richten Sie sich entweder über `REGRESS_OPTS = --temp-instance=...` ein oder indem Sie pg_regress direkt aufrufen, wie oben gezeigt.

## Nebenläufigkeit und Sperren: pg_isolation_regress

Das gewöhnliche pg_regress führt jeden Test in einer einzigen Session aus und testet daher nicht das, was in Datenbanken oft am tückischsten ist: **nebenläufige Transaktionen**. Dafür gibt es das Geschwisterwerkzeug **`pg_isolation_regress`**. Es hat dieselbe Schnittstelle und dasselbe `expected/`, liest aber statt `.sql`-Dateien `.spec`-Dateien, in denen Sie mehrere Sessions und die Reihenfolge ihrer Schritte beschreiben.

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

Die Ausgabe zeigt genau, was passiert ist, einschließlich der Tatsache, dass die zweite Session auf eine Sperre gewartet hat:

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

Lassen Sie `permutation` weg, probiert das Werkzeug **alle möglichen Verschränkungen der Schritte** durch. Nebenläufigkeitsfehler, die Sie mit einem handgeschriebenen Skript nur zufällig treffen, finden Sie so systematisch. In einer Extension schaltet man es mit der Variable `ISOLATION = lost-update` im `Makefile` ein.

## Wo man es findet

Die Schwachstelle ist die Verteilung. Weder pg_regress noch pg_isolation_regress stecken im üblichen Client-Paket, sie gehören zu den Entwicklungsdateien (das zweite liegt neben dem ersten, in `src/test/isolation/`):

- **Debian/Ubuntu:** Paket `postgresql-server-dev-17`, Pfad `/usr/lib/postgresql/17/lib/pgxs/src/test/regress/pg_regress`
- **Homebrew:** Formula `postgresql@NN`, nicht `libpq`
- **Postgres.app:** `…/lib/postgresql/pgxs/src/test/regress/pg_regress`

Allgemein: `$(pg_config --pkglibdir)/pgxs/src/test/regress/pg_regress`.

## Warum man es statt eines eigenen Skripts verwenden sollte

- **Sie entwickeln und pflegen nichts.** Der Runner gehört zu PostgreSQL und entwickelt sich mit ihm weiter. Sie schreiben nur die Tests.
- **Parallelität, Diffs, Exit-Codes und temporäre Instanz** sind fertig und an Tausenden Tests von PostgreSQL selbst erprobt.
- **Overhead.** Die Gesamtlaufzeit der Tests geht natürlich vor allem auf das Konto der Datenbank. Wenn Sie aber Hunderte kleiner Tests ausführen, machen sich auch der Start der Skriptsprache und zusätzliche Prozessstarts bemerkbar. Ein natives C-Programm hat diesen Overhead nicht.
- **KI-Agenten kennen es.** pg_regress ist gut dokumentiert und steckt in den Trainingsdaten, von den PostgreSQL-Quellen bis zu Tausenden Extensions. Ein Agent muss keine proprietäre Implementierung studieren, die vor drei Jahren jemand geschrieben hat, und weiß, wie `expected/` und `schedule` aussehen sollen.

## Wann nicht

pg_regress vergleicht Text, und alles läuft innerhalb einer einzigen Session (Nebenläufigkeit deckt das oben erwähnte pg_isolation_regress ab). Es eignet sich nicht, wenn Sie eine nichtdeterministische Ausgabe brauchen (Zeiten, OIDs, Zufallsdaten) – das muss man im Ergebnis umgehen (`ORDER BY`, keine Zeiten und OIDs ausgeben, `\o /dev/null` bei nichtdeterministischen Abfragen). Und wenn Sie einzelne Asserts wie `is()` / `ok()` und ausführliche Berichte nach den Tests wollen, greifen Sie zu **pgTAP**. Beide Werkzeuge ergänzen sich gut.

| | Eigenes Skript | pg_regress | pgTAP |
|---|---|---|---|
| Entwicklung und Pflege des Runners | Ihre | keine | keine |
| Paralleler Lauf | selbst schreiben | `schedule` | über `pg_prove` |
| Prinzip | beliebig | Diff der Ausgabe | Asserts in SQL |
| Abhängigkeiten | Shell/PHP / … | in PostgreSQL | Extension + Perl |
| Temporäre Instanz | selbst schreiben | `--temp-instance` | nein |

## Migration von einem eigenen Runner

Wenn Sie bereits einen eigenen Runner haben, **könnte** der Umstieg auf pg_regress **günstig sein**, aber das hängt davon ab, wie sich Ihrer verhält. Arbeitet er schon mit dem Paar aus `.sql`-Datei und `expected/*.out` und ruft `psql` auf, wird der Umstieg einfacher. Man muss damit rechnen, dass pg_regress `psql` mit den Schaltern `-a` (gibt die Eingabe mit aus) und `-q` startet und eigene Werte für `PGTZ`, `PGDATESTYLE` und weitere Variablen setzt. Hat Ihr alter Runner schlichtes `psql` aufgerufen, werden sich die Ausgaben unterscheiden. Ein anderer Runner hat womöglich ein anderes Ausgabeformat oder eine andere Teststruktur, und dann kommen Sie um Anpassungen der `expected`-Dateien nicht herum.

Helfen kann die Option `--launcher`, mit der sich zwischen pg_regress und `psql` ein eigener Wrapper einfügen lässt. In einem Projekt mit Tausenden Tests hat das funktioniert: Es genügten etwa zwanzig Zeilen Bash, die diese Schalter und Variablen entfernen, und die bestehenden `expected`-Dateien blieben unverändert. Es musste nichts neu generiert werden. Und die parallele Ausführung, die man vorher von Hand in Bash nachgebaut hatte, funktioniert dort jetzt dank `schedule`. Das ist aber eine einzelne Erfahrung, keine Garantie. Bevor Sie anfangen, probieren Sie pg_regress zuerst an einem kleinen Teil der Tests aus und sehen Sie nach, wie viele Unterschiede in der Ausgabe entstehen.

## Zusammenfassung

Bevor Sie anfangen, einen eigenen Runner für SQL-Tests zu schreiben, öffnen Sie `pg_regress --help`. Sie haben es schon installiert, es ist in C geschrieben, kann Parallelität, temporäre Instanz und CI-Exit-Codes und funktioniert im Kern seit 2006 unverändert. Tests müssen Sie nach wie vor schreiben. Den Runner aber nicht mehr.
