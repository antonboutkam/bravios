# Platformer-soundpack

Zes muziekloops en 35 korte geluiden voor een speelse platformgame.

## Muziek per wereld

In `muziek/` vind je OGG Vorbis-bestanden in stereo op 44,1 kHz. Zet de herhaalfunctie aan in je game-engine of audiospeler. De overgang van het einde naar het begin zit in elk bestand.

| Wereld | Bestand | Klank | Duur | Start in luisterdemo |
| --- | --- | --- | ---: | ---: |
| Spookhuis | `spookhuis.ogg` | Griezelige muziekdoos in driekwartsmaat | 28.2 s | 0:00 |
| Onderwaterwereld | `onderwater.ogg` | Zachte, zwevende klanken met bubbels | 25.3 s | 0:05 |
| Kasteel | `kasteel.ogg` | Ridderlijk thema met trommels | 32.5 s | 0:10 |
| Gekke wereld | `gekke_wereld.ogg` | Springerig deuntje met speelgoedachtige klanken | 28.4 s | 0:15 |
| Onderstebovenwereld | `ondersteboven.ogg` | Gespiegeld kasteelmotief en achterwaarts aanzwellende klanken | 30.0 s | 0:20 |
| Pinballwereld | `pinball_wereld.ogg` | Snelle arcadegroove met een stuiterende baslijn | 25.9 s | 0:25 |

De luisterdemo heet `platformer-soundpack-preview.mp3`. Vanaf 0:30 hoor je een selectie van effecten en de jingle voor het einde van een level.

## Geluidseffecten en jingles

Alle effecten staan als mono-WAV op 44,1 kHz en 16 bit. Speel ze één keer per gebeurtenis af.

| Map in `sfx/` | Inhoud |
| --- | --- |
| `speler/` | Drie muntjesvarianten, edelsteen, sleutel, sprong, dubbele sprong, landing, geraakt worden, afgaan en een menukeuze |
| `monsters/` | Slijmmonster, spook en harnasridder, elk met een eigen aanval, treffer en nederlaag |
| `werelden/` | Krakende deur voor het spookhuis, bubbels en een duik voor onder water, kasteelhek, veer voor de gekke wereld en twee geluiden voor het omkeren van de zwaartekracht |
| `pinball/` | Lancering, twee bumperklanken, een schuifgeluid voor de wereld en het geluid van een verloren bal |
| `jingles/` | Checkpoint, level gehaald en game over |

Wissel de drie muntjesvarianten af als de speler snel achter elkaar munten pakt.

### Pinball met een bewegende wereld

- Speel `pinball_lancering.wav` bij de start van de bal en `pinball_bumper_01.wav` of `pinball_bumper_02.wav` bij een botsing met een bumper.
- Speel `pinball_wereld_schuift.wav` wanneer de wereld begint te schuiven of abrupt van richting verandert. Houd dit effect zachter dan de bumperklanken.

## Gebruiksrechten

Alle audio is speciaal voor dit pakket gecomponeerd en gesynthetiseerd. Je mag de bestanden gebruiken, aanpassen en verspreiden, ook in commerciële games en zonder verplichte naamsvermelding.
