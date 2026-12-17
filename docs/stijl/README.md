# De stijl van Bravios

[Documentatieoverzicht](../README.md) · [Spelhandleiding](../student/spelhandleiding.md) · [Ontwerpbronnen](../other/design/README.md)

![Bravios · Samen op avontuur](../../public_html/assets/scenery/ui/logo-transparent.png)

Bravios is een vrolijk platform- en bouwspel. De spelwereld bestaat uit landschappen met diepte, duidelijke bouwblokken en kleine figuren met een eigen beweging. Groen, steen, sneeuw en water maken de omgeving herkenbaar. Een lichtgevende munt, een brandende lont of een open buis vertelt wat je op die plek kunt doen.

Deze gids beschrijft de huidige beeldtaal en geeft richtlijnen voor nieuw werk. De beeldplaten gebruiken bestaande spelbestanden. Bij conceptillustraties en voorstellen staat hun status in het bijschrift of de kop.

| Onderwerp | Wat je er vindt |
| --- | --- |
| [Werelden en veldtypes](werelden.md) | Negen omgevingen, kleurstalen, campagnekaarten en het Spookhuis |
| [Speelbare personages](personages.md) | De zes portretten, houdingen, karaktermaker, kat, dino en 3D-modellen |
| [Monsters en bazen](monsters.md) | Alle 50 vijandprofielen in beeld, met namen, gedragingen en voorbeelden van animaties |
| [Bouwonderdelen en beloningen](bouwonderdelen.md) | Blokken, buizen, vallen, grotten, magische objecten, beloningen en rijdieren |
| [Interface](interface.md) | Werkbalk, bouwpalet, HUD, typografie en het voorstel voor start en spelerkeuze |
| [Aanleversets](aanleversets/README.md) | Technische specificaties en één referentie-PNG per type beeld |
| [Beelden laten maken](prompts.md) | Aanleverspecificaties, kopieerbare prompts en controles in het spel |

## Herkenbare vormen

1. **Begin met het silhouet.** Herken een spook aan zijn zwevende onderrand, een skelet aan zijn botten en een stekelmonster aan zijn punten. Controleer het beeld op ongeveer één speelvak. In de 2D-engine is een tegel 32 spelpixels groot. [Tegelmaat in de engine](../../public_html/engine/engine.mjs)
2. **Gebruik details om gedrag te tonen.** Een robot laadt zichtbaar op, een bom heeft een brandende lont en een schildpad trekt zich terug in zijn schild. Eén pose of kleuraccent laat vaak al zien dat er iets verandert. [Monsteranimaties](monsters.md#toestanden-en-animatie)
3. **Geef figuren karakter.** Gebruik een gezicht, een duidelijk gebaar of een eigen tred. Een spannend monster mag nors of onvoorspelbaar kijken. Verzacht de vorm, het gezicht of de reactie op een treffer om de toon speels te houden.
4. **Houd de speelroute leesbaar.** Geef de bovenkant van een platform een duidelijke rand. Laat een echte opening eruitzien als een opening. Houd decor zachter van contrast dan personages, gevaren en beloningen.
5. **Geef ieder gebied een eigen combinatie van kleur en vorm.** Kaarslicht bij gebogen ramen, lichtblauw water met planten en grijze rotsen onder een donkere maanhemel zijn ook zonder tekst herkenbaar. [Veldtypes en paletten](werelden.md)

## Beeldlagen

| Laag | Rol | Voorbeeld |
| --- | --- | --- |
| Achtergrond | Plaats en sfeer | Maan, wolken, vensters of de contouren van een kasteel |
| Middelste decorlaag | Diepte en schaal | Heuvels, lambrisering of een rij bomen |
| Speelvlak | Route, botsingen en acties | Grond, platforms, buizen, monsters, muntjes |
| Interface | Keuze, voortgang en bediening | Bouwpalet, spelerportret, levensbalk en kamerknoppen |

![Spookhuis in de speelstand, met boogramen, kaarsen, houten vloer en een afzonderlijke HUD](beelden/spookhuis-spel.webp)

*Lokale screenshot van het huidige spel. Achter het speelvlak zie je vensters en kaarslicht. De lichte vijanden en de plankenvloer blijven ervoor leesbaar.*

## Welke bron pak je?

- **Een illustratie of interfacebeeld** hoort bij de bestaande beelden in de map *public_html/assets*. Oorspronkelijke ontwerpen, prompts en deze beeldplaten staan onder *docs*. [Assetoverzicht](../../public_html/assets/README.md)
- **Een personage** heeft een eigen profielbestand, portret en houdingen. Gebruik de portretten uit de catalogus als herkenbare bron voor nieuwe poses. [Karakterbestanden](../../public_html/gameplay/characters/README.md)
- **Een monster** heeft een profielbestand met de naam, afbeeldingstoestanden, afmetingen en regels voor bewegen of raken. [Vijandbestanden](../../public_html/gameplay/enemies/README.md)
- **Een bouwonderdeel** heeft meestal een profielbestand met beeld, gedrag en botsingsvorm. Sommige uitwerkingen, zoals de houten spookhuisvloer, worden door de spelcode getekend. [Structuurprofielen](../../public_html/gameplay/STRUCTURES.md) · [Spookhuis-tekenwerk](../../public_html/engine/haunted-art.mjs)

Een **conceptbeeld** legt sfeer of een idee vast. Een **sprite** is een uitgesneden spelbeeld, vaak één frame uit een animatie. Een **beeldplaat** zet bestaande voorbeelden naast elkaar voor vergelijking. Gebruik het originele bestand achter de beeldplaat voor een nieuwe bewerking.
