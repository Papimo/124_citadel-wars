# Citadel Wars – spec (van gebruiker, 2026-12-03)

Kern: 1v1 beurtgebaseerd kaartspel. Twee facties, elk een Citadel (toren) + Bastion (muur).
Winst: Citadel ≥ 100 · vijand-Citadel ≤ 0 · (variant) 300 van alle drie de grondstoffen.

## Stijl
Satirische collage / Renaissance-uitknipsels (papier/karton, 2.5D lagen, slagschaduw, dikke lijnen, papierkorrel).
Schokkerige animatie met weinig frames en scharnieren (katapulten op koperen pinnen, papieren vlammen, vallende blokken + schermschud).
Toneellandschap: geschilderde heuvels, marmeren ruïnes, blazende engeltjes, vergulde lijst. Kaarten = verluchte manuscripten/tarot, perkament, bladgoud, houtsnede.

## Staat
Citadel 20 (max 100), Bastion 10 (max 100).
Stone 15 / Masons 2 · Arcana 15 / Alchemists 2 · Arms 15 / Barracks 2. Producenten min 1.

## Beurt
Hand 6. Inkomen → 1 kaart spelen (betalen) of afleggen → effect + wincheck → bijtrekken tot 6 (gedeelde gewogen stapel) → beurt wissel.
Gewone schade: eerst Bastion, rest naar Citadel. Directe schade: alleen Citadel.

## Kaarten
Stone: Bricklayer 1 (+3 Cit, +1 Bas) · Quarry Shift 3 (+1 Mason) · Reinforced Parapet 4 (+6 Bas) · Foundations 3 (Bas=0 → +6, anders +3) · Grand Scaffolding 8 (+8 Cit, +4 Bas) · Tremor 7 (beide −5 Bas) · Master Architect 12 (+10 Cit, +5 Bas, +1 Mason) · Shift Work 4 (wissel Bastions).
Arcana: Quartz Prism 2 (+1 Cit, trek 1, nog eens spelen) · Aether Tap 4 (+1 Alch) · Lightning Bolt 6 (8 direct) · Shatter 5 (−8 vijand-Bas) · Transmute 5 (−5 Stone, +10 Arcana) · Arcane Surge 8 (+8 Cit, +1 Alch) · Sabotage Lab 9 (vijand −1 Alch, −5 Arcana) · Meteor Shower 15 (12 op vijand-Cit, 6 op vijand-Bas).
Arms: Skirmish 2 (4 schade) · War Drums 4 (+1 Barracks) · Battering Ram 5 (6, +3 als vijand-Bas > 0) · Pillage 6 (steel 4/4/4) · Trebuchet Volley 8 (10) · Sapper Tunnel 7 (5 direct; zelf −2 Bas) · Assassinate 10 (vijand −1 Mason, 4 schade) · Full Siege 16 (16 schade, vijand −4 Stone).

## Techniek (suggestie)
Pure TS-reducer (gameReducer.ts) los van de UI → AI (Citadel-verschil, voorsprong in producenten, kan ik nu winnen?), later hotseat/online.
Torens uit stapelbare segmenten, zwevende getallen, onspeelbare kaarten grijs + afleggen (rechtsklik/naar prullenbak slepen).
Geluid: gesynthetiseerd (fanfares, brokkelend steen, komische kreten).
