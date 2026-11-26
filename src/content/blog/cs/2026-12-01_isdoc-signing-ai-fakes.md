---
title: "Faktura, které už nejde věřit: proč podepisovat ISDOC a jak si s tím pomoct v prohlížeči"
description: "AI dnes během chvíle věrohodně zfalšuje skoro cokoli, včetně faktury. Elektronický podpis ISDOC je odpověď, která existuje už roky. Vyprávění o tom, jak vznikl prohlížeč a podepisovač ISDOC isdoc.80.cz."
locale: "cs"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "elektronická fakturace", "elektronický podpis", "XMLDSig", "PWA", "AI", "open source"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Ještě před pár lety platilo, že když vám přišla faktura jako PDF, bylo víc než pravděpodobné, že je pravá. Zfalšovat ji sice šlo, ale chtělo to chvíli času, trochu šikovnosti a vlastně i důvod. Dnes stačí nahrát původní fakturu do nějakého AI nástroje, napsat „změň číslo účtu a částku“ a za pár vteřin máte dokument, který vypadá úplně stejně: stejné písmo, stejné logo, stejné zarovnání. Nikdo, ani účetní, ani banka, ani vy, to očima nepozná.

Nemluvím jen o fakturách. Dnes nejde věřit pořádně ničemu, co přichází jako obraz: fotce, skenu, screenshotu ani PDF. Hlas už se dá naklonovat z několika vteřin nahrávky a videohovor taky není úplně bezpečný. Pro faktury je to zvlášť nepříjemné, protože za nimi stojí peníze. Podvod, kdy někdo podvrhne změněné číslo účtu dodavatele, existoval i bez AI. Teď je ale levný, rychlý a dokonale přesvědčivý.

Dobrá zpráva je, že odpověď na tohle existuje a máme ji v Česku už dlouho. Jen se moc nepoužívá.

## Elektronizace všude, kde to jde

Jsem velký fanda elektronizace. Všude, kde se dá nahradit papír, přepisování a „ruční kontrola“ strojově čitelnými daty, jsem pro. A fakturace byla jedním z míst, na které jsem se těšil nejvíc. Faktura je totiž v podstatě strukturovaný záznam: dodavatel, odběratel, položky, sazby DPH, částky, způsob platby. Posílat to jako obrázek, který pak někdo (nebo OCR) znovu ručně přepisuje do účetnictví, je zbytečný kolotoč. Chyby vznikají pokaždé, když se informace přepisuje.

Takže když se objevil standard **ISDOC**, byl jsem nadšený. ISDOC je český standard pro elektronickou fakturaci, v podstatě XML soubor, který obsahuje všechna data faktury strojově čitelně. Vznikl pod záštitou [ICT Unie](https://ictu.cz) (dříve SPIS) a od roku 2021 ho spravuje Ministerstvo vnitra. Stojí na XML schématech, takže se dá automaticky ověřit, jestli je dokument správně sestavený. Existuje i varianta **ISDOCX**, což je archiv, do kterého se k faktuře přibalí třeba PDF nebo jiné přílohy.

## Jak jsem ISDOC potkal v UOL

Když ISDOC vznikl, pracoval jsem v [UOL](https://www.uol.cz), což byla (a dodnes je) největší účetní firma v Česku. A tak jsem ho hned implementoval. Nešlo jen o to, že by faktury uměly ISDOC exportovat. Součástí byla i **automatická výměna faktur mezi klienty UOL**: když jeden klient vystavil fakturu druhému, doklad se mezi nimi přenesl strojově a nikdo nemusel nic přepisovat. A samotné UOL ISDOC používalo při fakturaci vlastním klientům, stejně jako někteří další dodavatelé.

Byla to jedna z těch věcí, které se programují rády: standard je jasný, výsledek je vidět hned, a hlavně to opravdu ušetří práci všem stranám.

## Prohlížeč, který nikdy nevznikl

Už tehdy mi ale chyběla jedna věc: pořádný **prohlížeč ISDOC souborů**. Nějaké existovaly, ale prakticky jen pro Windows. Já jsem pracoval na macOS a ve firmě jsme používali Linux. Člověk, který dostal ISDOC e-mailem, tak měl dvě možnosti: otevřít to jako XML (což je k ničemu), nebo mít po ruce účetní program.

Něco jsem si tehdy rozpracoval, ale do konce jsem to nedotáhl. Jak už to bývá, vždycky bylo něco důležitějšího. Nápad ale zůstal v hlavě.

## A teď to konečně dotažené

Dnes mám k ruce schopné AI pomocníky, kteří z „jednou bych si to rád udělal“ dělají „je to hotové za pár dní“. Tak jsem se k prohlížeči vrátil a posunul ho o kus dál, než jsem tehdy plánoval. Výsledek je na **[isdoc.80.cz](https://isdoc.80.cz)**.

Je to **PWA aplikace**. Můžete ji používat rovnou na webu, nebo si ji přes prohlížeč nainstalovat do počítače a pak funguje i bez internetu. Soubory se nikam nenahrávají, všechno se děje ve vašem zařízení.

![ISDOC prohlížeč na isdoc.80.cz: zelené hlášení o validitě dokumentu a platném podpisu, volby vzhledu faktury a QR plateb a náhled faktury](/images/2026-12-01_isdoc-viewer.webp)

Aktuálně umí:

- **otevřít a zobrazit** soubory `.isdoc` i `.isdocx` (z archivu jde stáhnout přílohy), a to na jakémkoli systému: Windows, macOS i Linux
- **ověřit, že je dokument validní**, tedy že odpovídá oficiálním XSD schématům ISDOC. Aplikace ukáže verzi dokumentu a seznam chyb s čísly řádků
- **zkontrolovat elektronický podpis** dokumentu: jestli podpis sedí k obsahu, a vypsat podrobnosti o certifikátu, kterým byl dokument podepsán, včetně jeho otisku; konkrétní certifikát si můžete uložit mezi důvěryhodné
- **zobrazit QR kód pro platbu**, a to českou QR platbu i SEPA QR pro eura
- **fakturu podepsat** (o tom za chvíli)

Má osm jazykových verzí, tmavý režim a pár možností vzhledu faktury. Ale hlavní jsou dvě věci kolem podpisu.

## Co kontrola podpisu ukáže, a co ne

Elektronický podpis ISDOC je podpis XML dokumentu (XMLDSig). Připojí se přímo do souboru a obsahuje dvě podstatné věci: kontrolní součet obsahu a podpis tohoto součtu privátním klíčem podepisujícího. Pokud někdo po podpisu změní byť jediný znak, třeba číslo účtu, **podpis přestane sedět**.

Aplikace to ověří a zobrazí, kdo dokument podepsal, kdo certifikát vydal, jaká je jeho platnost a kdy se podepisovalo. Na webu najdete ukázkové soubory, mimo jiné i **fakturu upravenou po podpisu**, na které je vidět, jak taková kontrola vypadá, když se někdo pokusí fakturu pozměnit.

A teď férově, co aplikace **neumí**: ověřit **důvěryhodnost certifikátu**, tedy že ho vydala uznávaná certifikační autorita a že nebyl odvolán. Tohle bohužel leží za možnostmi webové aplikace v prohlížeči. Aplikace tedy řekne „obsah odpovídá podpisu a podepsal to tenhle certifikát“, ale jestli tomuto certifikátu věřit, musíte posoudit sami (nebo to ověřit v nástroji, který to umí). Radši to říkám napřímo, než abych sliboval „ověřeno“ tam, kde by to nebyla pravda.

### Vlastní seznam důvěryhodných certifikátů

Důvěra ale v praxi často vypadá jinak než „řetězec až ke kořenové autoritě“. Svého dodavatele znáte. Víte, že vám faktury posílá vždycky podepsané stejným certifikátem, a jednou si to dokážete ověřit třeba telefonem nebo osobně.

Proto jsem přidal možnost **uložit konkrétní certifikát mezi důvěryhodné**. U podrobností podpisu je tlačítko *Důvěřovat tomuto certifikátu*. Když ho použijete, další dokument podepsaný stejným certifikátem se zobrazí rovnou jako platný a důvěryhodný, bez dalšího rozhodování.

Podstatný detail: certifikát se identifikuje **otiskem (SHA-256 fingerprint)**, ne jménem. Útočník si totiž může vyrobit certifikát se stejným jménem jako váš dodavatel, ale nemůže vyrobit certifikát se stejným otiskem. Otisk proto aplikace ukazuje přímo u podpisu, a stejnou hodnotu najdete i v dialogu pro podepisování, takže si ho můžete s dodavatelem porovnat.

Je to ale **váš osobní seznam, ne ověření u certifikační autority**. Uložený je jen v tomto prohlížeči a nikam se nesynchronizuje. Vyhodnocuje „tohle je ten certifikát, kterému jsem se rozhodl věřit“, nikoli „tento certifikát je právně uznávaný a neodvolaný“. Nic míň, nic víc.

Když podepsanou fakturu tisknete, aplikace umí na výtisk přidat poznámku o podpisu: kdo podepsal, kdy, otisk certifikátu a otisk (SHA-256) souboru. Papírovou kopii pak jde kdykoli přiřadit k elektronickému originálu.

## Podepisování: když to vaše účetnictví neumí

Druhá věc, kterou web umí a může se hodit, je **podepsání** hotového ISDOC souboru. Tlačítko *Podepsat* je vedle tlačítka Tisk.

Proč by to někdo chtěl? Dva typické případy:

- Používáte **cloudové účetnictví**, kterému se neodvážíte svěřit svůj elektronický podpis. To je mimochodem rozumná opatrnost: soukromý klíč je váš podpis a není důvod ho někde ukládat.
- Vaše účetnictví **ISDOC vůbec podepisovat neumí**. Fakturu vygeneruje, ale podpis nepřidá.

V obou případech si hotový ISDOC stáhnete, podepíšete ho tady a odešlete odběrateli. Klíč zůstává u vás: aplikace ho uloží v prohlížeči jako neexportovatelný klíč a nikam se neodesílá. Praktická poznámka: certifikát se přidává z PEM souborů (certifikát a nešifrovaný privátní klíč), takže pro tohle používejte spíš **samostatný certifikát určený pro fakturaci** než ten osobní, který máte i na další věci.

Podpis se přidá do souboru jako standardní XMLDSig, takže ho ověří i jiné nástroje. Už podepsaný dokument aplikace podruhé nepodepíše, protože druhý podpis by ten první zneplatnil.

## Proč to dává smysl právě teď

Podpis nic neříká o tom, že je faktura **pravdivá**. Podepsat se dá i nesmysl. Říká ale dvě věci, na kterých záleží: že obsah **nikdo po podpisu nezměnil** a že ho podepsal **držitel konkrétního klíče**. Přesně to, co umí AI zfalšovat u obrázku nebo PDF, u podepsaného XML nezfalšuje, protože k tomu nemá klíč.

V době, kdy AI během několika okamžiků věrohodně změní cokoli na cokoli jiného, je elektronicky podepsaná faktura docela dobré rozhodnutí. Není to žádná nová technologie. Je to technologie, která tu je roky a ve spojení s ISDOC jde použít dnes, zdarma a bez speciálního programu.

Podpis má jednu slabinu, kterou je dobré znát: chrání jen toho, kdo ho **opravdu kontroluje**. Podepsaná faktura, u které nikdo podpis neověří, je k ničemu. A nepodepsaná faktura se v tom nijak neliší od podvrhu. Dokud tedy váš účetní software podpisy sám nekontroluje, platí stará dobrá zásada: **pokud vám dodavatel mailem oznámí změnu čísla účtu, ověřte si ji před platbou jiným kanálem**, třeba tak, že dodavateli sami zavoláte na číslo, které už znáte. Důležité je, že hovor zahájíte vy, ne ten, kdo vám napsal. Podpis ale tuhle kontrolu zlevňuje a zjednodušuje: místo „vypadá to dobře“ máte jednoznačnou odpověď, jestli dokument sedí.

## Vyzkoušejte

Pokud s ISDOC soubory pracujete, podívejte se na **[isdoc.80.cz](https://isdoc.80.cz)**. Najdete tam ukázkové faktury (podepsanou, nepodepsanou i pozměněnou po podpisu), takže si všechno můžete vyzkoušet, aniž byste cokoli nahrávali. Zdrojový kód je na [GitHubu](https://github.com/heptau/isdoc) pod licencí MIT, takže nápady, chyby i další rozložení faktur jsou vítané.

A pokud ISDOC nepoužíváte, možná je čas se zamyslet, jestli se dá z vaší fakturace odstranit „PDF jako důkaz“.
