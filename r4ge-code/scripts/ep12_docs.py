"""Ep12: the downloadable legal reference (HTML, printed to PDF by scripts/ep12-pdf.mjs) and the research as CSV.
Everything comes from research/ep12/intercom-law.json and the checked sections of docs/SCRIPT-EP12.md; nothing is typed here twice.
  python3 scripts/ep12_docs.py && node scripts/ep12-pdf.mjs   ->  out/R4GE-Motorcycle-Intercom-Laws-in-India.pdf, research/ep12/*.csv"""
import base64, csv, html, json, os, re
import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(f'{ROOT}/research/ep12/intercom-law.json'))
DOC = open(f'{ROOT}/docs/SCRIPT-EP12.md').read()
sec = lambda name: re.search(rf'^## {re.escape(name)}\n(.*?)(?=^## |\Z)', DOC, re.S | re.M).group(1).strip()
md = lambda t: markdown.markdown(t, extensions=['tables', 'sane_lists'])
COL = {'GREEN': '#1d7a3f', 'RED': '#c62416', 'AMBER': '#a86400', 'GREY': '#5f6368'}
WORD = {'GREEN': 'EXPLICITLY PERMITTED', 'RED': 'EXPLICITLY PROHIBITED', 'AMBER': 'UNCLEAR OR CONDITIONAL', 'GREY': 'NOT ENOUGH VERIFIED INFORMATION'}
pill = lambda c: f'<span class="k" style="background:{COL[c]}">{c}</span>'
def tint(h):
    for c in COL: h = re.sub(rf'<td>(<strong>)?{c}(</strong>)?</td>', f'<td>{pill(c)}</td>', h)
    return h

# ---- CSV: one file per table of the JSON, for a later website
def write(name, rows):
    with open(f'{ROOT}/research/ep12/{name}.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
write('findings', D['findings']); write('jurisdictions', D['jurisdictions']); write('use-cases', D['use_cases'])

# ---- the document
short = sec('The short answer').replace('So both men at the checkpoint are partly wrong. R15 Guy is wrong that being sold means being allowed. The officer is on firm ground about earphones, loud music and the missed signal, and on open ground about the intercom.', 'So being on sale does not mean being allowed on the road, and the absence of a ban does not mean permission.')
unsettled = sec('Not settled or not verified')
unsettled = re.sub(r' The client chose to use the figure; someone should still open the official file before posting\.', ' Check the official file before relying on the figure.', unsettled)
unsettled = re.sub(r' Not used in the film\.| None is shown\.| Not used\.| Classic Guy\'s line stays a joke; nobody touches the intercom on screen\.', '', unsettled)
pen = sec('Penalties').replace(' The film shows both and says they do not match.', '')
texts = sec('The texts the film stands on').split('\n', 2)[2]
F = D['findings']
def links(name):
    out, seen = [], set()
    for f in F:
        u = f['source_url'] or ''
        if f['jurisdiction'].split(' (')[0].split(' - ')[0] != name or not u.startswith('http') or u.split()[0] in seen: continue
        seen.add(u.split()[0]); out.append(f'<a href="{html.escape(u.split()[0].rstrip(";,"))}">source {len(out) + 1}</a>')
    return ', '.join(out[:5])
rows = ''
grey = [j for j in D['jurisdictions'] if j['finding'].startswith('No state-level text')]
for j in D['jurisdictions']:
    if j in grey: continue
    l = links(j['jurisdiction'])
    rows += f"<tr><td><b>{j['jurisdiction']}</b></td><td>{pill(j['intercom_while_riding'])}</td><td>{pill(j['earphones_while_riding'])}</td><td>{pill(j['any_mobile_phone_use'])}</td><td>{html.escape(j['finding'])}{'<br><small>' + l + '</small>' if l else ''}</td></tr>"
n_s = sum(j['type'] == 'state' for j in grey); n_u = len(grey) - n_s
greylist = ', '.join(j['jurisdiction'] for j in grey)
b64 = lambda p, m: f"data:{m};base64,{base64.b64encode(open(p,'rb').read()).decode()}"
font = b64(f'{ROOT}/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'font/woff2')
logo = b64(f'{ROOT}/public/brand/r4ge-logo-white.png', 'image/png')
wb = [f for f in F if f['id'].startswith('WB-')]
wbrows = ''.join(f"<tr><td><b>{html.escape(f['provision'][:90])}</b></td><td>{html.escape((f['original_wording'] or '')[:420])}{'…' if len(f['original_wording'] or '')>420 else ''}</td><td>{'<a href=' + chr(34) + html.escape(f['source_url'].split()[0].rstrip(';,')) + chr(34) + '>source</a>' if (f['source_url'] or '').startswith('http') else ''}</td></tr>" for f in wb if f['id'] in ('WB-01', 'WB-02', 'WB-03', 'WB-04'))
css = """@font-face{font-family:Arc;src:url(%s) format('woff2');font-weight:100 900;font-stretch:62%% 125%%}
@page{size:A5;margin:11mm 9mm 12mm}@page:first{margin:0}
body{font:9.4pt/1.42 Inter,"DejaVu Sans",Arial,sans-serif;color:#191819;margin:0}
.cover{height:210mm;background:#FF3B2A;color:#fff;box-sizing:border-box;padding:16mm 12mm;position:relative;break-after:page}
.cover img{width:34mm}.cover h1{font:900 31pt/1.02 Arc;font-stretch:125%%;text-transform:uppercase;margin:34mm 0 8mm}
.cover p{font:600 10.5pt/1.45 Inter;margin:0 0 3mm;max-width:112mm}.cover .f{position:absolute;left:12mm;right:12mm;bottom:12mm;font-size:8.6pt;border-top:1.5px solid #fff;padding-top:4mm}
h2{font:900 13.5pt/1.12 Arc;font-stretch:118%%;text-transform:uppercase;margin:17pt 0 6pt;border-bottom:2.5px solid #FF3B2A;padding-bottom:4pt;break-after:avoid}
h2:first-of-type{margin-top:0}table{border-collapse:collapse;width:100%%;margin:5pt 0 9pt;font-size:8.2pt;overflow-wrap:break-word}th{background:#191819;color:#fff;text-align:left}
th,td{border:1px solid #cfccc6;padding:3.4pt 4.4pt;vertical-align:top}tr{break-inside:avoid}thead{display:table-header-group}
.k{color:#fff;font-weight:800;font-size:6.6pt;padding:1.3pt 4pt;border-radius:3pt;white-space:nowrap}a{color:#a31a10}small{font-size:7.2pt;color:#444}code{font-size:7.8pt;overflow-wrap:anywhere}
.box{background:#f3f0ea;border-left:4px solid #FF3B2A;padding:6pt 9pt;margin:8pt 0;break-inside:avoid}""" % font
body = f"""<div class="cover"><img src="{logo}"><h1>Motorcycle intercom laws in India</h1>
<p>What the law says about buying, mounting and riding with a helmet intercom: the central Acts, all 28 states and eight union territories, with Kolkata and West Bengal in detail.</p>
<p>The companion to "The R4GE Code", Episode 12.</p><p class="f">Last checked 26 December 2026. Research by a riding group for education, not legal advice. @r4ge.crew</p></div>
<h2>Summary</h2>{md(short)}
<div class="box"><b>Before you ride:</b> check your state's rules, keep your attention on the road, and make sure you can hear what's around you. If an officer signals, stop.</div>
<table><tr><th>Class</th><th>Meaning here</th></tr>{''.join(f'<tr><td>{pill(c)}</td><td>{WORD[c].capitalize()}. {"Finding no ban is never counted as permission." if c == "GREY" else ""}</td></tr>' for c in COL)}</table>
<h2>Use by use</h2>{tint(md(re.sub(r'\n+GREEN explicitly.*', '', sec('What each use comes to'), flags=re.S)))}
<h2>Central law and state texts, word for word</h2>{md(texts)}
<h2>West Bengal and Kolkata</h2>
<p>Rule 218 of the West Bengal Motor Vehicles Rules, 1989 is the rule that matters here. It bans <b>wearing earphones</b> while driving. It does not mention helmets, speakers or intercoms, and it does not say what an earphone is.</p>
<table><tr><th>Provision</th><th>Words</th><th></th></tr>{wbrows}</table>
<p>The Kolkata Traffic Police fine list dated 17 August 2024 prices the earphone offence at ₹5,000, and ₹10,000 for a repeat, under section 184. It was read on a third-party copy because the <a href="https://www.kolkatatrafficpolice.gov.in/offences.pdf">official file</a> could not be opened. It does not list helmet intercoms.</p>
<h2>Penalties</h2>{md(pen)}
<h2>States and union territories</h2>
<p><b>Everywhere in India</b> the central rules apply: a handheld phone is banned while riding. The columns below are what each state adds: <b>I</b> intercom while riding, <b>E</b> earphones, <b>M</b> any mobile phone use.</p>
<table><thead><tr><th>State</th><th>I</th><th>E</th><th>M</th><th>What was found</th></tr></thead>{rows}</table>
<div class="box"><b>No separate state text found</b> ({n_s} states and {n_u} union territories, all {pill('GREY')}): {greylist}. This means nothing usable could be found or opened. It does not mean there is no rule, and it is not permission.</div>
<h2>Courts</h2>{md(sec('Courts'))}
<h2>Not settled or not verified</h2>{md(unsettled)}
<h2>About this document</h2>
<p>Last checked: 26 December 2026. Every quotation was compared with the text of the source it links to. Laws and fine lists change; read the linked source before you rely on anything here.</p>
<p>This is research by a motorcycle group for education. It is not legal advice, and it does not replace a lawyer or the traffic police of your state.</p>"""
os.makedirs(f'{ROOT}/out', exist_ok=True)
open(f'{ROOT}/out/ep12-legal.html', 'w').write(f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Motorcycle Intercom Laws in India</title><style>{css}</style>{body}</html>')
print('states with a text:', len(D['jurisdictions']) - len(grey), 'without:', len(grey))
