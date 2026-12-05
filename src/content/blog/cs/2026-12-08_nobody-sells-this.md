---
title: "Zaplatil bych za to. Nikdo to neprodává."
description: "Chtěl jsem jednoduchý program na chytrou váhu a klidně bych za něj zaplatil. Žádný neexistuje, tak jsem si napsal Zygos."
locale: "cs"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "soukromí", "ai", "open source"]
image: "/images/2026-12-08_zygos-overview-cs.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

Mám chytrou váhu, rodinu a chuť dělat jedinou věc: stoupnout si na váhu a vidět číslo. Zbytek bych rád přenechal programu. Klidně bych za něj jednorázově zaplatil. Jenže takový program nikdo neprodává.

## Co mi nabídl výrobce

Váhu jsem měl, takže jsem začal oficiální aplikací výrobce. Víc uživatelů umí, to jí nelze upřít. Zbytek už je horší.

Registrace formálně není povinná, jenže se provede sama na pozadí. Jsem tedy někde zaregistrovaný, aniž jsem cokoli odklikl. Moje měření se ukládají do cloudu, který jsem si nevybral, a přitom jde o zdravotní údaje celé rodiny, včetně dětí. K tomu reklamy: při startu, při exportu a nejspíš i na dalších místech, na která jsem nenarazil.

Nejvíc mě ale zaujalo něco jiného. Aplikace ukáže dvacet různých údajů. Vypadá to báječně, dokud si neuvědomíte, z čeho vznikají. Váha naměří jedno číslo. Výška v profilu je stará. Všechno ostatní je odhad postavený na těchto dvou vstupech. Dvacet čísel, která vypadají jako měření, a přitom je to jeden údaj a jeden zastaralý. Pro dospělého je to jen zavádějící. U dítěte, které roste každý měsíc, je to prostě špatně.

## Co jsem našel mimo to

Hledal jsem alternativy. Kromě oficiální aplikace jsem našel jedinou: aplikaci pro Android pod licencí GPL. Já mám iOS.

Licence GPL by mi dovolila ji upravit. Jenže přenést ji na iOS, nebo z ní udělat desktopovou aplikaci, by dalo víc práce než napsat vlastní od nuly. Tohle je zvláštní okamžik: svobodný kód existuje, a přesto je rychlejší začít znovu.

## Co mi nejde do hlavy

Chápal bych to, kdyby se chytré váhy neprodávaly. Ony se ale prodávají. Přesná čísla se mi dohledat nepodařilo, hodnověrný údaj o počtu prodaných kusů zdarma nikde není. Stačí ale otevřít kterýkoli český e-shop a najdete desítky modelů od několika stovek korun, a všechny po Bluetooth vysílají v podstatě totéž, co Zygos čte. Hardware je tedy hotový, nabídka je široká, a hotový, slušný software nikdo nedělá.

Možné vysvětlení: výrobce váhy prodává váhu. Aplikace je nákladová položka a cloud s reklamami je způsob, jak ji alespoň trochu zaplatit. Nikomu se nevyplatí dělat program, který nemá účet, cloud ani reklamy, a prodávat ho za jednorázovou cenu. Ten trh je pro firmu příliš malý a pro jednotlivce příliš pracný.

## Tak jsem to napsal

Zygos je lokální monitor chytrých vah pro celou domácnost. Poslouchá Bluetooth vysílání váhy a měření ukládá do databáze SQLite u mě na disku. Žádný účet, žádný cloud, žádná telemetrie.

Nakonec jsem se rozhodl pro desktopovou aplikaci s webovým rozhraním. Důvod je prostý: do budoucna chci, aby mohl Zygos běžet trvale na serveru a před vážením nebylo nutné nic spouštět. A aby se na přehledy mohl podívat kdokoli z domácnosti ze svého telefonu nebo počítače. Webový server v aplikaci už je a funguje, ale ve výchozím stavu je vypnutý a všechno je dostupné jen na tom jednom počítači. Když ho zapnu, určím, na jakém portu a z jakých adres se k němu smí připojit, a prohlížeče mají ve výchozím stavu jen čtení.

![Přehled osoby v Zygos: poslední měření, hmotnost, BMI a graf s typickým rozmezím pro daný věk (ukázka s fiktivními daty)](/images/2026-12-08_zygos-overview-cs.webp)

Na obrázku jsou fiktivní ukázková data, ne moje měření.

Vlastnosti vyrostly z výhrad z úvodu. Nejdůležitější rozhodnutí je, že do databáze se ukládají jen surová měření. Všechno ostatní, tedy BMI, složení těla, bazální metabolismus i ideální hmotnost, se počítá až za běhu. Když pak někdo vymyslí lepší vzorec, zlepší se celá historie, a ne jen budoucí vážení. Stejně se zachází s výškou: Zygos ji nedrží jako jedno číslo v profilu, ale jako časovou řadu s odhadem podle růstových tabulek WHO. U dětí proto nezobrazuje dospělý rozsah BMI, který u dítěte nic neznamená, ale percentil podle věku a pohlaví, a v grafu je vidět, jak se hmotnost a výška pohybují vůči obvyklému rozmezí.

Domácnost s jednou váhou znamená, že se na ni staví víc lidí. Zygos pozná člověka podle jeho historie hmotnosti. Když si není jistý, měření nepřiřadí naslepo, ale nechá ho ve frontě nepřiřazených a já ho jedním kliknutím přiřadím, a přiřazení lze kdykoli opravit. Podobně jsou ošetřené i samotné váhy. Každá má vlastní kalibraci (posun a měřítko), kterou lze nastavit i podle známé hmotnosti, a nová váha čeká na schválení, než se její měření začnou počítat.

Aby data nezůstala zavřená, Zygos umí import z JSON a CSV i z historie původní aplikace, ruční zadání měření a export do Markdownu pro každého člověka zvlášť. Je v něm také MCP server, protože na otázku „jak se mi změnila váha za půl roku?" se dá ptát AI agenta a nemusí se kvůli ní číst grafy. A aby si aplikaci mohli používat i ostatní, je přeložená do devíti jazyků a má světlé i tmavé téma.

Vývoj byl nakonec překvapivě hladký. Běžel jako po drátkách a žádné zdržení se nekonalo. Věnoval jsem se mu dva dny, a to jen po večerech. Nejdéle trvalo zjistit, že moje váha žádnou impedanci neměří. Nejdřív jsem to usuzoval z toho, co váha vysílá, a potom jsem to ověřil výpočty z údajů, které ukazovala oficiální aplikace. A to je poznatek, který se k úvodu hodí: aplikace ukazuje údaje o složení těla u váhy, která nic takového neměří.

Celkově se tak ukazuje, že se tady něco mění. Před pár lety bych si stejný program psal měsíce a asi bych to vzdal. S AI se z toho stal projekt na pár dní, a to doslova. Takových úzkých potřeb, na které se produkt nevyplatí, jsou tisíce. Nová je jen cena, za kterou si je člověk může vyřešit sám.

Kdyby mi ho před týdnem někdo nabídl za rozumnou jednorázovou cenu, koupil bych ho bez váhání a ušetřil si práci s AI. Klidně bych za něj zaplatil víc, než mě stály tokeny, které jsem na vznik Zygos spotřeboval.

## Co funguje a co jen doufám, že funguje

Upřímně: ověřená je zatím jen hmotnost u vah OKOK/Chipsea. Moje váha impedanci těla neměří, takže u ní žádné údaje o složení těla ze skutečného měření nevidím.

Zygos je na takové váhy ale připravený. Pokud váha kromě hmotnosti pošle i impedanci, program z ní dopočítá další údaje, například tělesný tuk nebo bazální metabolismus. Stejně jako u všeho ostatního platí, že se v databázi uloží jen surová hodnota a odvozená čísla se počítají za běhu. A protože je impedance vstup k odhadu, ne měření tuku, Zygos ji nebude vydávat za víc, než je.

Podobně je připravená podpora vah od dalších výrobců, například Xiaomi, Renpho nebo Beurer. Psal jsem ji podle veřejných popisů protokolů a ověřoval jen na snímcích komunikace, které zachytil někdo jiný, a na simulovaných konverzacích. Jestli fungují na skutečném kusu, nevím. Zygos není komerční produkt, takže si nemůžu dovolit nakupovat různé váhy jen proto, abych je vyzkoušel. Na macOS aplikace funguje. Buildy pro Windows a Linux existují, ale jsou nově sestavené a neotestované.

Kdo chce, aby v Zygos fungovala jeho váha (klidně i výrobce), rád ji do programu doplním a opravím. Bez nějaké spolupráce to ale nepůjde. Stačí zapůjčit váhu, nebo spustit záznam komunikace a poslat mi log s tím, co ukazoval displej. Postup je v README na GitHubu.

Zygos je zdarma, pod licencí MIT, na [zygos.80.cz](https://zygos.80.cz/cs/).
