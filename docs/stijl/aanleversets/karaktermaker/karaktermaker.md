# Onderdelen voor de karaktermaker

![Schematische plaatsing van hoofd, outfit, schoenen en een bril op het canvas van de karaktermaker](karaktermaker-referentie.png)

## Technische details

De karaktermaker bouwt een figuur in vooraanzicht uit vier soorten onderdelen. Ontwerp een nieuw onderdeel boven op een bestaand samengesteld figuur. Leg de nek, schouders, enkels, zoollijn en ogen vast voordat je varianten tekent. Laat aansluitingen een beetje overlappen zodat de broekspijp en de schoen ook tijdens animatie aansluiten.

| Onderdeel | Plaatsing op het canvas van 320 × 400 px | Bestaand PNG-raster |
| --- | --- | --- |
| Hoofd | Vak van 164 × 164 px met linkerbovenhoek `(78, 22)`. Het zichtbare hoofd wordt daarin gecentreerd en onderaan uitgelijnd. | `heads.png` · 3 × 2 |
| Outfit | Vak van 216 × 160 px met linkerbovenhoek `(52, 171)`. De zichtbare outfit wordt daarin gecentreerd en onderaan uitgelijnd. | `outfits.png` · 4 × 2 |
| Schoenen | Vak van 140 × 53 px met linkerbovenhoek `(90, 319)`. Voor ski’s is het vak 210 px breed en horizontaal gecentreerd op het canvas. Zoollijn op y = 372. | `shoes.png` · 3 × 2, met aangepaste uitsneden voor clownsschoenen en ski’s |
| Accessoires | De plaatsing hangt af van het type en van de zichtbare hoofdmaat. Een bril volgt de ooglijn. | `accessories.png` · 4 × 3 |

Exporteer tijdens het ontwerpen ieder los onderdeel transparant. Bij opname in een bestaand vel werk je binnen de aangewezen cel. De karaktermaker snijdt de transparante buitenranden weg en plaatst de zichtbare vorm zelf. Let daarom op de verhouding tussen breedte en hoogte van het onderdeel, ook als je het broncanvas gelijk houdt.

## Opdracht voor ChatGPT

> Ontwerp [aantal] varianten van [hoofd, outfit, schoenen of accessoire] voor de Bravios-karaktermaker. Gebruik het vooraanzicht, de aansluiting en de plaats in het figuur van het bijgevoegde voorbeeld. Teken [uiterlijk, materiaal en kleur]. Lever per variant één transparante PNG met alleen het gevraagde onderdeel. Houd de aansluiting bij [nek, schouders, enkels of ogen] op dezelfde plek. Laat rasterlijnen en tekst weg.

Probeer het onderdeel met twee bestaande combinaties en bekijk ten minste één bewegende pose. [PNG-vellen en uitzonderingsuitsneden](../../../../public_html/gameplay/characters/custom/parts/README.md) · [Plaatsing in code](../../../../public_html/engine/characters/custom/maker.mjs)
