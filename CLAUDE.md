# fcd-dashboard

@../fcd/CLAUDE.md

Hierboven horen de gezamenlijke regels van fcd-labs te staan. Zie je ze niet, haal dan eerst `fcd` op naast deze repository (`git clone https://github.com/fcd-labs/fcd.git ../fcd`) en lees `../fcd/CLAUDE.md` voordat je iets wijzigt.

Subproduct Dashboard van het product FCD: één keer gebouwd, voor alle showcases; per showcase een eigen draaiend Dashboard met eigen store.

- Geen showcase-specifieke code: de showcase komt uit de omgeving (`SHOWCASE`), het experiment uit de logregels.
- Het contract van de logregel staat hier (`contracts/`): de afspraak met de Pipeline en de producten. Contract first.
- Versies staan op één plek: `versions.env`.
