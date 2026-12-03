# 124_citadel-wars mini-wiki

## Doel
- Browserspel "Citadel Wars" (eigen ontwerp); richting nog kiezen.
- Online testen via GitHub Pages: https://papimo.github.io/124_citadel-wars/

## Stack
- Statische HTML/JS zonder build, `index.html` in root, werkt via file:// én Pages. Gewone `<script src>` (geen modules: werken niet via file://).

## Waar staat wat
- Startpagina → `index.html` (bord 1280×940, geschaald in `ui.js fit()`)
- Regels/AI (puur, geen DOM) → `js/rules.js`: kaarten `C`, `act`, `income`, `winCheck`, `aiChoose`/`score`, stapelgewicht `weight`
- Toneel T1 → `js/stage.js`: `create`, `tower`, animaties `grow`/`shrink`/`hit`/`quake`/`swap`/`collapse`
- Besturing → `js/ui.js`: kaart-uitsneden `ART`, `cardHTML`, `renderHand`/`hookCard` (slepen/rechtsklik), `runEvents`, `choose`/`startTurn`/`next`, panelen `menu`/`pass`/`end`
- Geluid → `js/sfx.js` (WebAudio, mute in localStorage) · opmaak → `css/game.css`
- Stijlgids → `design/stijlgids.md`
- Ontwerpkeuzes → `design/index.html` (ronde 0), `design/verfijning.html` (s1 kaart, s2 proef, s3 toneel uit gravures: `ESTAGES`, `eStage`, `eFilter`, uitsneden `CR`)
- Beelden → `assets/engravings/` + `CREDITS.md` (toneel: `st-*`)

## Status
- 2026-12-03: eerste speelbare versie (tegen computer + hotseat, variant 300-grondstoffen), ongetest. Nog niet gecommit.

## Beslissingen
- Repo **openbaar** (uitzondering op regel "altijd privé"): nodig voor gratis GitHub Pages, gebruiker wil makkelijk testen.
- Daardoor extra streng: geen persoonlijke data/logs in de repo.
- Richting: toneel = gravure-collage, kaart = **B1 Gravure, strak** (160×240, lijnen 1,25 px, gravure in boogvenster, kosten-ruit linksboven).
- Toneel uit echte gravures (publiek domein/CC0, Wikimedia Commons); getekend SVG oogde als kindertekening naast de kaarten.
- Toneel = **T1 Knipsels op lucht** (verfijning.html `ESTAGES` id 1): papierrandje + zachte schaduw, vlakke lucht, heuvels dunne lijn + arcering, kleur alleen vaandels/lint/appel (rode inkt).

## Valkuilen
- Pages serveert vanaf `main` root; na push ±1 min wachten.
- Commons API: User-Agent + ≥2 s pauze (anders 429); thumburl heeft `?utm…` → extensie uit magic bytes halen.
- Uitknippen zonder PIL: SVG-filter (inkt→alpha, blur, drempel = papierrand). Bij 'geen schaduw'-variant: papier = achtergrondkleur en inkt-wit = wit, anders halo.

## Volgende stappen
- Gebruiker test; daarna commit + push (Pages).
- Eigen gravure per kaart: nu 24 kaarten uit 12 beelden (uitsneden in `ART`, niet visueel gecontroleerd).
- Rules → events → animatie is gescheiden: online spelen kan later op `act()`.
