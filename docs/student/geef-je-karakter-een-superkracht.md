# Geef je karakter een superkracht

In les 1 tekende je een eigen monster of held. Vandaag geef je datzelfde karakter een kracht. Je kiest één versie. Aan het einde kan iemand anders jouw karakter installeren, de E-knop indrukken en zien wat jij hebt bedacht.

## 1. Bewaar je karakter en haal de lesversie op

1. Kopieer in Verkenner je hele karaktermap naar een plek buiten het spel, bijvoorbeeld Documenten. Open de kopie en zoek je portret en `character.json`. Noteer je karakter-ID. In deze uitleg heet ons voorbeeld `nova`.
2. Open in VS Code via **Bestand → Map openen** de Bravios-map met `package.json`. Kies **Terminal → Nieuwe terminal**. Controleer met de volgende twee regels welke kopie je gebruikt.

   ```powershell
   git status -sb
   git remote -v
   ```

3. Bij een schone kopie op `main` met de Bravios-repository als `origin` kun je kiezen. Typ in de terminal `git pull --ff-only origin main`. Of open in VS Code **Broncodebeheer → … → Pull**. Controleer het bericht over de update. Staat er al *Already up to date*? Dan heb je de beschikbare Git-versie al.
4. Heb je een oude ZIP zonder Git-map, een andere branch, een fork die achterloopt of een melding over lokale wijzigingen? Bewaar je oude project. Open een terminal in een andere map en haal een nieuwe kopie op met `git clone https://github.com/antonboutkam/bravios.git bravios-les2`. Open de nieuwe map in VS Code. Zet je bewaarde karaktermap onder `public_html/gameplay/characters/`. Open daar `characters.json` en voeg jouw ID één keer toe aan de bestaande lijst. Laat de andere namen staan.
5. Kijk in `public_html/engine/characters/`. Staat daar `superpowers.mjs` en vind je in `callbacks.mjs` de naam `usePower`? Dan zit de uitbreiding al in jouw spel en kun je direct door naar stap 2 met de [proefbaan](superkracht-proefbaan.json). Anders pak je **lespakket-superkrachten.zip** van de lespagina uit. Kopieer `installeer-superkrachten.cjs` naast `package.json` en voer onderstaande regel uit. Bewaar ook het bestand `superkracht-proefbaan.json`. De installer controleert de versie van de spelmotor en geeft aan of de krachten beschikbaar zijn.

   ```powershell
   node installeer-superkrachten.cjs
   ```

## 2. Koppel de E-knop

Open de map van jouw karakter in VS Code. Open `character.json`. Heeft het bestand al een onderdeel `callbacks`? Pas daarin alleen `onSpecial` aan. Ontbreekt `callbacks`? Voeg het onderstaande veld toe binnen de buitenste accolades. Tussen twee velden staat een komma.

```json
"callbacks": {
  "onSpecial": "gebruikKracht"
}
```

Open of maak `callbacks.js` naast `character.json`. Het woord vóór de punt heeft een **s** aan het einde. Gebruik de naam `gebruikKracht` precies zoals die in je JSON staat. Laat functies die nog aan andere gebeurtenissen zijn gekoppeld staan. Gebruik één versie van de functie hieronder.

## 3. Kies één kracht

| Kracht | Jouw opdracht in de functie | Zo zie je de werking |
| --- | --- | --- |
| Stuiterboon | `context.usePower('bean')` | Schiet naar het eerste monster. Probeer daarna de muur van dichtbij. De boon raakt één gewone vijand of kaatst één keer. Na zes tegels is hij weg. |
| Stroopbel | `context.usePower('syrup')` | Druk op E bij de start, kijk naar rechts. De gele plas blijft twee seconden liggen. Het monster beweegt binnen de plas op halve snelheid en daarbuiten weer normaal. |
| Bliksemstart | `context.usePower('dash')` | Laat de pijltjes los en druk op E. Je schiet op vrije grond twee tegels in je kijkrichting. Probeer het ook vlak voor je landt. De kracht wacht maximaal één seconde op de grond. |
| Maanlaarzen | Kies tussen `'boost'` en `'glide'` met de code hieronder. | Druk staand op E voor een extra sprong. Spring in een nieuwe ronde gewoon omhoog en druk op E terwijl je valt. Nu daal je maximaal één seconde rustig. |
| Krijtwolk | `context.usePower('cloud')` | Druk op E op de grond voor een opstapje schuin voor je. Bij een val komt de wolk onder je voeten. Je kunt erop landen. Na twee seconden verdwijnt hij. In samenspel kan ook de ander erop staan. |

**Voorbeeld voor de krijtwolk**. Voor de boon, stroop of bliksemstart vervang je `'cloud'` en de meldingen door jouw keuze. De functie krijgt van het spel een antwoord. Bij `true` is je verzoek geaccepteerd. Bij `false` ontbreekt bijvoorbeeld de vrije plek om de wolk te plaatsen.

```js
export function gebruikKracht(context) {
  if (context.usePower('cloud')) {
    context.showMessage('Spring op mijn wolk!', 2);
  } else {
    context.showMessage('Zoek een vrije plek.', 2);
  }
}
```

**Voorbeeld voor de maanlaarzen**. Het spel vult `context.player.falling` in. Een vallend karakter krijgt een ander effect als je op E drukt.

```js
export function gebruikKracht(context) {
  if (context.player.falling) {
    if (context.usePower('glide')) {
      context.showMessage('Zachte landing!', 2);
    }
  } else if (context.usePower('boost')) {
    context.showMessage('Maansprong!', 2);
  }
}
```

**Maak de kracht van jou.** Verzin bijvoorbeeld een naam voor de aanval van jouw monster. Geef daarna bij dezelfde kracht twee verschillende reacties. Een krijtwolk kan op de grond een opstapje heten en in de lucht een reddingswolk. Met `context.player.grounded` lees je of je op de grond staat. De spelmotor accepteert bij één druk op E hoogstens één nieuw krachteffect. Ook twee opdrachten achter elkaar delen deze grens.

**Nerd alert.** Het woord *callback* betekent hier dat het spel jouw functie aanroept. Daarom schrijf je in JSON de functienaam zonder haakjes. In de functie zet je juist wél haakjes achter `usePower` om het effect aan te vragen.

**Hulpprompt.** “Mijn karakter is een [beschrijving] met de kracht [naam]. Bedenk twee situaties waarin dezelfde kracht anders aanvoelt. Geef me een hint om met één if-statement te kiezen. Ik schrijf de code zelf.”

## 4. Speel de proefbaan

1. Sla beide bestanden op. Voer in de projectterminal de twee opdrachten hieronder na elkaar uit. Wacht bij de eerste opdracht op een succesvolle karaktercontrole. Het tweede commando start de lokale webserver. Laat die terminal open.

   ```powershell
   npm.cmd run characters:prepare
   node server/server.js
   ```

2. Open **http://localhost:8080** en kies **Bouw je eigen veld**. Open menu **☰ → Bouwen · de spelmaker → Huidig veld aanpassen en bewaren → Open levelbestand**. Selecteer `superkracht-proefbaan.json` in de bestandskiezer. Bevestig in het spel met **Open level**. Zodra je **Levelbestand geopend!** ziet, kies je **Speel je level** en daarna je eigen karakter.
3. Beweeg met de pijltjes en spring met de spatiebalk. Doe de proef uit de tabel. Noteer in je eigen woorden wat je zag. Een zichtbare melding en een werkend effect kun je apart controleren.
4. Houd E ingedrukt. Laat E los en druk meteen opnieuw. Wacht acht seconden actieve speeltijd, laat los en druk weer op E. Noteer op welk moment je de kracht opnieuw kreeg.
5. Probeer een grens van je kracht uit. Schiet bijvoorbeeld op een muur, probeer een bezette plek voor je wolk of gebruik de maanlaarzen tijdens het dalen. Leg uit hoe een andere speler je kracht kan ontwijken of gebruiken.
6. Verander je eigen code. Sla op en voer de karaktercontrole uit in een **tweede terminal**. Ververs de browser met F5. Kies in het startscherm weer **Bouw je eigen veld**. Zie je de proefbaan nog? Klik op **Speel je level** en kies je monster. Is een ander veld geopend? Laad de proefbaan opnieuw zoals hierboven. Vergelijk je voorspelling met wat je ziet.

| Dit zie je | Zo controleer je het |
| --- | --- |
| Mijn monster staat niet bij de keuze | Vergelijk mapnaam, ID in `character.json` en naam in `characters.json`. Controleer de bestanden bij `poses` en `portrait`. |
| Bij de karaktercontrole staat een fout | Lees het eerste bestandspad in de fout. Controleer JSON-komma’s en of de geëxporteerde functie precies `gebruikKracht` heet. |
| E gumt een blok uit | Je zit in de bouwer. Kies **Speel je level**. |
| De melding zegt dat `usePower` ontbreekt | Controleer de installatie van het lespakket in dezelfde projectmap als de server. Ververs de lokale browserpagina en begin een nieuwe ronde. |

## 5. Lever je monster in

Volg de laatste opdracht in **Bravios 2**. Pak de hele map van je eigen karakter in, inclusief afbeeldingen, `character.json` en `callbacks.js`. Voeg het gevraagde testverslag en het bewijs van je werkende kracht toe. Voor Nova bevat de map `superkracht-nova` de karaktermap `nova`, een ingevuld `testverslag.md` en je bewijs. Gebruik bijvoorbeeld `effect.png` en `grens.png`, of één korte `bewijs.mp4` of `bewijs.webm`. Maak van de inlevermap een ZIP en open die één keer zelf. Kan de ontvanger jouw monster zien én de functie terugvinden? Selecteer het bestand bij de inleveropdracht, rond de inzending af en controleer de bevestiging.
