# Een vast 2D-personage voor Bravios

![Boaz als spelvoorbeeld en een schema met canvas, middenlijn en grondlijn](personage-referentie.png)

## Technische details

| Onderdeel | Specificatie |
| --- | --- |
| Referentie | Begin met het hele lichaam in een rustige pose. Leg bijvoorbeeld de hoofdhoogte ten opzichte van het hele lichaam vast. Voor een cartoonesk personage is 3,5 hoofden hoog een voorbeeld. Houd schoenen, handen en ledematen in alle beelden op dezelfde schaal. |
| Portret | Vierkant **1:1**, bijvoorbeeld 512 × 512 px. Hoofd en schouders zijn goed leesbaar op kleine schaal. Het bestaande portretbestand van Boaz toont zijn hele lichaam. Exporteer als `portrait.png`. |
| Spelbeelden | Losse **PNG’s met transparantie**. **3:4** is een richtmaat, bijvoorbeeld 768 × 1024 px als werkformaat. Laat ruimte voor de breedste pose en kies één canvasmaat voor de hele reeks. Bravios verkleint spelbeelden bij het laden tot maximaal 384 px aan de lange zijde. |
| Uitlijning | Zijwaartse poses kijken naar rechts. Bravios spiegelt de beelden voor links. Zet de heupen in de rustpose rond het midden. De steunvoet raakt bij grondcontact steeds dezelfde lijn, bijvoorbeeld op 90% van de hoogte. Bij de sprong teken je de houding in de lucht. Bij het rijden gebruik je het zadel als referentiepunt. |
| Animatie | Gebruik per wandel- of renreeks gelijke canvasafmetingen na de verkleining. Bravios gebruikt per reeks één gezamenlijke uitsnede. Vier frames zijn een bruikbaar begin en worden elk 90 ms getoond. Behoud kleur, licht, kijkhoek en lichaamsschaal. |

## Benodigde beelden

| Bestand of reeks | Inhoud |
| --- | --- |
| `idle.png` en `side.png` | Rust in vooraanzicht en rust in zijaanzicht. |
| `run.png` | Renpose, ook bruikbaar als terugvalbeeld. |
| `jump.png` en `land.png` | Sprong in de lucht en landing met gebogen knieën. |
| `victory.png` en `ride.png` | Winstgebaar en een zithouding voor een rijdier. |
| `walk.png`, `walk-1.png` enz. | Optionele wandelpose en reeks. Begin bijvoorbeeld met links voor, passage, rechts voor en passage. |
| `run-1.png` enz. | Optionele renreeks. Gebruik een langere pas en een actievere armbeweging dan bij wandelen. |

## Opdracht voor ChatGPT

> Maak 2D-spelbeelden voor Bravios. Mijn personage heet [naam]. Gebruik mijn bijgevoegde ontwerp voor het uiterlijk. Behoud [kapsel of hoofdvorm], [kleding en kleuren] en [herkenbaar detail]. De Bravios-plaat laat zien hoe ik het canvas en de zijwaartse poses wil uitlijnen. Maak eerst [gewenste pose of reeks]. Houd lichaamsverhoudingen, lijnstijl en lichtval van de referentie gelijk. Lever losse transparante PNG’s met het hele figuur in beeld en laat alle technische hulplijnen weg.

Controleer de frames als lus en bekijk de overgang van staan naar wandelen, springen en landen op speelgrootte. [Karakterbestanden en registratie](../../../../public_html/gameplay/characters/README.md)
