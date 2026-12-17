# Speelbare personages

[Stijlgids](README.md) · [Interface en spelerkeuze](interface.md) · [Beelden aanleveren](prompts.md)

Een personage is op drie schalen herkenbaar. In het menu helpt het portret, in het speelveld herken je de kleuren en de houding, en in een grotere illustratie mogen materiaal en gezicht meer detail krijgen. Leg per figuur twee of drie vaste kenmerken vast, zoals een kapsel, kledingkleur, hoofdvorm of accessoire. Gebruik die in iedere houding en elk aanzicht.

![De zes portretten uit de huidige karaktercatalogus](beelden/personages-portretten.webp)

| Naam in het profiel | ID | Beeldbestanden en gebruik |
| --- | --- | --- |
| **Boaz** | boaz | Portret, 2D-houdingen en 3D-model. [Profiel](../../public_html/gameplay/characters/boaz/character.json) |
| **Ravi** | ravi | Portret, 2D-houdingen en 3D-model. [Profiel](../../public_html/gameplay/characters/ravi/character.json) |
| **anton** | anton | Portret, 2D-houdingen en voorbeelden van karaktercallbacks. [Profiel](../../public_html/gameplay/characters/anton/character.json) · [Callbacks](../../public_html/gameplay/characters/anton/callbacks.js) |
| **Pixel** | pixel | Portret, 2D-houdingen en losse loop- en renframes. [Profiel](../../public_html/gameplay/characters/pixel/character.json) |
| **Blubbermonster** | blubbermonster | Speelbaar figuur met een eigen paars portret en 2D-houdingen. Het geregistreerde 3D-bestand is gelijk aan dat van Boaz. Blubberus is de naam van het afzonderlijke Wonderland-monster. [Profiel](../../public_html/gameplay/characters/blubbermonster/character.json) |
| **Pinball** | pinball | De bal gebruikt dezelfde PNG bij de verschillende houdingen. Het rollen komt uit de engine. [Profiel](../../public_html/gameplay/characters/pinball/character.json) · [Rolbeweging](../../public_html/engine/pinball.mjs) |

De hoofdletterspelling volgt de profielen. [Registratie](../../public_html/gameplay/characters/characters.json)

## Houdingen en gezichtsuitdrukking

![Boaz, Ravi en anton in rust, tijdens rennen, springen en overwinning](beelden/personages-houdingen-1.webp)

![Pixel, Blubbermonster en Pinball in rust, tijdens rennen, springen en overwinning](beelden/personages-houdingen-2.webp)

De beeldplaten tonen uitgesneden houdingen op kaartgrootte. Houd voor frames die in het spel wisselen de oorspronkelijke canvasafmetingen en het grondpunt gelijk. Leg de voeten op dezelfde lijn voor lopen en rennen. Behoud kleuren en verhoudingen wanneer armen, benen en accessoires van positie veranderen.

| Actie | Beeldsignaal dat op kleine schaal helpt |
| --- | --- |
| **Rust** | Een duidelijk profiel en herkenbare hoofdvorm. |
| **Lopen en rennen** | Verschil in paslengte, buiging van de knieën en armbeweging. |
| **Springen en landen** | Gebogen knieën bij afzet of landing. Maak het silhouet in de lucht herkenbaar. |
| **Rijden** | Verplaats de benen en handen naar het rijdier of voertuig. Houd zadel en voeten consistent tussen frames. |
| **Overwinning** | Een open gebaar of duidelijke gezichtsexpressie. |

[Bestandsnamen en framevolgorde](../../public_html/gameplay/characters/README.md)

## Bronillustraties van Boaz en Ravi

![Oorspronkelijke ontwerpillustratie van Boaz](beelden/bronillustratie-boaz.webp)

![Oorspronkelijke ontwerpillustratie van Ravi](beelden/bronillustratie-ravi.webp)

*De oorspronkelijke illustraties zijn bruikbaar als referentie voor identiteit en kleding. De kleinere portretten en poses bovenaan zijn de spelbestanden.* [Origineel Boaz](../other/design/source-images/Boaz.png) · [Origineel Ravi](../other/design/source-images/ravi.png)

## Karaktermaker

De karaktermaker combineert vier aparte lagen. Houd gezicht, schouders, voeten en bevestigingspunten op dezelfde plek als je een onderdeel vervangt. Zo blijft bijvoorbeeld een bril op het gezicht en sluit een nieuw paar schoenen onder de broek aan.

| Laag | Voorbeeldvel | Waarop je let |
| --- | --- | --- |
| Hoofden | ![Vel met hoofden](beelden/karaktermaker-heads.webp) | Hoofdvorm en aansluiting op de nek |
| Outfits | ![Vel met outfits](beelden/karaktermaker-outfits.webp) | Schouderlijn, taille en zichtbare handen |
| Schoenen | ![Vel met schoenen](beelden/karaktermaker-shoes.webp) | Zolen op één grondlijn |
| Accessoires | ![Vel met accessoires](beelden/karaktermaker-accessories.webp) | Plaatsing op hoofd, gezicht of lichaam |

[Originele onderdelen en hun indeling](../../public_html/gameplay/characters/custom/parts/README.md)

## Katvorm en dino

Beide gebruiken meerdere houdingen op één vel. De katvorm heeft acht rastervakken, de dino vier. Gebruik de bestaande framevolgorde als je een nieuw vel tekent.

![Katvorm met acht frames voor onder meer rust, rennen, springen, vallen en landen](beelden/katvorm.webp)

![Dino met vier frames voor rust, lopen en springen](beelden/dino.webp)

[Framevolgorde in de beeldloader](../../public_html/engine/look.mjs) · [Katvorm en dino](../../public_html/gameplay/characters/mounts/README.md)

## 3D

![Perspectiefbeelden van Boaz, Ravi, Blubbermonster en de gewone vijand in 3D](beelden/modellen-3d.webp)

Gebruik voor een eigen GLB dezelfde herkenbare vorm en kleurvlakken als in 2D. De extra aanzichten tonen waar kleuren en volumes om de zijkant of rug doorlopen. Controleer vorm, schaal, oriëntatie en houding in het spel wanneer je een model vervangt. De gewone vijand heeft een eigen 3D-model naast zijn 2D-sprites. [3D-modellen en technische eisen](../other/architecture/platformer3d.md)

*De huidige 3D-bestanden en perspectiefbeelden van Boaz en Blubbermonster zijn identiek. Op het 2D-portret hierboven zie je het eigen paarse uiterlijk van Blubbermonster.* [3D-voorbeeld Blubbermonster](../../public_html/gameplay/characters/blubbermonster/3d/previews/perspective.png)
