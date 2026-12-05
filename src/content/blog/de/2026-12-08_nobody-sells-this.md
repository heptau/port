---
title: "Ich würde dafür bezahlen. Niemand verkauft es."
description: "Ich wollte ein einfaches Programm für meine smarte Waage und hätte gern dafür bezahlt. Es gibt keins, also habe ich Zygos geschrieben."
locale: "de"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "datenschutz", "ki", "open source"]
image: "/images/2026-12-08_zygos-overview-en.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

Ich habe eine smarte Waage, eine Familie und Lust auf genau eine Sache: auf die Waage steigen und die Zahl sehen. Den Rest würde ich gern einem Programm überlassen. Ich würde dafür sogar einmalig bezahlen. Nur verkauft so ein Programm niemand.

## Was der Hersteller mir angeboten hat

Die Waage hatte ich schon, also habe ich mit der offiziellen App des Herstellers angefangen. Mehrere Nutzer kann sie, das muss man ihr lassen. Der Rest ist schon schlechter.

Eine Registrierung ist formal nicht verpflichtend, passiert aber von selbst im Hintergrund. Ich bin also irgendwo registriert, ohne irgendetwas angeklickt zu haben. Meine Messungen landen in einer Cloud, die ich mir nicht ausgesucht habe, und dabei geht es um Gesundheitsdaten der ganzen Familie, Kinder eingeschlossen. Dazu kommt Werbung: beim Start, beim Export und wahrscheinlich an weiteren Stellen, auf die ich nicht gestoßen bin.

Am meisten hat mich aber etwas anderes beschäftigt. Die App zeigt zwanzig verschiedene Werte an. Das sieht großartig aus, bis man sich klarmacht, woraus sie entstehen. Die Waage misst eine Zahl. Die Körpergröße im Profil ist veraltet. Alles andere ist eine Schätzung auf Basis dieser beiden Eingaben. Zwanzig Zahlen, die wie Messungen aussehen, tatsächlich aber ein Wert und ein veralteter sind. Bei einem Erwachsenen ist das nur irreführend. Bei einem Kind, das jeden Monat wächst, ist es schlicht falsch.

## Was ich sonst gefunden habe

Ich habe nach Alternativen gesucht. Außer der offiziellen App habe ich genau eine gefunden: eine Android-App unter GPL-Lizenz. Ich habe iOS.

Die GPL-Lizenz würde mir erlauben, sie anzupassen. Sie auf iOS zu portieren oder daraus eine Desktop-App zu machen, wäre aber mehr Arbeit, als eine eigene von Grund auf zu schreiben. Das ist ein seltsamer Moment: Freier Code existiert, und trotzdem geht es schneller, neu anzufangen.

## Was ich nicht begreife

Ich würde es verstehen, wenn smarte Waagen sich nicht verkaufen würden. Sie verkaufen sich aber. Genaue Zahlen konnte ich nicht finden, eine verlässliche Angabe zur Zahl der verkauften Stück gibt es nirgends kostenlos. Aber man muss nur irgendeinen tschechischen Onlineshop öffnen, und schon findet man Dutzende Modelle ab wenigen hundert Kronen, die per Bluetooth im Grunde alle dasselbe senden, was Zygos ausliest. Die Hardware ist also fertig, das Angebot breit, und fertige, ordentliche Software macht niemand.

Eine mögliche Erklärung: Der Waagenhersteller verkauft die Waage. Die App ist ein Kostenfaktor, und die Cloud mit Werbung ist eine Möglichkeit, sie wenigstens ein bisschen zu finanzieren. Für niemanden lohnt es sich, ein Programm ohne Konto, ohne Cloud und ohne Werbung zu entwickeln und es zum Einmalpreis zu verkaufen. Der Markt ist für eine Firma zu klein und für einen Einzelnen zu aufwendig.

## Also habe ich es geschrieben

Zygos ist ein lokaler Monitor für smarte Waagen für den ganzen Haushalt. Es lauscht auf die Bluetooth-Signale der Waage und speichert die Messungen in einer SQLite-Datenbank bei mir auf der Platte. Kein Konto, keine Cloud, keine Telemetrie.

Am Ende habe ich mich für eine Desktop-App mit Weboberfläche entschieden. Der Grund ist einfach: Künftig soll Zygos dauerhaft auf einem Server laufen können, sodass man vor dem Wiegen nichts starten muss. Und jeder im Haushalt soll sich die Auswertungen von seinem Handy oder Rechner aus ansehen können. Der Webserver steckt schon in der App und funktioniert, ist standardmäßig aber ausgeschaltet, und alles ist nur auf diesem einen Rechner erreichbar. Wenn ich ihn einschalte, lege ich fest, auf welchem Port und von welchen Adressen aus man sich verbinden darf, und Browser haben standardmäßig nur Lesezugriff.

![Personenübersicht in Zygos: letzte Messung, Gewicht, BMI und ein Diagramm mit dem typischen Bereich für das jeweilige Alter (Beispiel mit fiktiven Daten)](/images/2026-12-08_zygos-overview-en.webp)

Auf dem Bild sind fiktive Beispieldaten zu sehen, nicht meine Messungen.

Die Funktionen sind aus den Einwänden aus der Einleitung gewachsen. Die wichtigste Entscheidung: In der Datenbank werden nur die rohen Messungen gespeichert. Alles andere, also BMI, Körperzusammensetzung, Grundumsatz und Idealgewicht, wird erst zur Laufzeit berechnet. Wenn dann jemand eine bessere Formel erfindet, verbessert sich die ganze Historie und nicht nur die künftigen Wägungen. Ähnlich geht Zygos mit der Körpergröße um: Es hält sie nicht als eine einzelne Zahl im Profil, sondern als Zeitreihe mit einer Schätzung nach den Wachstumstabellen der WHO. Bei Kindern zeigt es deshalb nicht den BMI-Bereich für Erwachsene, der für ein Kind nichts bedeutet, sondern das Perzentil nach Alter und Geschlecht, und im Diagramm sieht man, wie sich Gewicht und Größe im Verhältnis zum üblichen Bereich entwickeln.

Ein Haushalt mit einer Waage heißt, dass sich mehrere Leute daraufstellen. Zygos erkennt die Person an ihrem Gewichtsverlauf. Wenn es sich nicht sicher ist, ordnet es die Messung nicht blind zu, sondern lässt sie in der Warteschlange der nicht zugeordneten Messungen, und ich ordne sie mit einem Klick zu; die Zuordnung lässt sich jederzeit korrigieren. Ähnlich sind die Waagen selbst gelöst. Jede hat ihre eigene Kalibrierung (Versatz und Skalierung), die sich auch anhand eines bekannten Gewichts einstellen lässt, und eine neue Waage wartet auf Freigabe, bevor ihre Messungen zählen.

Damit die Daten nicht eingesperrt bleiben, kann Zygos JSON und CSV importieren, auch aus der Historie der Original-App, Messungen von Hand erfassen und für jede Person einzeln nach Markdown exportieren. Außerdem hat es einen MCP-Server, denn die Frage „Wie hat sich mein Gewicht in einem halben Jahr verändert?“ kann man einem KI-Agenten stellen und muss dafür keine Diagramme lesen. Und damit auch andere die App benutzen können, ist sie in neun Sprachen übersetzt und hat ein helles und ein dunkles Design.

Die Entwicklung lief am Ende überraschend glatt. Sie lief wie am Schnürchen, Verzögerungen gab es keine. Ich habe zwei Tage darauf verwendet, und das nur abends. Am längsten hat es gedauert herauszufinden, dass meine Waage gar keine Impedanz misst. Erst habe ich das aus dem geschlossen, was die Waage sendet, und dann mit Berechnungen aus den Werten bestätigt, die die offizielle App anzeigte. Und das ist eine Erkenntnis, die zur Einleitung passt: Die App zeigt Werte zur Körperzusammensetzung bei einer Waage an, die nichts dergleichen misst.

Insgesamt zeigt sich also, dass sich hier etwas verändert. Vor ein paar Jahren hätte ich an einem solchen Programm monatelang geschrieben und es wahrscheinlich aufgegeben. Mit KI wurde daraus ein Projekt von ein paar Tagen, und das wörtlich. Solche schmalen Bedürfnisse, für die sich ein Produkt nicht lohnt, gibt es Tausende. Neu ist nur der Preis, zu dem man sie selbst lösen kann.

Wenn mir vor einer Woche jemand das Programm zu einem vernünftigen Einmalpreis angeboten hätte, hätte ich es ohne Zögern gekauft und mir die Arbeit mit der KI gespart. Ich hätte dafür gern mehr bezahlt, als mich die Tokens gekostet haben, die ich für die Entstehung von Zygos verbraucht habe.

## Was funktioniert und was ich nur hoffe

Ehrlich gesagt: Verifiziert ist bisher nur das Gewicht bei Waagen von OKOK/Chipsea. Meine Waage misst die Körperimpedanz nicht, also sehe ich bei ihr keine Werte zur Körperzusammensetzung aus einer echten Messung.

Zygos ist auf solche Waagen aber vorbereitet. Wenn die Waage neben dem Gewicht auch die Impedanz sendet, rechnet das Programm daraus weitere Werte aus, zum Beispiel Körperfett oder Grundumsatz. Wie bei allem anderen gilt: In der Datenbank wird nur der Rohwert gespeichert, die abgeleiteten Zahlen werden zur Laufzeit berechnet. Und weil die Impedanz die Eingabe für eine Schätzung ist und keine Fettmessung, wird Zygos sie nicht als mehr ausgeben, als sie ist.

Ähnlich ist die Unterstützung für Waagen weiterer Hersteller vorbereitet, zum Beispiel Xiaomi, Renpho oder Beurer. Ich habe sie nach öffentlichen Protokollbeschreibungen geschrieben und nur an Mitschnitten der Kommunikation, die jemand anderes aufgezeichnet hat, und an simulierten Unterhaltungen geprüft. Ob sie an einem echten Exemplar funktionieren, weiß ich nicht. Zygos ist kein kommerzielles Produkt, also kann ich es mir nicht leisten, verschiedene Waagen nur zum Ausprobieren zu kaufen. Auf macOS funktioniert die App. Builds für Windows und Linux gibt es, sie sind aber frisch gebaut und ungetestet.

Wer möchte, dass seine Waage (gern auch vom Hersteller) in Zygos funktioniert, den ergänze und korrigiere ich sie gern im Programm. Ganz ohne Zusammenarbeit geht das aber nicht. Es reicht, mir eine Waage zu leihen oder einen Mitschnitt der Kommunikation zu starten und mir das Log zu schicken, zusammen mit dem, was das Display angezeigt hat. Die Anleitung steht in der README auf GitHub.

Zygos ist kostenlos, unter MIT-Lizenz, auf [zygos.80.cz](https://zygos.80.cz/de/).
