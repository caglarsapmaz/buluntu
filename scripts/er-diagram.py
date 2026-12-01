# ER diyagramı SVG üretici. Kaynak: supabase/migrations/001_sprint1_schema.sql
# Çalıştırma: python3 scripts/er-diagram.py  →  docs/database/er-diagram.svg
from html import escape

TABLES = {
    'kategori': (40, 80, [('PK', 'id', 'bigint'), ('UQ', 'ad', 'text'), ('', 'aciklama', 'text')]),
    'yer': (40, 330, [('PK', 'id', 'bigint'), ('UQ¹', 'ad', 'text'), ('UQ¹', 'bina', 'text')]),
    'esya': (430, 80, [
        ('PK', 'id', 'bigint'), ('FK', 'kategori_id', 'bigint'), ('FK', 'yer_id', 'bigint'),
        ('', 'baslik', 'text'), ('', 'aciklama', 'text'), ('', 'bildirim_turu', 'text'),
        ('', 'durum', 'text'), ('', 'olay_tarihi', 'date'), ('', 'kayit_zamani', 'timestamptz'),
    ]),
    'teslim': (830, 80, [
        ('PK', 'id', 'bigint'), ('FK,UQ', 'esya_id', 'bigint'),
        ('', 'teslim_tarihi', 'timestamptz'), ('', 'teslim_notu', 'text'),
    ]),
}
W, HEAD, ROW = 290, 38, 28
NOT_NULL = {('kategori', 'aciklama'): False, ('esya', 'aciklama'): False,
            ('esya', 'kayit_zamani'): False, ('teslim', 'teslim_notu'): False}
GREEN, INK, MUTED, LINE, BG, SURF, ACC = '#254438', '#222A24', '#5B635D', '#D6D8D0', '#F5F4EF', '#FAFAF6', '#C6A05B'

def row_y(t, i):
    return TABLES[t][1] + HEAD + ROW * i + ROW / 2

out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="560" viewBox="0 0 1160 560" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif">',
       f'<rect width="1160" height="560" fill="{BG}"/>',
       f'<text x="40" y="46" font-size="22" font-weight="700" fill="{GREEN}">Buluntu · ER diyagramı</text>',
       f'<text x="1120" y="46" font-size="13" fill="{MUTED}" text-anchor="end">PostgreSQL · Supabase · Sprint 1 şeması</text>']

for name, (x, y, cols) in TABLES.items():
    h = HEAD + ROW * len(cols) + 6
    out.append(f'<rect x="{x}" y="{y}" width="{W}" height="{h}" fill="{SURF}" stroke="{INK}" stroke-width="1.5"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{W}" height="{HEAD}" fill="{GREEN}"/>')
    out.append(f'<text x="{x+14}" y="{y+25}" font-size="16" font-weight="700" fill="{BG}">{name}</text>')
    for i, (key, col, typ) in enumerate(cols):
        cy = y + HEAD + ROW * i
        if i:
            out.append(f'<line x1="{x}" y1="{cy}" x2="{x+W}" y2="{cy}" stroke="{LINE}"/>')
        nn = NOT_NULL.get((name, col), True)
        weight = '600' if key.startswith('PK') else '400'
        out.append(f'<text x="{x+12}" y="{cy+19}" font-size="11" font-weight="700" fill="{ACC if "FK" in key else GREEN}" font-family="IBM Plex Mono, Menlo, monospace">{escape(key)}</text>')
        out.append(f'<text x="{x+66}" y="{cy+19}" font-size="14" font-weight="{weight}" fill="{INK}">{col}</text>')
        out.append(f'<text x="{x+W-12}" y="{cy+19}" font-size="12" fill="{MUTED}" text-anchor="end" font-family="IBM Plex Mono, Menlo, monospace">{typ}{"" if nn else " ?"}</text>')

def rel(a, ai, b, bi, xmid, left_label, right_label):
    ax, ay = TABLES[a][0] + W, row_y(a, ai)
    bx, by = TABLES[b][0], row_y(b, bi)
    out.append(f'<path d="M{ax} {ay} H{xmid} V{by} H{bx}" fill="none" stroke="{INK}" stroke-width="1.5"/>')
    out.append(f'<circle cx="{ax}" cy="{ay}" r="3.5" fill="{INK}"/>')
    out.append(f'<path d="M{bx-9} {by-6} L{bx} {by} L{bx-9} {by+6}" fill="none" stroke="{INK}" stroke-width="1.5"/>')
    out.append(f'<text x="{ax+8}" y="{ay-7}" font-size="13" font-weight="700" fill="{GREEN}">{left_label}</text>')
    out.append(f'<text x="{bx-10}" y="{by-9}" font-size="13" font-weight="700" fill="{GREEN}" text-anchor="end">{right_label}</text>')

rel('kategori', 0, 'esya', 1, 375, '1', 'N')
rel('yer', 0, 'esya', 2, 395, '1', 'N')
rel('esya', 0, 'teslim', 1, 775, '1', '0..1')

legend = ['PK birincil anahtar · FK yabancı anahtar · UQ benzersiz · UQ¹ (ad, bina) birlikte benzersiz',
          '? NULL olabilir; diğer tüm kolonlar NOT NULL · id kolonları GENERATED ALWAYS AS IDENTITY',
          'kategori 1:N esya · yer 1:N esya · esya 1:0..1 teslim (teslim.esya_id UNIQUE)']
for i, t in enumerate(legend):
    out.append(f'<text x="40" y="{490 + i*22}" font-size="13" fill="{MUTED}">{escape(t)}</text>')
out.append('</svg>')
open('docs/database/er-diagram.svg', 'w').write('\n'.join(out) + '\n')
print('ok')
