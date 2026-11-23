---
title: "pg_regress: a ferramenta de testes para PostgreSQL que já tem instalada"
description: "Não precisa de escrever o seu próprio runner de testes SQL em bash ou PHP. O PostgreSQL tem, desde 2006, o pg_regress escrito em C: como funciona, de onde vem e como o usar no seu projeto."
locale: "pt"
categories: ["PostgreSQL", "Software Engineering"]
date: 2026-11-23
tags: ["PostgreSQL", "pg_regress", "testes", "SQL", "CI", "extensões", "IA"]
draft: false
translation_id: "2026-11-23_1"
---

Já me deparei várias vezes com a mesma situação: uma equipa precisa de executar testes SQL contra o PostgreSQL e escreve o seu próprio runner. À primeira foi um script muito simples em bash. À segunda foi escrito em PHP, depois reescrito em bash, com execução paralela dos testes e opções próprias para escolher grupos, bases de dados e ficheiros. Hoje esse segundo runner está a ser substituído, aos poucos, pelo pg_regress a sério. E tudo isto só porque ninguém sabia que o **pg_regress existe**.

E não se trata de nenhum utilitário obscuro. É a ferramenta com que se testa o próprio PostgreSQL e está no disco, ao lado do servidor. Os testes continuam a ter de ser escritos. Mas poupa-se o desenvolvimento e a manutenção da ferramenta que os executa.

## Um pouco de história

Os testes de regressão do PostgreSQL são tão antigos como o próprio projeto. Eram executados originalmente por um script de shell, `pg_regress.sh`, que chamava o `psql` e comparava a saída com o `diff`. Funcionava bem em Unix, mas no Windows não se conseguia usar sem MSYS.

Em julho de 2006, Magnus Hagander e Tom Lane **reescreveram por isso o pg_regress em C** (ciclo de desenvolvimento da versão 8.2). O comportamento ficou igual, apenas deixou de depender da shell. Desde então é um único programa binário, usado por todo o ecossistema: o núcleo do PostgreSQL, os módulos contrib e a maioria das extensões que têm testes.

## Como funciona

O princípio é banalmente simples. Tem dois diretórios:

```
sql/        ← testes: ficheiros .sql normais
expected/   ← saída esperada: ficheiros .out
```

O pg_regress executa cada ficheiro de `sql/` através do `psql`, guarda a saída em `results/` e compara-a com `expected/`. O teste passa se as saídas coincidirem. Em caso de diferença, é criado o ficheiro `regression.diffs` com um unified diff normal.

O teste é, portanto, apenas SQL. Sem asserts, sem framework:

```sql
-- sql/orders.sql
CREATE TEMP TABLE t(id int);
INSERT INTO t VALUES (1), (2);
SELECT count(*) FROM t;
```

A saída esperada é exatamente aquilo que o `psql` imprimiria. Não a tem de escrever à mão: executa o teste uma vez, verifica o resultado em `results/` com os seus próprios olhos e copia-o para `expected/`.

## A utilização mais simples

O caminho mais rápido é a instância temporária. O pg_regress arranca por si um PostgreSQL novo num diretório vazio, testa e descarta-o de seguida:

```bash
mkdir expected && touch expected/orders.out   # na primeira execução o ficheiro tem de existir

pg_regress --bindir=/usr/lib/postgresql/17/bin \
           --temp-instance=/tmp/pgtest \
           --no-locale \
           orders
```

A saída tem este aspeto:

```
# initializing database system by running initdb
# using temp instance on port 65312 with PID 31968
ok 1         - orders                                     23 ms
1..1
# All 1 tests passed.
```

Se o resultado for diferente do esperado, vê `not ok` e a diferença concreta em `regression.diffs`:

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

O código de saída é 0 em caso de sucesso, 1 quando algum teste falhou e 2 quando não foi possível executar os testes. Integra-se, por isso, no CI sem mais cola.

> **Atenção:** se para algum teste não existir ficheiro em `expected/`, a execução termina com a mensagem `Bail out!` e código de saída 2 (verificado no PostgreSQL 16 e 18). Basta criar um ficheiro vazio (`touch`); o teste «falha» então uma vez e você aprova o resultado copiando-o de `results/`.

### Sobre uma base de dados existente

Se não quiser arrancar uma instância nova (por exemplo, porque testa sobre uma base de dados já preparada, com extensões), use `--use-existing`:

```bash
createdb mytest
pg_regress --use-existing --dbname=mytest --host=localhost --user=tester orders
```

Neste modo a base de dados não é criada nem apagada, isso fica por sua conta.

## Execução paralela: schedule

É precisamente aqui que as pessoas mais vezes reinventam a roda. O paralelismo está integrado no pg_regress. Basta um ficheiro `schedule`:

```
test: setup
test: orders customers invoices
test: cleanup
```

Os testes na mesma linha são executados **em simultâneo**, as linhas são executadas sequencialmente. O número de ligações simultâneas limita-se com `--max-concurrent-tests`.

```bash
pg_regress --temp-instance=/tmp/pgtest --schedule=schedule
```

## Quando desenvolve uma extensão

Nas extensões não precisa de se preocupar com nada. O PGXS tem tudo preparado, no `Makefile` basta:

```makefile
REGRESS = setup orders customers
PGXS := $(shell pg_config --pgxs)
include $(PGXS)
```

E depois `make install && make installcheck` instala a extensão e executa os testes contra a instância em execução. A instância temporária (`make check`) o PGXS não suporta fora da árvore de código do PostgreSQL; resolve-se com `REGRESS_OPTS = --temp-instance=...` ou executando o pg_regress diretamente, como mostrado acima.

## Concorrência e locks: pg_isolation_regress

O pg_regress normal executa cada teste numa única sessão, pelo que não testa aquilo que costuma ser mais traiçoeiro nas bases de dados: **as transações concorrentes**. Para isso existe um irmão, o **`pg_isolation_regress`**. Tem a mesma interface e o mesmo `expected/`, mas em vez de ficheiros `.sql` lê ficheiros `.spec`, nos quais descreve várias sessões e a ordem dos seus passos.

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

A saída mostra exatamente o que aconteceu, incluindo o facto de a segunda sessão ter esperado por um lock:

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

Se omitir `permutation`, a ferramenta experimenta **todas as intercalações possíveis dos passos**. Os erros de concorrência, que com um script manual só apanharia por acaso, encontra-os assim de forma sistemática. Numa extensão ativa-se com a variável `ISOLATION = lost-update` no `Makefile`.

## Onde o encontrar

O ponto fraco é a distribuição. Nem o pg_regress nem o pg_isolation_regress estão no pacote de cliente habitual, fazem parte dos ficheiros de desenvolvimento (o segundo está ao lado do primeiro, em `src/test/isolation/`):

- **Debian/Ubuntu:** pacote `postgresql-server-dev-17`, caminho `/usr/lib/postgresql/17/lib/pgxs/src/test/regress/pg_regress`
- **Homebrew:** fórmula `postgresql@NN`, não `libpq`
- **Postgres.app:** `…/lib/postgresql/pgxs/src/test/regress/pg_regress`

Em geral: `$(pg_config --pkglibdir)/pgxs/src/test/regress/pg_regress`.

## Porque o usar em vez de um script próprio

- **Não desenvolve nem mantém nada.** O runner pertence ao PostgreSQL e evolui com ele. Escreve apenas os testes.
- **Paralelismo, diffs, códigos de saída e instância temporária** estão prontos e afinados em milhares de testes do próprio PostgreSQL.
- **Overhead.** O tempo total dos testes depende, claro, sobretudo da base de dados. Mas se executar centenas de testes pequenos, começa a notar-se também o arranque da linguagem de script e o lançamento de processos adicionais. Um programa nativo em C não tem esse overhead.
- **Os agentes de IA conhecem-no.** O pg_regress está bem documentado e encontra-se nos dados de treino, desde o código-fonte do PostgreSQL até milhares de extensões. O agente não precisa de estudar uma implementação proprietária que alguém escreveu há três anos e sabe qual é o aspeto de um `expected/` e de um `schedule`.

## Quando não

O pg_regress compara texto e tudo corre dentro de uma única sessão (a concorrência trata-a o já referido pg_isolation_regress). Não serve quando precisa de uma saída não determinística (tempos, OIDs, dados aleatórios); isso tem de ser contornado no resultado (`ORDER BY`, não imprimir tempos nem OIDs, `\o /dev/null` nas consultas não determinísticas). E se quiser asserts individuais do tipo `is()` / `ok()` e relatórios detalhados por teste, recorra ao **pgTAP**. As duas ferramentas complementam-se bem.

| | Script próprio | pg_regress | pgTAP |
|---|---|---|---|
| Desenvolvimento e manutenção do runner | sua | nenhuma | nenhuma |
| Execução paralela | tem de escrever | `schedule` | via `pg_prove` |
| Princípio | qualquer um | diff da saída | asserts em SQL |
| Dependências | shell/PHP / … | no PostgreSQL | extensão + Perl |
| Instância temporária | tem de escrever | `--temp-instance` | não |

## Migração a partir de um runner próprio

Se já tem um runner próprio, a passagem para o pg_regress **pode ser barata**, mas depende de como o seu se comporta. Se já trabalha com o par de um ficheiro `.sql` e `expected/*.out` e executa o `psql`, a passagem será mais simples. É preciso ter em conta que o pg_regress executa o `psql` com os switches `-a` (imprime a entrada) e `-q` e define as suas próprias variáveis `PGTZ`, `PGDATESTYLE` e outras. Se o seu runner antigo chamava um `psql` simples, as saídas vão diferir. Outro runner pode ter outro formato de saída ou outra estrutura de testes e então não escapa a mexer nos ficheiros `expected`.

Ajuda a opção `--launcher`, que permite intercalar um wrapper próprio entre o pg_regress e o `psql`. Num projeto com milhares de testes funcionou: bastaram cerca de vinte linhas de bash que removem esses switches e variáveis, e os ficheiros `expected` existentes ficaram inalterados. Não foi preciso regenerar nada. E a execução paralela, que antes era acrescentada à mão em bash, funciona agora ali graças ao `schedule`. É, porém, uma experiência, não uma garantia. Antes de começar, experimente o pg_regress primeiro numa pequena parte dos testes e veja quantas diferenças surgem na saída.

## Resumo

Antes de começar a escrever o seu próprio runner de testes SQL, abra `pg_regress --help`. Já o tem instalado, é em C, sabe paralelismo, instância temporária e códigos de saída para CI, e funciona da mesma maneira desde 2006. Os testes continua a ter de os escrever. O runner já não.
