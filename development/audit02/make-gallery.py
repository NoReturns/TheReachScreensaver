"""Build a side-by-side HTML comparison from one native capture batch."""
import html
import json
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()


def read(variant):
    return json.loads((root / variant / 'windowed-result.json').read_text(encoding='utf-8'))


def img(variant, name, alt):
    path = root / variant / 'frames' / name
    assert path.is_file(), path
    href = html.escape(path.relative_to(root).as_posix())
    return f'<a href="{href}"><img loading="lazy" src="{href}" alt="{html.escape(alt)}"></a>'


before, after = read('4g'), read('dh')
control = {(shot['id'], shot['direction']): shot for shot in before['stills']}
parts = ['''<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reach V17 Audit 02 windowed comparison</title>
<style>
body{font:16px system-ui;background:#161922;color:#e9eef9;max-width:1240px;margin:auto;padding:24px}
section{margin-block:28px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
figure{margin:0;padding:8px;background:#222734}img{width:100%;display:block}
figcaption{padding:8px 0}a{color:inherit}@media(max-width:680px){.pair{grid-template-columns:1fr}}
</style>
<h1>Reach V17 Audit 02 windowed comparison</h1>
<p>Stage 4G control and selected D-H route. Open an image for its full capture.</p>''']
for shot in after['stills']:
    found = control.get((shot['id'], shot['direction']))
    if found is None:
        continue
    title = html.escape(f"{shot['group']} / {shot['id']} / {shot['direction']}")
    parts.append(f'<section><h2>{title}</h2><div class="pair">')
    for variant, label, row in [('4g', 'Stage 4G', found), ('dh', 'Candidate D-H', shot)]:
        parts.append(f"""<figure>{img(variant, row['path'], label + ' ' + shot['id'])}
<figcaption>{label} / {html.escape(row['phase'])} / {row['elapsed']:.2f} s</figcaption></figure>""")
    parts.append('</div></section>')

for left, right in zip(before['sequences'], after['sequences'], strict=True):
    parts.append(f'<section><h2>{html.escape(right["name"])}</h2>')
    parts.append(f'<p>Stage 4G: {html.escape(left["name"])}. Candidate D-H: {html.escape(right["name"])}.</p>')
    for old, new in zip(left['frames'], right['frames'], strict=True):
        parts.append(f'<div class="pair"><figure>{img("4g", old, "Stage 4G sequence")}</figure>'
                     f'<figure>{img("dh", new, "Candidate D-H sequence")}</figure></div>')
    parts.append('</section>')
(root / 'gallery.html').write_text('\n'.join(parts + ['</html>\n']), encoding='utf-8')
