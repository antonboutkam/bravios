# Beelden laten maken voor Bravios

[Stijlgids](README.md) · [Bestaande ontwerpen en prompts](../other/design/README.md)

Voor gebruik in ChatGPT staan de technische instructies en voorbeelden per beeldtype bij elkaar in de [aanleversets](aanleversets/README.md).

Stuur bij een beeldvraag één of twee bestaande voorbeelden mee. Beschrijf wat er in het beeld moet gebeuren, waar het in het spel komt en op welke schaal het te zien is. Een donkere kaarsengang vraagt andere details dan een portret van 56 pixels of een tegel van 32 spelpixels.

## Wat je aanlevert

| Je wilt maken | Stuur mee met de opdracht | Vraag als resultaat |
| --- | --- | --- |
| Een menu-illustratie | Een werelduitsnede, personagereferentie en plek voor de tekst | Een brede afbeelding met een rustige zone voor interface-elementen |
| Een personage | Naam, referentiebeeld, vaste lichaamsverhoudingen en gewenste houdingen | Een vierkant portret en losse transparante spelbeelden. [Instructies voor een personageset](#personageset) |
| Een monster | Naam, schaal, één herkenbare eigenschap en de toestanden die nodig zijn | Losse frames met gelijke afmetingen, grondpunt en kijkrichting |
| Een velddecor | Veldtype, achtergrondkleuren en welke lagen vóór en achter de speler staan | Afzonderlijke decorlagen of een rustige sfeerillustratie |
| Een bouwonderdeel | De tegel die het vervangt, de botsingsvorm en de relevante zichtbare toestanden | Transparante PNG met herkenbare bovenrand of opening |

## Kopieerbare prompts

### Startillustratie

> Maak een brede 16:9-illustratie voor het startscherm van Bravios, een vrolijk avonturen- en bouwspel voor kinderen. Gebruik de meegeleverde personages als referentie en behoud hun herkenbare uiterlijk. Toon rechts een glooiend landschap met houten platforms, een finishvlag en in de verte een klein spookhuis met warme ramen. Houd links ongeveer een derde van het beeld rustig voor tekst en knoppen. Gebruik zachte geschilderde vormen, heldere silhouetten en warme kleuraccenten. Lever de illustratie zonder ingebakken tekst, logo, knoppen of kaders.

[Wereldvoorbeelden](werelden.md) · [Boaz en Ravi als referentie](personages.md#bronillustraties-van-boaz-en-ravi)

### Personageset

Maak eerst één referentiebeeld van het hele personage in een rustige houding. Leg daarna de kleuren, kleding en twee of drie herkenbare kenmerken vast. Gebruik bij elke volgende afbeelding ditzelfde referentiebeeld.

| Afspraak | Richtmaat en toepassing |
| --- | --- |
| Spelbeelden | **3:4** (breedte × hoogte), bijvoorbeeld **768 × 1024 px** als werkformaat. Gebruik één canvasmaat voor alle poses. Kies bij een breed personage of een grote uitzwaai vooraf een breder canvas voor de hele reeks. |
| Portret | **1:1**, bijvoorbeeld **512 × 512 px**. Toon hoofd en schouders, met ruimte rond het kapsel en de accessoires. |
| Lichaamsverhoudingen | Kies een verhouding die bij het ontwerp past. Een cartoonesk figuur kan bijvoorbeeld **3,5 hoofden hoog** zijn, gemeten van kruin tot zool in de referentiepose. Houd hoofd, romp, ledematen en schoenen in elk frame op dezelfde schaal. |
| Grondlijn en midden | Zet de zool van de steunvoet bij grondcontact op een vaste lijn, bijvoorbeeld op **90% van de hoogte**. Lijn de heupen in rust horizontaal uit rond het midden van het canvas. Een opgetilde voet mag loskomen van de lijn. |
| Kijkrichting | Teken de spelhoudingen voor zijwaartse beweging naar **rechts**. Gebruik per animatiereeks dezelfde camerahoek. Het spel spiegelt de beelden voor links. |
| Uitsnede en export | Laat rond de grootste pose een vrije rand en houd ook uitgestrekte handen, voeten en accessoires volledig in beeld. Exporteer één PNG per houding of frame, met echte transparantie. Laat hulplijnen, tekst, kaders en grondschaduw weg. |

Voor wandelen en rennen is vier frames een bruikbaar begin. Teken een stap met het ene been voor, een tussenfase waarin de benen passeren, een stap met het andere been voor en de tweede tussenfase. Speel de vier frames in een lus af. Kijk of het hoofd en de romp dezelfde grootte houden en de steunvoet op de grondlijn blijft. Controleer ook de overgang van staan naar lopen, springen en landen op speelgrootte.

**Kopieerbare prompt**

> Maak een set 2D-spelbeelden van [naam] op basis van het bijgevoegde referentiebeeld. Behoud [kapsel of hoofdvorm], [kleding en kleuren] en [herkenbaar detail]. Houd hoofd, romp, ledematen en schoenen op dezelfde schaal. Teken [gewenste houdingen en aantal frames] met het hele lichaam zichtbaar. Laat zijwaartse poses naar rechts kijken. Gebruik per spelbeeld hetzelfde staande 3:4-canvas, dezelfde camerahoek voor zijwaartse beweging en dezelfde grondlijn op 90% van de beeldhoogte. Verander bij de animatie de houding en uitdrukking en geef elke uitgestrekte arm, voet of accessoire ruimte binnen het beeld. Gebruik in de hele set dezelfde lijnstijl, kleuren en lichtval. Lever elk frame als losse PNG met transparante achtergrond, zonder tekst, decor, hulplijnen of grondschaduw. Lever ook een vierkant portret met hetzelfde gezicht en dezelfde kleding.

Controleer de exacte afmetingen na export. Bravios bereidt spelbeelden voor met een langste zijde van maximaal 384 px. De frames binnen een wandel- of renreeks moeten daarna dezelfde canvasafmetingen hebben. **3:4 is een richtmaat voor het tekenen.** [Bestandsnamen en animatiereeksen](../../public_html/gameplay/characters/README.md#wandelen-en-rennen)

#### Losse onderdelen voor de karaktermaker

Maak één samengesteld referentiefiguur in vooraanzicht. Teken hoofd, outfit, schoenen en accessoires daaroverheen op afzonderlijke transparante lagen. Gebruik hetzelfde canvas en markeer de aansluitpunten voor nek en schouders, enkels en schoenen, en ogen en bril. Laat de lagen bij de aansluitingen een stukje overlappen, bijvoorbeeld de broekspijp over de schoen. Wissel minstens twee varianten per onderdeel en bekijk het samengestelde figuur op kleine schaal.

Gebruik bij het exporteren voor Bravios de bestaande indeling van de PNG-vellen. De karaktermaker snijdt transparante buitenranden weg en plaatst de zichtbare onderdelen zelf. Controleer daarom ook in het spel of de aansluitingen kloppen. [Raster en uitsneden van de karaktermaker](../../public_html/gameplay/characters/custom/parts/README.md)

### Serie portretten

> Maak één vierkant portret met transparante achtergrond van het originele Bravios-personage in de bijgevoegde referentie. Behoud kapsel, kleding, kleuren en hoofdvorm. Toon hoofd en schouders in driekwartaanzicht, met een vriendelijke uitdrukking. Zorg dat de hoofdvorm en de ogen nog leesbaar zijn op 56 pixels. Gebruik voor elk portret in de serie dezelfde uitsnede, kijkrichting en belichting. Laat ruimte rondom kapsel en accessoires. Lever elke figuur als een afzonderlijke PNG, zonder naam of kader.

[Actuele portretten](personages.md)

### Monster en waarschuwing

> Ontwerp een nieuw, speels Bravios-monster voor [veldtype]. Het heet [naam]. Het gedrag is [één concrete zin]. Gebruik [voorwerp, materiaal of silhouet] als opvallend hoofdkenmerk. Teken een 2D-zijaanzicht naar rechts met besliste vormen, zachte schaduw en een gezicht dat op 32 spelpixels leesbaar blijft. Laat drie afzonderlijke beelden zien voor rust, waarschuwing en aanval. Houd lichaamsschaal, kijkrichting en grondpunt in elk beeld gelijk. Geef de waarschuwing een eigen houding of silhouet. Lever de figuren met transparante achtergrond en zonder tekst.

[Monsterprofielen en beeldsignalen](monsters.md#toestanden-en-animatie)

### Variant op het Spookhuis

> Ontwerp een rustige 2D-achtergrond voor een gang in het Bravios-spookhuis. Gebruik diep paars voor muren en lambrisering, koeler lila voor boogramen en warm amber voor enkele kaarslichtpunten. Maak hoge ramen, houten panelen en eenvoudige schaduwen. Houd de onderste speelzone rustig en donker zodat een ivoorkleurig skelet en lichtlila spook goed leesbaar blijven. Lever visuele lagen los aan als dat mogelijk is. Laat speelbare objecten, tekst en interface weg.

[Spookhuisbeelden en kleuren](werelden.md#spookhuis)

### Transparante reeks voor een bouwonderdeel

> Maak een afgerond houten platform voor een kinderplatformspel in de stijl van de bijgevoegde Bravios-tegel. Toon het recht van de zijkant. Gebruik een lichte, vlakke bovenrand waar een figuurtje kan landen. Teken drie passende vakken met links, midden en rechts. Houd hoogte, grondpunt, materiaal, licht van linksboven en naden gelijk. Lever de beelden transparant en zonder schaduw die over aangrenzende tegels valt.

[Bestaande terreintegels en platformen](bouwonderdelen.md#terrein-en-blokken)

## Van ontwerp naar spelbestand

1. **Kies het profiel.** Zoek het personage-, vijand- of structuurbestand dat de afbeeldingen laadt.
2. **Controleer de maat.** Gebruik bij nieuwe frames voor een bestaand vel de afmetingen en framevolgorde uit het profiel. De monsterprofielen vermelden onder meer frameWidth, frameHeight, frames, fps en bounds.
3. **Controleer de randen.** Bekijk transparantie tegen zowel een rustige lichte achtergrond als een donkere. Let op lichte halo’s en accessoires die buiten het frame vallen.
4. **Bekijk op speelgrootte.** Controleer het portret in de kiezer, een tegel in het palet en een sprite in een echt veld. Schakel ook tussen links en rechts en tussen animaties.
5. **Toets de betekenis.** Kijk of iemand aan het beeld kan zien waar die kan landen, of een vijand gaat aanvallen en welke knop de volgende stap opent.

Een generatiebeeld kan als concept dienen. Snijd voor gebruik de juiste frames uit en leg de afmetingen en toestanden vast in het profiel. De spelregels staan in de engine. [Assetworkflow](../../public_html/assets/README.md) · [Vijandanimaties](../../public_html/gameplay/enemies/README.md#pngs-en-animaties) · [Personages aanpassen](../../public_html/gameplay/characters/README.md)
