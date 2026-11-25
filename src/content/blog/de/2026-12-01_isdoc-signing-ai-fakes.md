---
title: "Rechnungen, denen man nicht mehr trauen kann: warum man ISDOC signieren sollte und wie der Browser dabei hilft"
description: "KI fälscht heute in Sekunden täuschend echt fast alles, auch Rechnungen. Die elektronische Signatur bei ISDOC, dem tschechischen Standard für E-Rechnungen, ist die Antwort, die es schon seit Jahren gibt. Die Geschichte von isdoc.80.cz, einem Viewer und Signierer für ISDOC."
locale: "de"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "elektronische Rechnung", "elektronische Signatur", "XMLDSig", "PWA", "AI", "Open Source"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Vor ein paar Jahren konnte man noch ziemlich sicher davon ausgehen, dass eine als PDF eingegangene Rechnung echt ist. Fälschen ließ sie sich zwar auch damals, aber das kostete Zeit, etwas Geschick und eigentlich auch einen Anlass. Heute lädt man die Originalrechnung in irgendein KI-Tool hoch, schreibt „ändere Kontonummer und Betrag“ und hat nach wenigen Sekunden ein Dokument, das genauso aussieht: dieselbe Schrift, dasselbe Logo, dieselbe Ausrichtung. Niemand erkennt das mit bloßem Auge, weder die Buchhaltung noch die Bank noch Sie.

Und es geht nicht nur um Rechnungen. Heute kann man kaum noch etwas glauben, das als Bild daherkommt: Foto, Scan, Screenshot oder PDF. Eine Stimme lässt sich aus wenigen Sekunden Aufnahme klonen, und auch Videoanrufe sind nicht mehr ganz sicher. Bei Rechnungen ist das besonders unangenehm, weil Geld dahintersteht. Der Betrug, bei dem jemand eine geänderte Kontonummer des Lieferanten unterschiebt, existierte auch ohne KI. Jetzt ist er aber billig, schnell und perfekt überzeugend.

Die gute Nachricht: Die Antwort darauf gibt es, und wir haben sie in Tschechien schon lange. Sie wird nur kaum genutzt.

## Elektronisierung, wo immer es geht

Ich bin ein großer Fan der Elektronisierung. Überall, wo sich Papier, Abtippen und „manuelle Kontrolle“ durch maschinenlesbare Daten ersetzen lassen, bin ich dafür. Und die Rechnungsstellung war einer der Bereiche, auf die ich mich am meisten gefreut habe. Eine Rechnung ist im Grunde ein strukturierter Datensatz: Lieferant, Abnehmer, Positionen, Steuersätze, Beträge, Zahlungsart. Das als Bild zu verschicken, das dann jemand (oder eine OCR) wieder von Hand in die Buchhaltung überträgt, ist ein sinnloser Umweg. Fehler entstehen jedes Mal, wenn Informationen abgetippt werden.

Als der Standard **ISDOC** auftauchte, war ich deshalb begeistert. ISDOC ist der tschechische Standard für elektronische Rechnungen, im Kern eine XML-Datei, die alle Rechnungsdaten maschinenlesbar enthält. Entstanden ist er unter dem Dach der [ICT Unie](https://ictu.cz) (früher SPIS), seit 2021 wird er vom Innenministerium betreut. Er basiert auf XML-Schemas, sodass sich automatisch prüfen lässt, ob ein Dokument korrekt aufgebaut ist. Daneben gibt es die Variante **ISDOCX**, ein Archiv, in dem sich zur Rechnung zum Beispiel ein PDF oder andere Anhänge bündeln lassen.

## Wie mir ISDOC bei UOL begegnet ist

Als ISDOC entstand, arbeitete ich bei [UOL](https://www.uol.cz), dem (damals wie heute) größten Buchhaltungsunternehmen Tschechiens. Also habe ich ihn gleich implementiert. Es ging nicht nur darum, dass Rechnungen als ISDOC exportiert werden konnten. Dazu gehörte auch der **automatische Rechnungsaustausch zwischen UOL-Kunden**: Stellte ein Kunde einem anderen eine Rechnung aus, wurde der Beleg maschinell übertragen, und niemand musste etwas abtippen. UOL selbst nutzte ISDOC bei der Rechnungsstellung an die eigenen Kunden, genau wie einige andere Lieferanten.

Es war eines dieser Themen, die man gern programmiert: Der Standard ist klar, das Ergebnis sofort sichtbar, und es spart tatsächlich allen Beteiligten Arbeit.

## Der Viewer, der nie entstanden ist

Schon damals fehlte mir aber etwas: ein vernünftiger **Viewer für ISDOC-Dateien**. Es gab welche, aber praktisch nur für Windows. Ich arbeitete auf macOS, in der Firma nutzten wir Linux. Wer ein ISDOC per E-Mail bekam, hatte also zwei Möglichkeiten: es als XML öffnen (was nichts bringt) oder ein Buchhaltungsprogramm zur Hand haben.

Ich hatte damals etwas angefangen, es aber nie zu Ende gebracht. Wie das so ist, war immer irgendetwas Wichtigeres da. Die Idee blieb aber im Kopf.

## Und jetzt endlich fertig

Heute habe ich fähige KI-Helfer, die aus „irgendwann würde ich das gern machen“ ein „in ein paar Tagen fertig“ machen. Also bin ich zum Viewer zurückgekehrt und habe ihn ein ganzes Stück weiter getrieben, als ich damals geplant hatte. Das Ergebnis finden Sie unter **[isdoc.80.cz](https://isdoc.80.cz)**.

Es ist eine **PWA**. Sie können sie direkt im Web nutzen oder über den Browser auf dem Rechner installieren, dann funktioniert sie auch offline. Dateien werden nirgendwohin hochgeladen, alles passiert auf Ihrem Gerät.

![Der ISDOC-Viewer auf isdoc.80.cz: grüne Hinweise zu gültigem Dokument und gültiger Signatur, Optionen für Rechnungsdarstellung und QR-Zahlung sowie die Rechnungsvorschau](/images/2026-12-01_isdoc-viewer.webp)

Aktuell kann sie:

- **Dateien `.isdoc` und `.isdocx` öffnen und anzeigen** (aus dem Archiv lassen sich Anhänge herunterladen), und zwar auf jedem System: Windows, macOS und Linux
- **prüfen, ob das Dokument valide ist**, also den offiziellen ISDOC-XSD-Schemas entspricht. Die App zeigt die Version des Dokuments und eine Liste der Fehler mit Zeilennummern
- **die elektronische Signatur des Dokuments prüfen**: ob die Signatur zum Inhalt passt, und Details zum Zertifikat ausgeben, mit dem das Dokument signiert wurde, einschließlich seines Fingerabdrucks; ein bestimmtes Zertifikat können Sie als vertrauenswürdig speichern
- **einen QR-Code für die Zahlung anzeigen**, sowohl die tschechische QR-Zahlung als auch den SEPA-QR für Euro
- **Rechnungen signieren** (dazu gleich mehr)

Es gibt acht Sprachversionen, einen Dunkelmodus und ein paar Darstellungsoptionen für die Rechnung. Wichtig sind aber vor allem zwei Dinge rund um die Signatur.

## Was die Signaturprüfung zeigt und was nicht

Die elektronische Signatur bei ISDOC ist eine Signatur eines XML-Dokuments (XMLDSig). Sie wird direkt in die Datei eingefügt und enthält zwei wesentliche Dinge: eine Prüfsumme des Inhalts und die Signatur dieser Prüfsumme mit dem privaten Schlüssel des Unterzeichners. Ändert jemand nach der Signatur auch nur ein einziges Zeichen, etwa die Kontonummer, **passt die Signatur nicht mehr**.

Die App prüft das und zeigt an, wer das Dokument signiert hat, wer das Zertifikat ausgestellt hat, wie lange es gültig ist und wann signiert wurde. Auf der Website finden Sie Beispieldateien, darunter auch eine **nach der Signatur veränderte Rechnung**, an der sich zeigt, wie eine solche Prüfung aussieht, wenn jemand versucht, die Rechnung zu manipulieren.

Und jetzt ehrlich, was die App **nicht** kann: die **Vertrauenswürdigkeit des Zertifikats** prüfen, also ob es von einer anerkannten Zertifizierungsstelle ausgestellt und nicht widerrufen wurde. Das liegt leider jenseits der Möglichkeiten einer Web-App im Browser. Die App sagt also „der Inhalt entspricht der Signatur, und dieses Zertifikat hat signiert“, aber ob Sie diesem Zertifikat vertrauen, müssen Sie selbst beurteilen (oder in einem Tool prüfen, das das kann). Das sage ich lieber offen, als „geprüft“ zu versprechen, wo es nicht stimmen würde.

### Eigene Liste vertrauenswürdiger Zertifikate

Vertrauen sieht in der Praxis aber oft anders aus als „Kette bis zur Wurzelzertifizierungsstelle“. Ihren Lieferanten kennen Sie. Sie wissen, dass er Ihnen Rechnungen immer mit demselben Zertifikat signiert schickt, und das können Sie einmal per Telefon oder persönlich überprüfen.

Deshalb habe ich die Möglichkeit ergänzt, ein **bestimmtes Zertifikat als vertrauenswürdig zu speichern**. In den Signaturdetails gibt es die Schaltfläche *Diesem Zertifikat vertrauen*. Wenn Sie sie nutzen, wird das nächste mit demselben Zertifikat signierte Dokument sofort als gültig und vertrauenswürdig angezeigt, ohne dass Sie erneut entscheiden müssen.

Ein wichtiges Detail: Das Zertifikat wird über den **Fingerabdruck (SHA-256 Fingerprint)** identifiziert, nicht über den Namen. Ein Angreifer kann nämlich ein Zertifikat mit demselben Namen wie Ihr Lieferant erzeugen, aber keines mit demselben Fingerabdruck. Die App zeigt den Fingerabdruck deshalb direkt an der Signatur an, und denselben Wert finden Sie auch im Signierdialog, sodass Sie ihn mit dem Lieferanten abgleichen können.

Es ist aber **Ihre persönliche Liste, keine Prüfung bei einer Zertifizierungsstelle**. Sie ist nur in diesem Browser gespeichert und wird nirgendwohin synchronisiert. Sie bewertet „das ist das Zertifikat, dem ich zu vertrauen beschlossen habe“, nicht „dieses Zertifikat ist rechtlich anerkannt und nicht widerrufen“. Nicht weniger, nicht mehr.

Wenn Sie eine signierte Rechnung drucken, kann die App dem Ausdruck einen Signaturvermerk hinzufügen: wer signiert hat, wann, den Fingerabdruck des Zertifikats und den Fingerabdruck (SHA-256) der Datei. Die Papierkopie lässt sich dann jederzeit dem elektronischen Original zuordnen.

## Signieren: wenn Ihre Buchhaltung es nicht kann

Das Zweite, was die Website kann und was nützlich sein dürfte, ist das **Signieren** einer fertigen ISDOC-Datei. Die Schaltfläche *Signieren* steht neben der Schaltfläche Drucken.

Warum sollte jemand das wollen? Zwei typische Fälle:

- Sie nutzen eine **Cloud-Buchhaltung**, der Sie Ihre elektronische Signatur nicht anvertrauen wollen. Das ist übrigens eine vernünftige Vorsicht: Der private Schlüssel ist Ihre Unterschrift, und es gibt keinen Grund, ihn irgendwo abzulegen.
- Ihre Buchhaltung **kann ISDOC gar nicht signieren**. Sie erzeugt die Rechnung, fügt aber keine Signatur hinzu.

In beiden Fällen laden Sie das fertige ISDOC herunter, signieren es hier und schicken es an den Abnehmer. Der Schlüssel bleibt bei Ihnen: Die App speichert ihn im Browser als nicht exportierbaren Schlüssel und sendet ihn nirgendwohin. Ein praktischer Hinweis: Das Zertifikat wird aus PEM-Dateien hinzugefügt (Zertifikat und unverschlüsselter privater Schlüssel). Verwenden Sie dafür also lieber ein **eigenes, für die Rechnungsstellung vorgesehenes Zertifikat** und nicht das persönliche, das Sie auch für anderes nutzen.

Die Signatur wird als standardkonformes XMLDSig in die Datei eingefügt, sodass sie auch andere Tools prüfen können. Ein bereits signiertes Dokument signiert die App kein zweites Mal, denn eine zweite Signatur würde die erste ungültig machen.

## Warum das gerade jetzt Sinn ergibt

Eine Signatur sagt nichts darüber, ob die Rechnung **inhaltlich stimmt**. Signieren lässt sich auch Unsinn. Sie sagt aber zwei Dinge, auf die es ankommt: dass **niemand den Inhalt nach der Signatur verändert hat** und dass ihn der **Inhaber eines bestimmten Schlüssels** signiert hat. Genau das, was KI bei einem Bild oder PDF fälschen kann, fälscht sie bei signiertem XML nicht, weil ihr dafür der Schlüssel fehlt.

In einer Zeit, in der KI in wenigen Augenblicken alles täuschend echt in alles andere verwandeln kann, ist eine elektronisch signierte Rechnung eine ziemlich gute Entscheidung. Das ist keine neue Technologie. Es ist eine Technologie, die es seit Jahren gibt und die sich in Verbindung mit ISDOC heute nutzen lässt, kostenlos und ohne Spezialprogramm.

Die Signatur hat eine Schwachstelle, die man kennen sollte: Sie schützt nur den, der sie **tatsächlich prüft**. Eine signierte Rechnung, bei der niemand die Signatur verifiziert, bringt nichts. Und eine unsignierte Rechnung unterscheidet sich dadurch in nichts von einer Fälschung. Solange Ihre Buchhaltungssoftware Signaturen also nicht selbst prüft, gilt die gute alte Regel: **Wenn Ihnen ein Lieferant per Mail eine geänderte Kontonummer mitteilt, prüfen Sie das vor der Zahlung über einen anderen Kanal**, zum Beispiel indem Sie den Lieferanten unter einer Nummer anrufen, die Sie bereits kennen. Wichtig ist, dass Sie das Gespräch beginnen und nicht derjenige, der Ihnen geschrieben hat. Die Signatur macht diese Kontrolle aber billiger und einfacher: Statt „sieht gut aus“ haben Sie eine eindeutige Antwort, ob das Dokument stimmt.

## Probieren Sie es aus

Wenn Sie mit ISDOC-Dateien arbeiten, schauen Sie sich **[isdoc.80.cz](https://isdoc.80.cz)** an. Dort finden Sie Beispielrechnungen (signiert, unsigniert und nach der Signatur verändert), sodass Sie alles ausprobieren können, ohne etwas hochzuladen. Der Quellcode liegt auf [GitHub](https://github.com/heptau/isdoc) unter der MIT-Lizenz, Ideen, Fehlermeldungen und weitere Rechnungslayouts sind also willkommen.

Und falls Sie ISDOC nicht nutzen, ist es vielleicht an der Zeit, darüber nachzudenken, ob sich „PDF als Beweis“ aus Ihrer Rechnungsstellung streichen lässt.
