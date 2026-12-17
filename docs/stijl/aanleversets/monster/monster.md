# Een monster of baas voor Bravios

![Bestaande animatie van het Spookje met een frameraster en tekening van het botsingsvak](monster-referentie.png)

## Technische details

| Onderdeel | Specificatie |
| --- | --- |
| Schaal in het veld | Vergelijk de vorm met een tegel van **32 × 32 spelpixels**. Een grote baas kan meerdere tegels innemen. Kies een silhouet, gezicht of accent dat tijdens het spelen herkenbaar blijft. |
| Beweging | Gebruik één kijkrichting en een vast referentiepunt per reeks. Voor een loper is dat het grondcontact. Voor een vlieger kan het het midden van het lichaam zijn. Gebruik voor een vervanging de richting van het bestaande profiel. |
| Toestanden | `idle` is het verplichte terugvalbeeld in het profiel. Extra beelden volgen het bestaande gedrag. Voor een baas zijn waarschuwing, aanval en een kwetsbare houding mogelijke beeldopdrachten. |
| Spritevel | Per toestand één transparante PNG. Zet de frames horizontaal op een rij, aaneengesloten in gelijke cellen. Totale breedte = `frameWidth × frames`. Totale hoogte = `frameHeight`. Voor één stilstaand beeld gebruik je `frames: 1` en `fps: 0`. |
| Botsingsvak | `size` geeft de afmetingen van het botsingsvak. `bodyWidth` en `bodyHeight` geven het referentievak waarvoor de animatie is gemaakt. `bounds: [links, boven, breedte, hoogte]` plaatst het beeld ten opzichte van de linkerbovenhoek van dat vak. Positie en afmetingen in `bounds` zijn spelpixels. |

Het **Spookje** gebruikt voor `chase` acht frames van **64 × 62 px**, dus één PNG van **512 × 62 px** op **10 fps**. Het botsingsvak is **28 × 27 spelpixels**. Met `bounds: [-2, -2, 32, 31]` begint het volledige beeld 2 spelpixels links en boven dat vak. De andere toestanden zijn `idle` met acht frames en `watched` met één beeld.

## Opdracht voor ChatGPT

> Ontwerp [naam], een [lopend, vliegend, zwemmend of stilstaand] monster voor [wereld]. Het herkenbare kenmerk is [vorm, gezicht of voorwerp]. In rust doet het [gedrag]. Vóór een aanval zie je [waarschuwing] en tijdens de aanval zie je [handeling]. Maak [toestanden en aantallen] op een transparant canvas van [breedte × hoogte] per frame. Houd [grondlijn of lichaamsmidden], schaal en kijkrichting per reeks gelijk. Lever de frames op volgorde. Laat botsingsvakken, rasters en tekst uit de spelbeelden.

Controleer of de waarschuwing op speelgrootte zichtbaar is. Controleer bij het samenstellen van het vel de celgrenzen en uitlijning met het botsingsvak. [Vijandformaten](../../../../public_html/gameplay/enemies/README.md#pngs-en-animaties) · [Voorbeeldprofiel van het Spookje](../../../../public_html/gameplay/enemies/game/ghost/enemy.json)
