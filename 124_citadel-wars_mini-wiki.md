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
- Besturing → `js/ui.js`: kaart-uitsneden `ART`, rol per kaart `ROLE`/`ROLEC`, effecttekst met symbolen `FX`/`ICONS`/`fxHTML`, grondstofkleur `RC`, `cardHTML` (+ tooltip `.tip` = oude zin `tx` uit rules), `renderHand` (sorteert op rol, `i` = echte handplek)/`hookCard` (slepen/rechtsklik/lang drukken), `runEvents`, `choose`/`startTurn`/`next`, panelen `menu`/`pass`/`end`
- Geluid → `js/sfx.js` (WebAudio, mute in localStorage) · opmaak → `css/game.css`
- Stijlgids → `design/stijlgids.md`
- Ontwerpkeuzes → `design/index.html` (ronde 0), `design/rollen.html` (rolkleur + symbolen; eigen kopie van ART/FX), `design/verfijning.html` (s1 kaart, s2 proef, s3 toneel uit gravures: `ESTAGES`, `eStage`, `eFilter`, uitsneden `CR`)
- Beelden → `assets/engravings/` + `CREDITS.md` (toneel: `st-*`)

## Status
- 2026-12-03: speelbaar (computer + hotseat, variant 300-grondstoffen); kaarten met rolkleur, symbolen, tooltip, eigen gravure per kaart, touch. Ongetest door mij, online via Pages.

## Beslissingen
- Repo **openbaar** (uitzondering op regel "altijd privé"): nodig voor gratis GitHub Pages, gebruiker wil makkelijk testen.
- Daardoor extra streng: geen persoonlijke data/logs in de repo.
- Richting: toneel = gravure-collage, kaart = **B1 Gravure, strak** (160×240, lijnen 1,25 px, gravure in boogvenster, kosten-ruit linksboven).
- Toneel uit echte gravures (publiek domein/CC0, Wikimedia Commons); getekend SVG oogde als kindertekening naast de kaarten.
- Toneel = **T1 Knipsels op lucht** (verfijning.html `ESTAGES` id 1): papierrandje + zachte schaduw, vlakke lucht, heuvels dunne lijn + arcering, kleur alleen vaandels/lint/appel (rode inkt).

- Kaartrand = **rol** (rood aanval, lei-blauw verdediging, olijf productie; 2 rollen = diagonaal gedeeld), kosten-ruit = **grondstof** (steengrijs/paars/staal, ook HUD-symbolen). Waarom: kleur per grondstof zei niets over wat een kaart doet.
- Effecttekst = symbool + woord (rollen.html optie B), rode inkt = bij vijand.
- Appel in de lucht = bewuste satire uit stijl T1, geen spelfunctie.

## Valkuilen
- Pages serveert vanaf `main` root; na push ±1 min wachten.
- Touch: lang drukken vuurt `contextmenu` → zou kaart afleggen; daarom `lastPointer` check in `hookCard`.
- Commons API: User-Agent + ≥2 s pauze (anders 429); thumburl heeft `?utm…` → extensie uit magic bytes halen.
- Uitknippen zonder PIL: SVG-filter (inkt→alpha, blur, drempel = papierrand). Bij 'geen schaduw'-variant: papier = achtergrondkleur en inkt-wit = wit, anders halo.

## Volgende stappen
- Gebruiker test op Pages (ook telefoon liggend).
- Ongebruikte beelden in assets (bricklayer.png, full-siege.png, trebuchet-volley.png, war-drums.png) → evt. naar prullenbak.
- `make_shots` vindt dit project niet als app (0 bekeken) → uitzoeken.
- Ideeën: balans/AI, appel functie geven, online spelen.
- Rules → events → animatie is gescheiden: online spelen kan later op `act()`.
