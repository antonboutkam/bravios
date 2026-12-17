# Bouwonderdelen en beloningen

[Stijlgids](README.md) · [Werelden](werelden.md) · [Technische structuurprofielen](../../public_html/gameplay/STRUCTURES.md)

De bouwer gebruikt een raster van 32 spelpixels per tegel. De speler moet in het palet én in het veld snel zien of iets een vloer, ingang, gevaar of beloning is. Geef ieder item een eigen hoofdvorm en toon vooral het deel waarmee de speler iets doet. Eén duidelijke bovenrand op een platform helpt meer dan extra textuur op het hele vlak.

De beeldplaten hieronder tonen **alle 73 structuurprofielen**. Ze gebruiken een zichtbaar voorbeeldframe uit het profiel. Bij samengestelde onderdelen, zoals een kettingval met anker, bouwt de engine de uiteindelijke vorm uit meer delen op. Sommige structuurprofielen worden door een campagne gebruikt of stellen een gewijzigde toestand voor, zoals een gebruikt vraagblok. [Structuurregister](../../public_html/gameplay/structures.json)

## Terrein en blokken

![Terreinprofielen met grond, platform, stekels, lava, rotsblokken, hellingen en wolkenblok](beelden/bouw-terrain.webp)

![Baksteen, vraagblokken en bonenstaakonderdelen uit het structuurregister](beelden/bouw-blocks.webp)

| Onderdeel | Visuele afspraak |
| --- | --- |
| Grond en platform | Maak de bovenrand helder en laat opgestapelde vakken op elkaar aansluiten. |
| Rots en helling | De schuine rand geeft aan waar je voet landt. Houd de lijn ook in een donkere omgeving duidelijk. |
| Stekels en lava | Gebruik scherpe punten of een gloeiende rand dicht bij de trefzone. Een speler moet het gevaar vóór de sprong kunnen herkennen. |
| Vraagblok | Houd het vraagteken of het inhoudssymbool leesbaar in het palet. Na gebruik krijgt het blok een eigen uiterlijk. |
| Startplek en finish | De startplek is een neutrale vlag. De finish heeft een herkenbare vlag en stok. Kijk of de vlag in het veld voldoende contrasteert. |

![Tegel- en decoratlas met gras, aarde, doorgangen en wolk](beelden/spelblokken-en-decor.webp)

*Gedeeld bronvel met terrein en decor. De actuele structuurprofielen bepalen welk beeld of welke tegelatlas voor een blok wordt gebruikt.* [Bronvel](../../public_html/gameplay/platforms/images/terrain-sheet.png) · [Aansluitende terreintegels](../../public_html/engine/terrain.mjs)

## Buizen, grotten en markeringen

![Zestien buisprofielen met boven-, onder- en zijopeningen](beelden/bouw-pipes.webp)

![Open, afgesloten en verborgen grotingang](beelden/bouw-caves.webp)

![Startplek en finishvlag als afzonderlijke bouwonderdelen](beelden/bouw-markers.webp)

- **Buizen.** Toon de buisopening in de werkelijke richting. Geef gekoppelde in- en uitgangen in de bouwer dezelfde code.
- **Grotten.** Een open doorgang toont diepte, een afgesloten ingang een slot. De verborgen variant gebruikt een rotsuiterlijk met een markering in de bouwer.
- **Markeringen.** Gebruik de neutrale startplek voor ieder personage. Het spelerportret staat in de werkbalk.

## Mechanieken

![Springveer, bewegende blokken, lopende band, kettingvallen, schakelaars, liaan, donutplatform en vuurmolen](beelden/bouw-mechanisms.webp)

Maak duidelijk welk deel vastzit en welk deel beweegt. Laat een ketting, scharnier of band het bewegingspad uitleggen. Zo herkent de speler de draairichting van een slinger of kan die inschatten waar een bewegend platform uitkomt. Gebruik een aparte toestand voor een ingedrukte schakelaar of een platform dat begint te zakken.

![Gedeeld objectvel met onder andere stekels, veer, vlag en blokken](beelden/spelobjecten.webp)

[Origineel objectvel](../../public_html/gameplay/interactables/images/objects-sheet.png)

## Wonderland-structuren

![Wonderland-structuren, waaronder platforms, paddenstoelen, kristallen, portalen en schakelaars](beelden/bouw-wonderland.webp)

De namen op de plaat volgen de interne structuurprofielen. Grote paddenstoelen, kristallen en stijve schaakvormen maken de route herkenbaar. Een magische knop of poort krijgt een herkenbare vorm en een kleuraccent. Koppel een volgorde van kleuren waar mogelijk ook aan positie, teken of statusfeedback.

[Wonderland-veldontwerp](../other/design/wonderland/levels.md)

## Beloningen, helpers en rijdieren

![Bouwpaletvoorbeelden van beloningen, krachten, helper en rijdieren](beelden/beloningen-in-het-palet.webp)

| Groep | Voorbeelden | Waarop je let |
| --- | --- | --- |
| Verzamelbaar | Muntje, Ster, Rainbow ster | Een zelfstandig silhouet dat afsteekt tegen terrein en decor. |
| Bescherming en kracht | Paddenstoel, Vuurbloem, IJsbloem, Bubblegun | Laat kleur en vorm samenwerken. De bloem blijft herkenbaar, ook wanneer de speler kleur minder goed onderscheidt. |
| Verandering | Kattenbelletje, Achterstevoren, Rainbowfart, Jetpack | Toon het effect al in het icoon, zoals een bel, tegenovergestelde pijlen, een regenboog of een raket. |
| Vriendelijke helper | Paddenstoelenmannetje | Gebruik een toegankelijke houding, duidelijke ogen en een zichtbaar cadeautje. |
| Rijdieren en voertuig | Dino, Quad, Dolfijn, Zeepaardje | Houd de plek waar de speler zit en de kijkrichting van het rijdier herkenbaar. |

![Oorspronkelijk gedeeld beloningenvel](beelden/beloningen.webp)

*Het bronvel toont oudere en gedeelde vormen. Het paletvoorbeeld erboven komt uit de actuele tegelrenderer.* [Origineel beloningenvel](../../public_html/gameplay/powerups/images/rewards-sheet.png) · [Tegelrenderer](../../public_html/engine/art.mjs)
