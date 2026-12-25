# Changelog

Alle wijzigingen per versie. Formaat: [Keep a Changelog](https://keepachangelog.com/nl/1.1.0/), versies: [semantic versioning](https://semver.org/lang/nl/).

## [Unreleased]

### Gewijzigd
- `CLAUDE.md` verwijst naar de gezamenlijke regels in `fcd/CLAUDE.md`.
- nginx antwoordt alleen op de eigen hostnamen (127.0.0.1, localhost, host.docker.internal en dashboard-frontend; anders 421) en de eigen origin (anders 403).

## [0.5.0] - 2026-11-21

### Toegevoegd
- Knoppen van de product owner (alleen als de configuratie ze aanzet): **Pipeline starten** (goedkeuring bij de start, `Pipeline.spec.trigger: dashboard-button`), **Release goedkeuren** bij een wachtende goedkeuring, en **Demo opnieuw** met bevestiging (demomodus, `Pipeline.spec.demo`), met de keuze om eerst de run en het statusrapport te bewaren. Het Dashboard bewaart de knop als commando; de Pipeline-agent haalt het op en voert het uit (`/api/v1/commands`). Het Dashboard draait zelf nooit een pipeline.
- Live weergave: per container een eigen rij met de stappen van niveau container (tot en met bouwen); daaronder de rij van het deelproduct. Stappen uit de backlog grijs; voor de demo ingekorte stappen gemarkeerd met hun afwijking. Een gate vóór meer dan één stap (de goedkeuring bij de start en vóór het releasen) staat op elke plek.
- Het key result bovenaan de live weergave: per ontvanger of de laatste bestelling aankwam, met "stub" erbij als een stub de ontvanger vervangt (configuratie: `Container.spec.stub` en `spec.receiver`).
- Eén knop voor de demo: na "Demo opnieuw" wordt hij **Patch mergen** (zolang een klaarstaande wijziging niet gemerged is), na de merge (knop of terminal) weer **Demo opnieuw**. Afgeleid uit de logregels `fcd-demo.reset` en `fcd-demo.merged`.
- **Draait nu**: per deelproduct de versie die het laatst is uitgerold, met de containerversies.
- Het key result per versie (`versions`). De balk bovenaan de live weergave volgt de versie die draait: zolang die nog geen bestelling van een gast heeft, staat er "nog geen bestelling gemeten" (met de uitkomst van de vorige versie), niet de oude kleur. Tabblad Key result: een tabel per versie.
- Live: elk vlak houdt zijn plaats (vaste hoogtes, lege plaatshouders); de meldingen (ook "nog geen runs" en Demo opnieuw) op één vaste plek, twee regels hoog met scroll-indicatie; onderin links de legenda, in het midden de versie van het Dashboard, rechts de toetsen.
- Live: meer ruimte voor de pipeline. Het key result per stub staat in het tabblad Key result; de knoppen staan klein op de regel van het product; de meldingen hebben een zichtbare scrollbalk.
- Live vult het scherm: de pipeline krijgt alle ruimte die over is, de meldingen staan onderaan boven de voetregel met eigen ▲▼-knoppen (ook waar de browser de scrollbalk verbergt). De knoppen staan even groot in de header (eigen component, gedeelde toestand met de live weergave).
- Startpagina (Home) met uitleg en het menu als kaarten. De knoppen zakelijk en rustig in één menu "Bediening". De tijd van een run met een wekker die rinkelt zolang de pipeline loopt. Frontend en backend ingesprongen onder het deelproduct.
- Het statusrapport om te lezen: in het Dashboard opgemaakt (koppen, tabellen), en te bewaren als pagina (`format=html`) of als Markdown. Alle tekst wordt eerst ge-escaped.
- Tabblad **Changelog**: per deelproduct de changelog van de uitgerolde versie, met de containerversies (uit de logregel `service.deployed`). Als tekst, nooit als HTML.

### Gewijzigd
- Contract van de logregel 0.5.0: optioneel `container` bij stappen en tests, `changelog` bij `service.deployed`, nieuwe soort `fcd-demo.reset`. Achterwaarts compatibel.
- Contract frontend–backend 0.5.0: commando's, changelog, rijen per container, ontvangers van het key result.

### Opgelost
- **Demo opnieuw** werkt altijd, in elke fase (ook vóór de merge, tijdens een run en terwijl de Goedkeuring wacht); alleen niet twee keer tegelijk. De Pipeline stopt een lopende run.

## [0.4.0] - 2026-11-21

### Toegevoegd
- Live weergave van de pipeline (tabblad Live): per deelproduct de lopende run met de CI-stappen en quality gates op een rij, in de volgorde uit de configuratie van de showcase; per stap de status met lopende tijd, per gate open of dicht met de reden, meelopende testtellers, een regel uit de uitvoer bij een mislukte stap, de wachtende goedkeuring, en na afloop de uitkomst, de versie en een link naar de run.
- Presentatiemodus voor een groot scherm (`?presentatie` of toets `P`), ingesteld vanuit de configuratie.
- Server-Sent Events: `GET /api/v1/live` duwt elke nieuwe logregel direct naar de browser; `GET /api/v1/live/state` geeft de stand als JSON.
- Het Dashboard leest de configuratie van de showcase alleen-lezen (`FCD_CONFIG_DIR`): stappen, gates en `Dashboard.spec.live`.
- Simulator (`java -jar app.jar simulate`): voorbeeld-logregels met echte tussentijden, scenario's voor een geslaagde run, een dichte codegate of securitygate, een noodpatch, een wachtende goedkeuring, twee deelproducten tegelijk en het opnieuw afspelen van een echte run. De logregels gaan naar experiment `test-sim`, dat nooit de standaardweergave wordt.

### Gewijzigd
- Contract van de logregel 0.4.0: begin en einde per stap en per gate. Nieuw: `fcd-qualitygate.started` (met `waitingFor`), `testsuiterun.started`, `fcd-testsuiterun.progressed`; optioneel `excerpt` bij `taskrun.finished` en `steps` bij `pipelinerun.started`. Achterwaarts compatibel.
- Contract frontend–backend 0.4.0: de live weergave.
- Een link `?subproduct=<product>/<naam>` opent dat deelproduct in het overzicht.

## [0.3.1] - 2026-11-21

### Gewijzigd
- Contract van de logregel 0.3.1: JSON Schema draft-07 (het dialect waarvoor Apicurio Registry compatibiliteit controleert), met een eigen versieveld `x-version`. De inhoud is gelijk; de backend valideert met draft-07.

## [0.3.0] - 2026-11-20

### Gewijzigd
- Deelproduct van het product FCD (was fcd-demo), voor alle showcases. Repository `fcd-dashboard`.
- Geen showcase meer in de code: de showcase komt uit de omgeving (`SHOWCASE`); titel, overzicht en statusrapport noemen hem.
- Een Dashboard weigert logregels van een andere showcase (eigen store per showcase).
- Het contract van de logregel staat nu hier (0.3.0: showcase `fcd` voor de levering van FCD zelf).
- Poort uit de configuratie van de showcase.

### Toegevoegd
- `GET /api/v1/events?experiment=…`: de log van een experiment (NDJSON), voor de showcase-repository.

### Opgelost
- "Vast bij": zonder dichte gate de laatste mislukte stap, niet een eerdere die door een afwijking was afgedekt.

## [0.2.1] - 2026-11-20

### Opgelost
- Key result: bestellingen van end-to-end tests telden mee; nu tellen alleen echte gasten (contract van de logregel 0.2.0, `trigger.kind` `test`).
- Statusrapport: een deelproduct zonder containers (de Pipeline) heet "n.v.t." in plaats van "nog niet uitgerold".
- De versheidscontrole voor Maven zag niets (door `-q`); nu met een reden per onderdeel. Gevonden: json-schema-validator een major-versie achter; afwijking EXP-002 tot 2026-12-31 (goedgekeurd door sim007). EXP-001 geldt alleen nog voor de frontend.

## [0.2.0] - 2026-11-20

### Toegevoegd
- KPI's van FCD: de DORA-metrics per product en deelproduct (doorlooptijd van commit tot uitrol, uitrolfrequentie, percentage mislukte wijzigingen, hersteltijd), hoe vaak elke quality gate dichtvalt en waarom, het verloop per dag, de runduur van de pipeline en het aantal lopende afwijkingen.
- Statusrapport in Markdown: de stand op één moment (datum, showcase, experiment, versies, pipelines en gates, KPI's, testresultaten, key result), te bekijken in het Dashboard, te bewaren als `.md` of af te drukken als PDF.
- Het key result van de intent Bestellen: hoeveel bestellingen, hoeveel volledig aangekomen bij keuken, bar en kassa, en welke niet (en waar niet).

## [0.1.0] - 2026-11-20

### Toegevoegd
- Ontvangt logregels volgens het contract (CDEvents, `POST /api/v1/events`), gecontroleerd tegen het schema, idempotent.
- Store in PostgreSQL; per experiment een eigen log.
- Schermen: per product en deelproduct de status van de pipelines en quality gates (met reden), waar een deelproduct vastzit, de uitgerolde versie met containerversies, releases en goedgekeurde afwijkingen; testresultaten per soort en opgeteld; de logregels.
- Eigen store-image zonder `gosu` (kwetsbaarheden in de Go-standaardbibliotheek; de store draait nooit als root).
