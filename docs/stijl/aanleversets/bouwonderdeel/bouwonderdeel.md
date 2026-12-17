# Een bouwonderdeel voor Bravios

![Platform, rotshelling en buisingang uit Bravios met een maatschets van een tegel en het tekengebied](bouwonderdeel-referentie.png)

## Technische details

| Onderdeel | Specificatie |
| --- | --- |
| Speelraster | Eén tegel meet **32 × 32 spelpixels**. Bepaal eerst welke rand de speler raakt, waar de speler landt en van welke kant een opening bruikbaar is. |
| Beeld en plaatsing | `bounds: [links, boven, breedte, hoogte]` beschrijft het tekengebied in spelpixels vanaf de linkerbovenhoek van de tegel. Het getoonde platform gebruikt een bron-PNG van **120 × 144 px** en `bounds: [-4, -12, 40, 48]`. Andere onderdelen kunnen andere waarden hebben. |
| Botsing | In `structure.json` bepaalt `collision` wat vast, doorlaatbaar of gevaarlijk is. `topOffset` geeft aan hoeveel spelpixels onder de tegelrand de bovenzijde ligt. Plaats de zichtbare contactrand op het bedoelde oppervlak. |
| Varianten | Bij een bestaande tegel volg je `visuals` in het profiel. Dat kan bijvoorbeeld een thema, binnenvariant of editorbeeld bevatten. Voor beweging komen gelijke frames horizontaal naast elkaar in één transparante PNG. |
| Aansluitend terrein | Voor grond en bakstenen met een `terrain`-vel gebruikt Bravios **5 × 4** cellen met twintig varianten. Gebruik het bestaande vel voor de volgorde. Controleer randen met twee of meer vakken naast en onder elkaar. |

Geef bij een buis aan wat de openingsrichting is, bijvoorbeeld boven. Geef bij een mechaniek aan welk deel beweegt of ingedrukt wordt. Voor een tegel met twee toestanden blijft de aansluiting op het raster in beide beelden gelijk.

## Opdracht voor ChatGPT

> Maak [onderdeel] voor het 2D-spel Bravios in [thema of materiaal]. De speler gebruikt het om [handeling]. Gebruik de maatvoering van het bijgevoegde voorbeeld met [maat van het bronbeeld of bestaande profiel]. De [bovenrand, opening of gevarenzone] moet duidelijk zichtbaar zijn op een tegel van 32 × 32 spelpixels. Maak [benodigde varianten of toestanden] met dezelfde positie en schaal. Lever transparante PNG’s zonder hulplijnen en tekst.

Controleer het beeld in het palet en in een testveld. Leg meerdere aansluitende tegels naast elkaar als het beeld doorloopt. [Structuurformaten](../../../../public_html/gameplay/STRUCTURES.md) · [Voorbeeldprofiel van het platform](../../../../public_html/gameplay/platforms/platform/structure.json)
