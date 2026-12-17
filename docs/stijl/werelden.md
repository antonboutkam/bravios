# Werelden en veldtypes

[Stijlgids](README.md) · [Bouwonderdelen](bouwonderdelen.md) · [Monsters](monsters.md)

Kies per veld een herkenbare achtergrond, een duidelijk dragend materiaal en één opvallende accentkleur voor belangrijke voorwerpen. De 2D-achtergronden hebben drie dieptelagen. Wat dichtbij lijkt schuift sneller mee dan wat ver weg staat. De kleuren hieronder komen uit de achtergrondrenderer. [Achtergrondpaletten en parallax](../../public_html/engine/depth-backgrounds.mjs)

![Kleurstalen van negen veldtypes, van groene heuvels tot onder water bij nacht](beelden/paletten-velden.webp)

## De negen veldtypes

De voorbeeldvelden hieronder zijn met de bestaande 2D-renderer getekend. Ze laten sfeer, terrein en herkenbare voorwerpen op het speelvlak zien.

![Proefvelden Groene heuvels, Zonsondergang en Sterrennacht](beelden/velden-buiten.webp)

![Proefvelden Winterlandschap, Maanlandschap en Binnen in het kasteel](beelden/velden-winter-maan-kasteel.webp)

![Proefvelden Spookhuis, Onder water en Onder water bij nacht](beelden/velden-spookhuis-en-water.webp)

| Omgeving | Herkenbaar aan | Voorbeeld |
| --- | --- | --- |
| **Groene heuvels** | Lichte blauwe lucht, groene heuvels en een frisse grasrand. Goud trekt de aandacht naar muntjes. | *De groene start* |
| **Zonsondergang** | Roze en abrikooskleurige lucht met warmbruine of paarse silhouetten. | *Bakstenen bij zonsondergang*, *Het wolkenpad* |
| **Sterrennacht** | Inktblauw, een koele maan, sterren en blauwgroene grond. Lichte voorwerpen tekenen scherp af. | *Katten in de nacht* |
| **Winterlandschap** | Lichte sneeuwranden, zachtblauwe diepte en donkere bomen. Een witte bovenrand markeert veilige grond. | *Sneeuwpret*, *De bevroren bergpas* |
| **Maanlandschap** | Donkerblauwe hemel, grijsblauwe rotsen en een helder silhouet zonder grasrand. | *De eerste maanreis* |
| **Binnen in het kasteel** | Donker metselwerk, grote bogen en ambere lichtpunten. Hete gevaren lichten rood en oranje op. | *Kasteel Vuursteen* |
| **Spookhuis** | Paarse wanden, boogramen, warme kaarsen en een houten vloer. Lichte vijanden zijn op afstand al herkenbaar. | Kies **Spookhuis** als omgeving in de bouwer |
| **Onder water** | Een turkooizen bovenkant, diepblauw onderaan en planten in verschillende dieptelagen. | *De blauwe baai* |
| **Onder water bij nacht** | Een donkere diepte met cyaan en groenblauwe lichtaccenten. Bewegende ogen en bellen blijven goed zichtbaar. | *De lichtgevende diepzee* |

[Velden van Het eerste spel en Het gekke spel](../../public_html/engine/levels.mjs) · [Velden van De avonturiers](../../public_html/engine/adventurers.mjs)

## Spookhuis

Gebruik aan de speelzijde een warme, geschroefde houten vloer met een lichte bovenrand. Zet bogen, lambrisering en kaarsen daarachter in koelere paarstinten. Laat het spookje licht lila zijn en het skelet ivoorkleurig. De paarse contour houdt de lichte figuren ook leesbaar boven hout en kaarslicht. Het spookje verandert zijn gezicht zodra iemand kijkt. Het skelet verraadt de achtervolging met zijn loopritme. [Vijandbeelden en spelgedrag](monsters.md#spookhuis)

![Het Spookhuis in de bouwer, met raster, houten vloer, Spookje en Skelet](beelden/spookhuis-bouwer.webp)

*Lokale screenshot van de bouwer. Het raster en de markering rond de gekozen tegel horen bij de interface.*

![Conceptillustratie van een spookhuis boven een mistige kloof](beelden/concept-spookhuis.webp)

*Conceptillustratie voor **Het Huis van de Verdwenen Vloer**. De touwbrug, spooklantaarn, verdwijnende planken en klokkentoren zijn ideeën uit dat ontwerp. Het huidige veldtype gebruikt de getekende binnenruimte en de twee plaatsbare vijanden.* [Oorspronkelijk spookhuisconcept](../other/design/spookhuis/spookhuis.md)

## Campagnekaarten

### De avonturiers

De kaart geeft een overzicht van vertakkingen langs weiden, water, kastelen, wolken en de maan. Wissel grote landschapsvormen af met rustige ruimte rond routepunten. Laat de routeknoppen en verbindingen op de illustratie goed afsteken.

![Kaartillustratie van De avonturiers voor de vertakkende route](beelden/campagne-avonturiers.webp)

*Kaartillustratie die de campagne gebruikt.* [Kaartbestand en gebruik](../../public_html/assets/backgrounds/worlds/adventure/README.md)

### Wonderland

Wonderland gebruikt bekende vormen op een onverwachte schaal. Paddenstoelen worden platforms, torens staan ondersteboven en eilanden zweven. De vier gebieden krijgen elk eigen motieven. Routepunten, zichtbare landingsranden en knoppen houden de bediening herkenbaar.

![Kaartillustratie van Wonderland](beelden/campagne-wonderland.webp)

![Kleurstalen van Paddenstoelenrijk, Schaakkasteel, Droomzee en Regenboogkristalkasteel](beelden/paletten-wonderland.webp)

![Paddenstoelenrijk, Schaakkasteel, Droomzee en Regenboogkristalkasteel uit de spelrenderer](beelden/velden-wonderland.webp)

| Gebied | Beeldmotieven | Voorbeeld |
| --- | --- | --- |
| **Paddenstoelenrijk** | Lila, roze en mint. Grote paddenstoelen, omgekeerde torens en zwevende eilandjes. | *Het paddenstoeldorp* |
| **Schaakkasteel** | Donkerpaars naast lichte blokken. Schaakstukken en spiraalvormen op de achtergrond. | *De omgekeerde laan* |
| **Droomzee** | Indigo met turquoise, zwevende vormen, schuimsporen en theekopjes. | *De theekopjeshaven* |
| **Regenboogkristalkasteel** | Paars met fel cyaan en verschillende kristalkleuren. | *De kleurenbrug*, *Het regenboogkristalkasteel* |

[Wonderland-veldontwerp](../other/design/wonderland/levels.md) · [Actuele veldnamen](../../public_html/engine/wonderland.mjs)

## Het gekke spel

De gedeelde achtergrondatlas bevat **theepotten**, **snoep**, **ruimte** en **kwallen**. De vreemde vormen geven sfeer. Een speelbare buis, een munt of een landingsplek blijft herkenbaar aan zijn eigen rand, symbool of kleur.

![Atlas met vier achtergronden voor Het gekke spel](beelden/gekke-achtergronden.webp)

[Originele atlas](../../public_html/assets/backgrounds/crazy-backgrounds.png)

## Decor gebruiken

Een boom, huisje of struik kan een herkenningspunt langs de route zijn. Herhaal kleine motieven, zet grote motieven verder uiteen en houd ruimte rond gevaren en sprongen. Gebruik zachtere randen voor achtergrondvormen. Een tak waarop je echt kunt landen krijgt de duidelijkere rand van een platform.

![Gedeeld decorvel met boom, struik, bloemen, stenen, wegwijzer en huis](beelden/bomen-bloemen-en-huis.webp)

[Origineel decorvel](../../public_html/assets/scenery/scenery-sheet.png)
