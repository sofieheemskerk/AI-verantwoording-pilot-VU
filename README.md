# AI-afspraken per toetsonderdeel (VU-versie)

Een webtool voor docenten en vakcoördinatoren aan de Vrije Universiteit Amsterdam. Per toetsonderdeel (bijvoorbeeld een paper, een onderzoeksvoorstel of een tentamen) bepaal je of generatieve AI is toegestaan. Je legt vast in welke vorm dat geldt en hoe je vaststelt wat de student zelf kan. Gemaakt voor het vak Onderzoeksvaardigheden (bachelor en master), maar ook bruikbaar voor andere vakken.

Afgeleid van de mbo-tool *AI-verantwoording exameninstrumenten* (ROC van Amsterdam – Flevoland, v0.26).

## Uitgangspunt

Volgens het **VU-kader Generatieve AI in het onderwijs (april 2025)** gaan studenten ervan uit dat ze **zonder AI** werken, tenzij expliciet iets anders is vermeld. Per vak moet duidelijk zijn:
- of AI is toegestaan en in welke vorm;
- welke afspraken gelden voor opdrachten en toetsing;
- hoe studenten hun AI-gebruik verantwoorden.

Dit is het omgekeerde van de mbo-versie (*toegestaan, tenzij*). De tool vraagt daarom altijd om een expliciet besluit.

## Opbouw

1. **Beslissen.** Eerst aanvullend beleid van de faculteit of opleiding (bindend) en het soort toetsonderdeel. Daarna twee aspecten, die apart worden beoordeeld:
   - **A · De opdracht: kwetsbaarheid.** De AI-check van eduapp. Setting plus toezicht bepalen de *baan* in de tweebaansbenadering: baan 1 is onder toezicht, baan 2 is buiten toezicht.
   - **B · De toets: validiteit.** Meten we nog wat we willen meten als de student AI gebruikt?
2. **Borgen.** Wat AI mag, wat de student zelf doet, de verantwoording en de borging van beheersing: verdediging, live analyse, scenariovraag en procescontrole met tussenproducten.
3. **Vastleggen.** De afspraken voor de student, de instructie voor beoordelaars, een tekst voor de studiehandleiding en Canvas, de actielijst en de vaststelling.

Rapport (PDF via afdrukken): 1 conclusie · 2 afspraken voor de student · 3 instructie voor beoordelaars · 4 verantwoording · bijlage actielijst.

## Uitgangspunten in de logica

- **Een afspraak die je niet kunt handhaven, is geen regel.** AI-gebruik is achteraf niet aan te tonen. Volgens het VU-kader zijn AI-detectoren onbetrouwbaar en mogen ze niet worden gebruikt. Voor werk dat buiten zicht ontstaat (baan 2) adviseert de tool daarom borging via het proces en via mastering, niet via een verbod. Het VU-uitgangspunt "zonder AI" verandert daar niets aan.
- **Facultair beleid is bindend.** Sluit de faculteit of opleiding AI uit of beperkt ze het, dan kan de docent niet ruimer besluiten zonder de examencommissie.
- **Privacy.** Persoonsgegevens en vertrouwelijke onderzoeksdata mogen niet in AI-tools. Bij onderzoeksvaardigheden gaat het vooral om data van respondenten. Studenten mogen niet verplicht worden een tool te gebruiken waarvoor de VU geen licentie heeft.

De regels staan in `js/logic.js`, in de functie `advies()`.

## Privacy en opslag

Alles draait in de browser. Gegevens staan in `localStorage` onder de sleutel `aiv-vu-werkbestand-v1` (gescheiden van de mbo-versie). Via **Werkbestand downloaden** sla je een `.json`-bestand op. Werkbestanden van de mbo-versie openen hier bewust niet: de velden en het uitgangspunt verschillen.

## Publiceren en nieuwe versies

Zoals in de mbo-versie: zet de inhoud van deze map in een GitHub-repository en zet Pages aan. Verhoog bij elke wijziging `versie` in `js/config.js` en alle `?v=` in `index.html`.

## AI-check van eduapp

De AI-check is van eduapp. Je mag hem alleen in de huidige vorm en met bronvermelding gebruiken. De afbeelding (`img/ai-check-eduapp.jpg`) staat ongewijzigd in de tool.

## Nog te doen

- Facultair AI-beleid, OER en Regels en Richtlijnen van de examencommissie van de betreffende faculteit controleren en zo nodig verwerken in `js/config.js` (`regels`, `uitleg.kader`).
- Controleren of de VU-tool voor afgeschermde digitale toetsing bij naam genoemd moet worden.

## Bronnen

- VU-kader Generatieve AI in het onderwijs (april 2025)
- VU Centre for Teaching & Learning, *AI-bewust toetsen met de tweebaansbenadering* (Liu & Bridgeman)
- WHW art. 7.12b (examencommissie, fraude)
- AI-check © eduapp, gebruikt met bronvermelding

## Status

Versie VU-0.1, concept.
