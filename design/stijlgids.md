# Citadel Wars · stijlgids
Vastgelegd 2026-12-03 uit `verfijning.html` (keuze: toneel **T1 Knipsels op lucht**, kaart **B1 Gravure, strak**).
Code in het spel: `css/game.css` (kaart, HUD), `js/stage.js` (toneel).

## Kern
- Collage van echte gravures (publiek domein/CC0) op papier. Rustig, dunne lijnen, satire zit in de knipsels (te grote appel, putto), niet in drukte.
- Kleur is schaars: alleen teamkleur (vaandels, lint, schild), grondstofkleur (kaartrand, bolletjes) en rode inkt (appel).
- Nooit zelf getekende figuren naast gravures (oogt als kindertekening). Zelf tekenen mag alleen: heuvels, wolken, vaandels, linten, ruiten.

## Kleuren
| rol | waarde |
|---|---|
| inkt toneel | `#3a2716` |
| inkt kaart/HUD | `#2a1c0e` (`--k`) |
| papier knipsel / inkt-wit | `#f3e9d2` / `#f6eedb` |
| lucht boven → onder | `#b9dcd8` → `#e7ecd8` |
| heuvels ver / dichtbij / grond | `#d9cfa8` / `#c9b98a` / `#b9a473` |
| wolk | `#fffdf6` |
| perkament kaart (binnen, lint, ruit) | `#f5e9cd`, boogvenster `#f6ecd4`, HUD-plaat `#efe1bf` |
| team Rood / Blauw | `#c0392b` / `#2a5aa8` |
| grondstof Stone / Arcana / Arms | `#a4532e` / `#2350a0` / `#a31d24` |
| onbetaalbaar | rand `#6f675d`, ruit `#f2d6c8`, tekst+streep `#8c1c13` |
| achtergrond rond het toneel | `#17130f`, lijst `#1a140e` |
| appel-inkt / ruïne-inkt | `#8c2a1c` / `#6f5c45` |

## Lijnen
- Kaart en HUD: **1,25 px**. Toneel: `ow` 1,6 (op 1600×900-viewBox), vlagstok +0,6.
- Gravures dunner gemaakt: `feMorphology dilate` 0,4 px × `thinK` per laag.
- Heuvels: lijn + arcering (horizontale streep 8×7, 0,9 px, dekking 0,35).

## Toneel (T1)
- viewBox 1600×900, grondlijn `G=770`. Lijst: gescheurde rand (`tornClip`), 6 px padding.
- Lagen achter → voor: lucht · appel aan touw (x 1040) · 3 wolken · putto (x 1290) · verre heuvel · ruïne (x 800, dekking .9) · nabije heuvel · katapulten (x 560 / 1040) · torens + bastions · grond · effecten · korrel (.13) + vezel (.08), beide multiply.
- Toren: kroon + herhaald lijfsegment uit `st-turret.png`, 160 breed, **6 px per punt Citadel**. Bastion: muurtegel 90 breed, 220 breed totaal, hoogte `max(40, bas×5)`; bij 0 geen muur.
- Knipselfilter (`eFilter`): inkt → sepia, papierrand via blur + drempel, ruis-verplaatsing `rough` 2,5, slagschaduw dx 3 dy 5 blur 1 dekking .28 (`#1a0f05`).
- Filterwaarden per laag `{blur, th, seed, thinK, lev}`: toren 5/.05/4 · muur 5/.05/9 · katapult 9/.04/5, thinK 0, lev [1.3,−.3] · putto 7/.13/6, thinK .3, lev [1.12,−.02] · appel (inkt `#8c2a1c`) 22/.025/7, thinK .6 · ruïne (inkt `#6f5c45`) 6/.06/8, thinK .5.

## Kaart (B1)
- 160×240, radius 9, rand = grondstofkleur + papierkorrel (multiply .4). Binnenvlak inset 7, boog 68 px, lijn 1,25.
- Romeins cijfer = kosten, boven, 10 px, letterafstand .32em.
- Boogvenster 9..151 × 24..140 (boog 62): gravure `grayscale(1) sepia(.55) contrast(1.15) brightness(1.14)`, multiply.
- Lint met naam op y 151, steekt 6 px uit, Palatino 700 10,5 px hoofdletters.
- Tekstvak vanaf y 171: Georgia 12,5/1.2, getallen vet.
- Kostenruit linksboven 31×31, 45°, Georgia 700 16 px.
- Onbetaalbaar: rand grijs, binnen grijs, ruit rood doorgestreept, label "te duur · afleggen".

## Typografie
- Koppen/linten: "Palatino Linotype", "Book Antiqua", Palatino, Georgia. Lopende tekst en cijfers: Georgia, `tabular-nums` in HUD.
- Zwevende getallen: Georgia vet 58 (viewBox-px), teamkleur, inktrand 1,6 (`paint-order:stroke`).

## Beweging
- Altijd **schokkerig**: `steps(n)` met weinig frames, nooit vloeiend easen.
- Wolken 14 s steps(28) · vlag .5 s steps(1) · katapult wiegt 5,2 s (±3°) · putto 3 s steps(6) · appel 2,4 s steps(3).
- Kaart hover 240 ms steps(3) (omhoog, −3°, ×1,12). Kaart spelen 1,3 s steps(8).
- Blok valt .55 s steps(5) → schermschud .32 s steps(4) → toren groeit .3 s steps(3) → getal zweeft 1,1 s steps(6).
- Schade: brok valt van de toren af (zelfde knipsel, omlaag + draai), schud sterker.
