# Bouwt design/kaarten.html (optioneel: python3 build_kaarten.py <kaart-id> … = alleen die kaarten, zonder muur/slagveld) uit design/kandidaten/meta.json, design/slagveld/meta.json en ART uit js/ui.js.
import json, re, os, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
ui = open(f'{R}/js/ui.js').read()
art = re.search(r'const ART = \{(.*?)\n  \};', ui, re.S).group(1)
K = json.load(open(f'{D}/kandidaten/meta.json'))
B = json.load(open(f'{D}/slagveld/meta.json')) if os.path.exists(f'{D}/slagveld/meta.json') else {}
slim = lambda m: {k: [{'f': g['file'], 't': g['title'][5:].rsplit('.', 1)[0], 'u': g['page'], 'w': g['w'], 'h': g['h']} for g in v] for k, v in m.items()}
html = open(f'{D}/kaarten.src.html').read().replace('/*ART*/', art).replace('/*K*/', json.dumps(slim(K))).replace('/*B*/', json.dumps(slim(B))).replace('/*ONLY*/', json.dumps(sys.argv[1:]))
open(f'{D}/kaarten.html', 'w').write(html); print('ok', len(html))
