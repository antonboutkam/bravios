# Bravios — spelen, bouwen en leren programmeren

![Bravios-logo](public_html/assets/scenery/ui/logo.png)

Bravios is een Nederlandstalige platformgame met een 2D-levelbouwer en 3D-velden met een eigen blokkenbouwer. Bouw een parcours, verzamel muntjes, ontwijk vijanden en haal de finish. Je kunt ook eigen werelden en personages maken en campagnes en kleine games spelen.

Voor eerstejaars studenten mbo niveau 4 Software Development: begin bij de [studentenhandleiding](docs/student/README.md). Daar vind je installatie, starten en een eerste uitleg van de broncode.

## Waar werk je als student?

Begin bij [gameplay](public_html/gameplay/README.md). De projectindeling is:

```text
bravios/
  public_html/
    index.html
    engine/            ← spelcode, opmaak en tests
    gameplay/          ← bewerkbare spelonderdelen
      characters/
      enemies/
      platforms/
      obstacles/
      powerups/
      interactables/
    assets/
      backgrounds/
      scenery/
      effects/
      music/
      sounds/
    speel.html         ← gegenereerde offlineversie
```

Voor tekeningen en bestaande eigenschappen werk je in `public_html/gameplay/`; achtergronden, decor en audio staan onder `public_html/assets/`. Voor nieuwe spelregels werk je, samen met je docent, in [engine/](public_html/engine/README.md). Startcommando’s voer je altijd uit vanuit de projectmap met `package.json`. De webserver blijft `public_html/` aanbieden.

## Lokaal starten

Op Windows kun je dubbelklikken op **`start-server.bat`**. Dit kiest automatisch PHP, Python of Node.js, afhankelijk van wat geïnstalleerd is.

Of open een terminal in de projectmap en kies één van deze commando’s:

| Omgeving | Commando |
| --- | --- |
| Python 3 | `python server/server.py` (op macOS/Linux meestal `python3`) |
| PHP 8.1+ | `php server/server.php` |
| Node.js 18+ | `node server/server.js` of `npm start` |

Eén van deze omgevingen is voldoende. Extra pakketten installeren is niet nodig. Open **http://localhost:8080** en stop met Ctrl+C. Samenspel vereist de PHP-server. Eigen velden en werelden worden automatisch in **Mijn velden** en **Mijn werelden** bijgewerkt. PHP en Node bewaren ook een serverkopie; Python en de offline versie bewaren alleen in de browser. Zie de [installatie-instructies](docs/student/installatie/README.md) en de [startinstructies](docs/student/starten.md) voor hulp.

## Taartgooien in 3D

Kies **Kleine games → Taartgooien · 3D**. Speel tegen de computer of met twee spelers op één scherm. Haal taarten bij je bakkerskar, gooi en wijk uit. Eerst zeven raak wint. [Bediening en spelregels](public_html/engine/games/cake-throw/README.md).

## 3D proberen

Kies op het startscherm **Speel 3D-voorbeeld**, of maak een kopie via **Bouw een wereld → Voorbeeldwereld met 3D**. Kies **Spelen** om de zwevende tuinen te bezoeken of **Veld inrichten** om in 3D te bouwen. Een wereld met een 3D-veld is alleen speelbaar met personages met een 3D-model; de eerste modellen zijn Boaz en Ravi. [Uitleg en modelbestanden](docs/other/architecture/platformer3d.md).

## Documentatie

- [Stijlgids van Bravios](docs/stijl/README.md) met veldvoorbeelden, personages, monsters, bouwonderdelen en beeldprompts.
- [Structuren aanpassen](public_html/gameplay/STRUCTURES.md): bouwblokken, buizen, mechanismen en hun JSON/PNG-bestanden.
- [Vijanden en bazen aanpassen](public_html/gameplay/enemies/README.md): eigenschappen in JSON en animaties in PNG.
- [Studentenhandleiding](docs/student/README.md): installatie, starten, broncode en werking.
- [Uitgebreide spelhandleiding](docs/student/spelhandleiding.md): bediening, bouwen en spelmogelijkheden.
- [Technische architectuur](docs/other/architecture/architectuur.md): modules, opslag en resources.
- [Technische installatie en commando’s](docs/other/installation/README.md): servers, offlinebuild en tests.
- [Deployen naar devroc.nl](docs/other/installation/devroc.md): uitrollen via `roc-deploy`, serverinstellingen en de GitHub-webhook.
- [Werken met code-assistenten](docs/other/agents/README.md): wegwijzer voor ontwikkelwerk.
- [Documentatieoverzicht](docs/README.md): indeling van alle documentatie.
- [Archief](docs/archive/README.md): eerdere ontwikkelrapporten, metingen en opdrachten.


## Handleidingen bij de spelonderdelen

Studenten kunnen beginnen bij [de gameplay](public_html/gameplay/README.md). Elke onderdeelcategorie, concrete karakter-/vijand-/baas-/structuurmap en afbeeldingsmap bevat een Nederlandse README met toevoegstappen, instellingen, registratie en controles. Voor kleine games, wereldkaarten en gedeelde afbeeldingen staat ook aangegeven welke code naast een map of JSON-bestand nodig is.
