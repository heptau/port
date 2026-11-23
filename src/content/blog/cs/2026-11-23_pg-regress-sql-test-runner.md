---
title: "pg_regress: testovací nástroj pro PostgreSQL, který už máte nainstalovaný"
description: "Nemusíte psát vlastní runner SQL testů v bashi nebo PHP. PostgreSQL má od roku 2006 v C napsaný nástroj pg_regress – jak funguje, odkud pochází a jak ho použít na vlastním projektu."
locale: "cs"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-11-23
tags: ["PostgreSQL", "pg_regress", "testing", "SQL", "CI", "extensions", "AI"]
draft: false
translation_id: "2026-11-23_1"
---

S jednou věcí jsem se v praxi setkal už několikrát: tým potřebuje spouštět SQL testy proti PostgreSQL, a tak si napíše vlastní runner. Poprvé to byl velmi jednoduchý skript v bashi. Podruhé to bylo napsané v PHP, pak se to přepsalo do bashe, včetně paralelního spouštění testů a vlastních voleb pro výběr skupin, databází a souborů. Dnes se ten druhý runner postupně nahrazuje skutečným pg_regress. A všechno jen proto, že nikdo netušil, že **pg_regress existuje**.

Přitom se nejedná o žádnou obskurní utilitu. Je to nástroj, kterým se testuje samotný PostgreSQL, a máte ho na disku vedle serveru. Testy je pořád potřeba psát. Ušetříte si ale vývoj a údržbu nástroje, který je spouští.

## Trocha historie

Regresní testy PostgreSQL jsou staré jako samotný projekt. Spouštěl je původně shellový skript `pg_regress.sh`, který volal `psql` a porovnával výstup přes `diff`. Dobře fungoval na Unixu, jenže na Windows se bez MSYS nedal použít.

V červenci 2006 proto Magnus Hagander a Tom Lane **přepsali pg_regress do C** (vývojový cyklus verze 8.2). Chování zůstalo stejné, jen přestal záviset na shellu. Od té doby je to jeden samostatný binární program, který používá celý ekosystém: jádro PostgreSQL, contrib moduly i většina extensions, které mají testy.

## Jak to funguje

Princip je banálně jednoduchý. Máte dva adresáře:

```
sql/        ← testy: obyčejné .sql soubory
expected/   ← očekávaný výstup: .out soubory
```

pg_regress každý soubor z `sql/` pustí přes `psql`, výstup uloží do `results/` a porovná ho s `expected/`. Test je úspěšný, pokud se výstupy shodují. Při rozdílu vznikne soubor `regression.diffs` s běžným unified diffem.

Test je tedy jen SQL. Žádné asserty, žádný framework:

```sql
-- sql/orders.sql
CREATE TEMP TABLE t(id int);
INSERT INTO t VALUES (1), (2);
SELECT count(*) FROM t;
```

Očekávaný výstup je přesně to, co by vypsal `psql`. Nemusíte ho psát ručně: test jednou pustíte, výsledek v `results/` zkontrolujete očima a zkopírujete do `expected/`.

## Nejjednodušší použití

Nejrychlejší cesta je dočasná instance. pg_regress si sám spustí čerstvý PostgreSQL v prázdném adresáři, otestuje a zase ho zahodí:

```bash
mkdir expected && touch expected/orders.out   # při prvním běhu musí soubor existovat

pg_regress --bindir=/usr/lib/postgresql/17/bin \
           --temp-instance=/tmp/pgtest \
           --no-locale \
           orders
```

Výstup vypadá takto:

```
# initializing database system by running initdb
# using temp instance on port 65312 with PID 31968
ok 1         - orders                                     23 ms
1..1
# All 1 tests passed.
```

Pokud je výsledek jiný, než jste čekali, uvidíte `not ok` a konkrétní rozdíl v `regression.diffs`:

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

Exit kód je 0 při úspěchu, 1 když některý test selhal a 2 když se testy nepodařilo spustit. Do CI se tedy zapojí bez dalšího lepidla.

> **Pozor:** Pokud pro nějaký test neexistuje soubor v `expected/`, běh skončí hláškou `Bail out!` a exit kódem 2 (ověřeno na PostgreSQL 16 i 18). Stačí vytvořit prázdný soubor (`touch`), test pak jednou „selže“ a vy výsledek schválíte zkopírováním z `results/`.

### Nad existující databází

Nechcete-li startovat novou instanci (třeba proto, že testujete nad připravenou databází s rozšířeními), použijte `--use-existing`:

```bash
createdb mytest
pg_regress --use-existing --dbname=mytest --host=localhost --user=tester orders
```

Databáze se v tomto režimu nevytváří ani nemaže, to je na vás.

## Paralelní běh: schedule

Právě tady lidé nejčastěji znovu vynalézají kolo. Paralelismus je v pg_regress vestavěný. Stačí soubor `schedule`:

```
test: setup
test: orders customers invoices
test: cleanup
```

Testy na jednom řádku se spustí **současně**, řádky se vykonávají postupně. Počet souběžných spojení omezíte přes `--max-concurrent-tests`.

```bash
pg_regress --temp-instance=/tmp/pgtest --schedule=schedule
```

## Když vyvíjíte extension

U extension se nemusíte o nic starat sami. PGXS má všechno připravené, v `Makefile` stačí:

```makefile
REGRESS = setup orders customers
PGXS := $(shell pg_config --pgxs)
include $(PGXS)
```

A pak `make install && make installcheck` nainstaluje extension a spustí testy proti běžící instanci. Dočasnou instanci (`make check`) PGXS mimo zdrojový strom PostgreSQL nepodporuje, to si zařídíte buď přes `REGRESS_OPTS = --temp-instance=...`, nebo spuštěním pg_regress přímo, jak je ukázáno výše.

## Souběh a zámky: pg_isolation_regress

Obyčejný pg_regress pouští každý test v jedné session, takže neotestuje to, co bývá v databázích nejzrádnější: **souběžné transakce**. Na to existuje sourozenec **`pg_isolation_regress`**. Má stejné rozhraní a stejné `expected/`, ale místo `.sql` souborů čte `.spec` soubory, ve kterých popíšete několik session a pořadí jejich kroků.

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

Výstup přesně ukazuje, co se stalo, včetně toho, že druhá session čekala na zámek:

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

Pokud `permutation` vynecháte, nástroj vyzkouší **všechna možná prokládání kroků**. Souběžné chyby, které ručním skriptem trefíte jen náhodou, tak najdete systematicky. V extension se zapíná proměnnou `ISOLATION = lost-update` v `Makefile`.

## Kde ho najít

Slabé místo je distribuce. pg_regress ani pg_isolation_regress nejsou v běžném klientském balíčku, jsou součástí vývojových souborů (druhý leží vedle prvního, v `src/test/isolation/`):

- **Debian/Ubuntu:** balíček `postgresql-server-dev-17`, cesta `/usr/lib/postgresql/17/lib/pgxs/src/test/regress/pg_regress`
- **Homebrew:** formule `postgresql@NN`, ne `libpq`
- **Postgres.app:** `…/lib/postgresql/pgxs/src/test/regress/pg_regress`

Obecně: `$(pg_config --pkglibdir)/pgxs/src/test/regress/pg_regress`.

## Proč ho používat místo vlastního skriptu

- **Nic nevyvíjíte ani neudržujete.** Runner patří do PostgreSQL a vyvíjí se s ním. Napíšete jen testy.
- **Paralelismus, diffy, exit kódy a dočasná instance** jsou hotové a odladěné na tisících testů samotného PostgreSQL.
- **Režie.** Celkový čas testů je samozřejmě hlavně na databázi. Ale pokud spouštíte stovky malých testů, začíná se projevovat i startup skriptovacího jazyka a spouštění procesů navíc. Nativní program v C tu režii nemá.
- **Znají ho AI agenti.** pg_regress je dobře zdokumentovaný a leží v tréninkových datech od zdrojáků PostgreSQL po tisíce extensions. Agent nemusí studovat proprietární implementaci, kterou někdo napsal před třemi lety, a ví, jak má vypadat `expected/` i `schedule`.

## Kdy ne

pg_regress porovnává text a vše běží v rámci jedné session (souběh řeší výše zmíněný pg_isolation_regress). Nehodí se, když potřebujete výstup nedeterministický (časy, OID, náhodná data) – to se musí ve výsledku obejít (`ORDER BY`, nevypisovat časy a OID, `\o /dev/null` u nedeterministických dotazů). A pokud chcete jednotlivé aserty typu `is()` / `ok()` a podrobné reporty po testech, sáhněte po **pgTAP**. Oba nástroje se dobře doplňují.

| | Vlastní skript | pg_regress | pgTAP |
|---|---|---|---|
| Vývoj a údržba runneru | vaše | žádná | žádná |
| Paralelní běh | musíte napsat | `schedule` | přes `pg_prove` |
| Princip | cokoli | diff výstupu | aserty v SQL |
| Závislosti | shell/PHP / … | v PostgreSQL | extension + Perl |
| Dočasná instance | musíte napsat | `--temp-instance` | ne |

## Migrace z vlastního runneru

Pokud už vlastní runner máte, přechod na pg_regress **by mohl být levný**, ale záleží na tom, jak se ten váš chová. Jestli už pracuje s dvojicí `.sql` soubor a `expected/*.out` a spouští `psql`, bude přechod jednodušší. Je třeba počítat s tím, že pg_regress pouští `psql` s přepínači `-a` (vypisuje vstup) a `-q` a nastavuje si vlastní `PGTZ`, `PGDATESTYLE` a další proměnné. Pokud váš starý runner volal prostý `psql`, výstupy se budou lišit. Jiný runner může mít jiný formát výstupu nebo jinou strukturu testů a pak se bez úprav `expected` souborů neobejdete.

Pomůže volba `--launcher`, která umožní vložit mezi pg_regress a `psql` vlastní obal. V jednom projektu s tisíci testy to vyšlo: stačilo asi dvacet řádků bashe, který tyto přepínače a proměnné odstraní, a stávající `expected` soubory zůstaly beze změny. Nemuselo se přegenerovat nic. A paralelní spouštění, které se předtím ručně dopisovalo do bashe, tam teď funguje díky `schedule`. Je to ale jedna zkušenost, ne záruka. Než začnete, vyzkoušejte pg_regress nejdřív na malé části testů a podívejte se, kolik rozdílů ve výstupu vznikne.

## Shrnutí

Než začnete psát vlastní runner SQL testů, otevřete `pg_regress --help`. Máte ho už nainstalovaný, je v C, umí paralelismus, dočasnou instanci i CI exit kódy a funguje stejně už od roku 2006. Testy psát musíte pořád. Runner už ale psát nemusíte.
