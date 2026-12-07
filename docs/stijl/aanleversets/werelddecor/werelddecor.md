# Een 2D-achtergrond of werelddecor voor Bravios

![Spookhuis in het spel en een schema met drie dieptelagen achter het speelvlak](werelddecor-referentie.png)

## Technische details

| Onderdeel | Specificatie |
| --- | --- |
| Sfeerproef | Gebruik **16:9**, bijvoorbeeld **1920 × 1080 px**, als richtmaat voor één overzichtsbeeld. Kies een palet en toon waar zich het rustige gebied achter de speelroute bevindt. |
| Afzonderlijke beelden | Gebruik bij een concept met meerdere lagen hetzelfde canvas per laag. Lever de basis als dekkend beeld en de verre, middelste en nabije laag als losse PNG’s met transparantie. |
| Diepte | Gebruik minder contrast en detail in de verre laag. Nabije decoratie mag scherper en groter worden. Test of personages, muntjes en gevaren zichtbaar blijven in de speelzone. |
| Herhaling | Geef een horizontaal herhalende laag passende linker- en rechterranden. Leg twee kopieën naast elkaar om de naad te controleren. |
| Huidige 2D-renderer | De standaard veldachtergrond wordt in code getekend. De drie dieptelagen herhalen om de **768 spelpixels** en schuiven mee met **12%, 38% en 76%** van de camerasnelheid. Dit zijn waarden van de renderer. Voor inzet van losse nieuwe lagen is een koppeling in de renderer nodig. |

## Opdracht voor ChatGPT

> Maak een 2D-achtergrond voor [veldtype] in Bravios. Gebruik [plaats, sfeer, kleuren en lichtbron]. Gebruik de screenshot voor de leesbaarheid van het speelvlak. Plaats [motieven] in de verre laag, [motieven] in het midden en [motieven] dichtbij. Houd het gebied achter de speelroute rustig. Lever [één sfeerproef in 16:9 of afzonderlijke beelden op hetzelfde canvas]. Laat speelbare objecten, tekst en interface weg. Laat de linker- en rechterrand aansluiten voor de lagen die horizontaal herhalen.

Bekijk het decor met een speler en een gevaar ervoor en wissel tussen een lichte en donkere scène als beide in de wereld voorkomen. [Bestaande werelden](../../werelden.md) · [Dieptelagen in de renderer](../../../../public_html/engine/depth-backgrounds.mjs)
