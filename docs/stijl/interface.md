# Interface van Bravios

[Stijlgids](README.md) · [Portretten en houdingen](personages.md) · [Beeldprompts](prompts.md)

De interface gebruikt donkere tekst op lichte oppervlakken, afgeronde knoppen en paars voor de primaire actie. Een geselecteerd onderdeel krijgt een lichtpaarse achtergrond. De focusrand maakt zichtbaar waar je met toetsenbord of controller bent. Gebruik voor nieuwe onderdelen dezelfde vormen en kleuren. [Actuele stylesheet](../../public_html/engine/styles.css)

![Stalen voor donkere tekst, secundaire tekst, paarse actie, selectie, randen en focus](beelden/interface-kleuren.webp)

## Typografie en knoppen

Het spel gebruikt een afgeronde systeemletter met Trebuchet MS en de systeemletter als terugval. Hou labels kort en maak het werkwoord zichtbaar. **Speel je veld**, **Kamer maken**, **Meedoen met code** en **Verder bouwen** leggen elk een handeling uit.

| Onderdeel | Richtlijn |
| --- | --- |
| Hoofdtitel | Noem de plek of de taak, zoals **Mijn velden** of **Kies je karakter**. |
| Primaire knop | Gebruik paars voor de volgende handeling. Laat de knop zeggen wat er gebeurt. |
| Gewone knop | Gebruik een licht oppervlak en een rustige omlijning voor nevenacties. |
| Selectie | Combineer een kleurvlak met een duidelijke rand en een selectie-indicator. |
| Focus | Houd toetsenbord- en controllerfocus zichtbaar. Gebruik een vaste volgorde die met het raster overeenkomt. |
| Pictogram | Gebruik een tekstlabel of een toegankelijke naam voor besturing zoals menu, start, terug en pauze. |
| Status | Toon feedback naast de betreffende keuze. Bijvoorbeeld **Wachten op spelers** bij de kamerknoppen. |

Houd betekenis ook zonder kleur zichtbaar. Een actieve kaart kan een vinkje tonen. Een afgesloten route kan een slot en korte tekst krijgen. Een gevaar kan een eigen vorm of beweging hebben.

## Bouwer en speelstand

![Werkbalk en bouwpalet boven een geopend Spookhuis in de bouwer](beelden/spookhuis-bouwer.webp)

*In de bouwer staan het gereedschap, het personageportret en de afspeelknop boven het veld. Het palet toont pictogrammen en namen. De paarse aanduiding markeert de actieve keuze.*

![Speelstand van hetzelfde Spookhuis, met afstand tussen het speelveld en de HUD](beelden/spookhuis-spel.webp)

*In de speelstand maakt het bouwpalet plaats voor bediening en spelstatus. De HUD toont onder meer leven en schietkracht. De meters hebben verschillende kleuren én een label.* [HUD-uitleg](../other/architecture/hud.md)

## Voorstel voor start en spelerkeuze

De huidige start bevat kaarten voor avonturen, bouwen, samen spelen en kleine games. Het werkbalkmenu **Levels en instellingen** voert daarnaast naar veel van dezelfde onderdelen. De volgende indeling is een ontwerpvoorstel. [Actuele schermen](../../public_html/index.html) · [Actuele routes](../../public_html/engine/app.mjs)

| Plek op het startscherm | Wat je daar vindt |
| --- | --- |
| **Spelen** | Verder met je avontuur, andere avonturen, kleine games en het 3D-voorbeeld |
| **Bouwen** | Verder bouwen, nieuw veld, mijn velden en mijn werelden |
| **Samen spelen** | Kamer maken, meedoen met een code en Get Him |
| **Speel als …** | Je huidige personage en toegang tot de gezamenlijke kiezer en karaktermaker |
| **Instellingen** | Geluid, beeld, bediening en hulp |

Toon **Spelen**, **Bouwen** en **Samen spelen** samen aan het begin van het scherm. Gebruik daar één herkenbare illustratie of compacte ingangen. Laat grote wereldkaarten en campagne-illustraties meer ruimte innemen zodra de speler daar bewust op klikt.

### Dezelfde spelerkeuze op elke plek

1. Toon naast het portret de naam van het gekozen personage.
2. Open vanuit het portret in de bouwer of op de startpagina dezelfde kiezer.
3. Laat spelers in het raster een personage selecteren. **Gebruik dit personage** bevestigt de keuze.
4. Onthoud de keuze, zodat **Speel je veld** direct kan starten. Vraag gericht om een geschikt personage als een 3D-veld een 3D-model vereist.
5. Laat **Terug**, **Esc** en de terugknop van de controller naar het vorige scherm teruggaan. Zet focus terug op de knop waarmee de kiezer openging.

Gebruik portretten met dezelfde uitsnede en visuele schaal. Laat naam en selectie in de interface staan, zodat hetzelfde portret in het startscherm, het bouwveld en de kamer past. [Voorbeelden uit de personagecatalogus](personages.md)
