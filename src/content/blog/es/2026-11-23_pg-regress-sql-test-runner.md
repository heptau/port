---
title: "pg_regress: la herramienta de pruebas para PostgreSQL que ya tiene instalada"
description: "No hace falta escribir un runner propio de pruebas SQL en bash o PHP. Desde 2006, PostgreSQL incluye pg_regress, escrito en C: cómo funciona, de dónde viene y cómo usarlo en un proyecto propio."
locale: "es"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-11-23
tags: ["PostgreSQL", "pg_regress", "testing", "SQL", "CI", "extensiones", "IA"]
draft: false
translation_id: "2026-11-23_1"
---

Me he topado ya varias veces con lo mismo en la práctica: un equipo necesita ejecutar pruebas SQL contra PostgreSQL y se escribe su propio runner. La primera vez fue un script muy sencillo en bash. La segunda estaba escrito en PHP, luego se reescribió en bash, con ejecución paralela de pruebas y opciones propias para elegir grupos, bases de datos y archivos. Hoy ese segundo runner se está sustituyendo poco a poco por el pg_regress de verdad. Y todo por una sola razón: nadie sabía que **pg_regress existe**.

Y no es una utilidad oscura. Es la herramienta con la que se prueba el propio PostgreSQL, y la tiene en disco junto al servidor. Las pruebas hay que seguir escribiéndolas, claro. Pero se ahorra el desarrollo y el mantenimiento de la herramienta que las ejecuta.

## Un poco de historia

Las pruebas de regresión de PostgreSQL son tan antiguas como el propio proyecto. Al principio las ejecutaba un script de shell, `pg_regress.sh`, que llamaba a `psql` y comparaba la salida con `diff`. Funcionaba bien en Unix, pero en Windows no se podía usar sin MSYS.

Por eso, en julio de 2006, Magnus Hagander y Tom Lane **reescribieron pg_regress en C** (ciclo de desarrollo de la versión 8.2). El comportamiento se mantuvo, solo que dejó de depender del shell. Desde entonces es un único programa binario independiente que usa todo el ecosistema: el núcleo de PostgreSQL, los módulos contrib y la mayoría de las extensiones que tienen pruebas.

## Cómo funciona

El principio es trivialmente sencillo. Hay dos directorios:

```
sql/        ← pruebas: archivos .sql normales
expected/   ← salida esperada: archivos .out
```

pg_regress ejecuta cada archivo de `sql/` a través de `psql`, guarda la salida en `results/` y la compara con `expected/`. La prueba es correcta si las salidas coinciden. Si hay diferencias, se crea el archivo `regression.diffs` con un diff unificado normal.

Así que una prueba es solo SQL. Sin asserts, sin framework:

```sql
-- sql/orders.sql
CREATE TEMP TABLE t(id int);
INSERT INTO t VALUES (1), (2);
SELECT count(*) FROM t;
```

La salida esperada es exactamente lo que imprimiría `psql`. No hace falta escribirla a mano: se ejecuta la prueba una vez, se revisa el resultado de `results/` a ojo y se copia a `expected/`.

## El uso más sencillo

El camino más rápido es una instancia temporal. pg_regress arranca por sí mismo un PostgreSQL nuevo en un directorio vacío, hace las pruebas y lo descarta:

```bash
mkdir expected && touch expected/orders.out   # en la primera ejecución el archivo debe existir

pg_regress --bindir=/usr/lib/postgresql/17/bin \
           --temp-instance=/tmp/pgtest \
           --no-locale \
           orders
```

La salida tiene este aspecto:

```
# initializing database system by running initdb
# using temp instance on port 65312 with PID 31968
ok 1         - orders                                     23 ms
1..1
# All 1 tests passed.
```

Si el resultado es distinto del esperado, verá `not ok` y la diferencia concreta en `regression.diffs`:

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

El código de salida es 0 si todo va bien, 1 si alguna prueba falla y 2 si no se pudieron ejecutar las pruebas. Por tanto, se integra en CI sin ningún pegamento adicional.

> **Atención:** si para alguna prueba no existe el archivo en `expected/`, la ejecución termina con el mensaje `Bail out!` y código de salida 2 (comprobado en PostgreSQL 16 y 18). Basta con crear un archivo vacío (`touch`); la prueba «falla» una vez y usted aprueba el resultado copiándolo desde `results/`.

### Sobre una base de datos existente

Si no quiere arrancar una instancia nueva (por ejemplo, porque prueba sobre una base de datos ya preparada con extensiones), use `--use-existing`:

```bash
createdb mytest
pg_regress --use-existing --dbname=mytest --host=localhost --user=tester orders
```

En este modo la base de datos no se crea ni se elimina; de eso se encarga usted.

## Ejecución en paralelo: schedule

Aquí es donde más a menudo se reinventa la rueda. El paralelismo viene integrado en pg_regress. Basta con un archivo `schedule`:

```
test: setup
test: orders customers invoices
test: cleanup
```

Las pruebas de una misma línea se ejecutan **a la vez**, y las líneas se ejecutan de forma secuencial. El número de conexiones simultáneas se limita con `--max-concurrent-tests`.

```bash
pg_regress --temp-instance=/tmp/pgtest --schedule=schedule
```

## Cuando desarrolla una extensión

Con las extensiones no tiene que preocuparse de nada. PGXS lo tiene todo preparado; en el `Makefile` basta con:

```makefile
REGRESS = setup orders customers
PGXS := $(shell pg_config --pgxs)
include $(PGXS)
```

Y después `make install && make installcheck` instala la extensión y ejecuta las pruebas contra una instancia en marcha. PGXS no admite la instancia temporal (`make check`) fuera del árbol de código fuente de PostgreSQL; eso se resuelve con `REGRESS_OPTS = --temp-instance=...` o ejecutando pg_regress directamente, como se mostró arriba.

## Concurrencia y bloqueos: pg_isolation_regress

El pg_regress normal ejecuta cada prueba en una sola sesión, así que no prueba lo que suele ser más traicionero en las bases de datos: las **transacciones concurrentes**. Para eso existe su hermano **`pg_isolation_regress`**. Tiene la misma interfaz y el mismo `expected/`, pero en lugar de archivos `.sql` lee archivos `.spec`, en los que se describen varias sesiones y el orden de sus pasos.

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

La salida muestra con exactitud lo que ocurrió, incluido que la segunda sesión esperó un bloqueo:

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

Si omite `permutation`, la herramienta prueba **todos los entrelazados posibles de los pasos**. Así encuentra de forma sistemática errores de concurrencia que con un script manual solo detectaría por casualidad. En una extensión se activa con la variable `ISOLATION = lost-update` en el `Makefile`.

## Dónde encontrarlo

El punto débil es la distribución. Ni pg_regress ni pg_isolation_regress vienen en el paquete de cliente habitual; forman parte de los archivos de desarrollo (el segundo está junto al primero, en `src/test/isolation/`):

- **Debian/Ubuntu:** paquete `postgresql-server-dev-17`, ruta `/usr/lib/postgresql/17/lib/pgxs/src/test/regress/pg_regress`
- **Homebrew:** fórmula `postgresql@NN`, no `libpq`
- **Postgres.app:** `…/lib/postgresql/pgxs/src/test/regress/pg_regress`

En general: `$(pg_config --pkglibdir)/pgxs/src/test/regress/pg_regress`.

## Por qué usarlo en lugar de un script propio

- **No desarrolla ni mantiene nada.** El runner pertenece a PostgreSQL y evoluciona con él. Usted solo escribe las pruebas.
- **Paralelismo, diffs, códigos de salida e instancia temporal** ya están hechos y depurados con miles de pruebas del propio PostgreSQL.
- **Sobrecarga.** El tiempo total de las pruebas depende, por supuesto, sobre todo de la base de datos. Pero si ejecuta cientos de pruebas pequeñas, empieza a notarse también el arranque del lenguaje de scripting y el lanzamiento de procesos adicionales. Un programa nativo en C no tiene esa sobrecarga.
- **Los agentes de IA lo conocen.** pg_regress está bien documentado y aparece en los datos de entrenamiento, desde el código fuente de PostgreSQL hasta miles de extensiones. El agente no tiene que estudiar una implementación propietaria que alguien escribió hace tres años, y sabe cómo deben ser `expected/` y `schedule`.

## Cuándo no

pg_regress compara texto y todo se ejecuta dentro de una sola sesión (la concurrencia la resuelve el pg_isolation_regress mencionado antes). No es adecuado cuando necesita una salida no determinista (tiempos, OID, datos aleatorios); eso hay que sortearlo en el resultado (`ORDER BY`, no imprimir tiempos ni OID, `\o /dev/null` en las consultas no deterministas). Y si quiere asserts individuales del tipo `is()` / `ok()` e informes detallados tras las pruebas, recurra a **pgTAP**. Las dos herramientas se complementan bien.

| | Script propio | pg_regress | pgTAP |
|---|---|---|---|
| Desarrollo y mantenimiento del runner | suyo | ninguno | ninguno |
| Ejecución en paralelo | hay que escribirla | `schedule` | mediante `pg_prove` |
| Principio | cualquiera | diff de la salida | asserts en SQL |
| Dependencias | shell/PHP / … | en PostgreSQL | extensión + Perl |
| Instancia temporal | hay que escribirla | `--temp-instance` | no |

## Migración desde un runner propio

Si ya tiene un runner propio, el paso a pg_regress **podría ser barato**, pero depende de cómo se comporte el suyo. Si ya trabaja con el par de un archivo `.sql` y `expected/*.out` y ejecuta `psql`, la transición será más sencilla. Hay que tener en cuenta que pg_regress lanza `psql` con los parámetros `-a` (imprime la entrada) y `-q`, y establece sus propios `PGTZ`, `PGDATESTYLE` y otras variables. Si su antiguo runner llamaba a un `psql` simple, las salidas serán distintas. Otro runner puede tener otro formato de salida u otra estructura de pruebas, y entonces no se evitará tocar los archivos `expected`.

Ayuda la opción `--launcher`, que permite intercalar un envoltorio propio entre pg_regress y `psql`. En un proyecto con miles de pruebas funcionó: bastaron unas veinte líneas de bash que eliminan esos parámetros y variables, y los archivos `expected` existentes se quedaron sin cambios. No hubo que regenerar nada. Y la ejecución en paralelo, que antes se añadía a mano en bash, ahora funciona allí gracias a `schedule`. Pero es una experiencia, no una garantía. Antes de empezar, pruebe pg_regress con una parte pequeña de las pruebas y vea cuántas diferencias aparecen en la salida.

## Resumen

Antes de ponerse a escribir un runner propio de pruebas SQL, abra `pg_regress --help`. Ya lo tiene instalado, está en C, ofrece paralelismo, instancia temporal y códigos de salida para CI, y funciona igual desde 2006. Las pruebas hay que seguir escribiéndolas. El runner, ya no.
