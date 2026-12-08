# ER diyagramı SVG üretici. Kaynak: supabase/migrations/001–009 (8 tablo).
# Çalıştırma: python3 scripts/er-diagram.py && node scripts/svg-to-png.js docs/database/er-diagram.svg
from html import escape

# (x, y, kolonlar)  kolon: (anahtar, ad, tip, null_olabilir)
TABLES = {
    'kategori': (40, 80, [('PK', 'id', 'bigint', 0), ('UQ', 'ad', 'text', 0), ('', 'aciklama', 'text', 1)]),
    'yer': (40, 260, [('PK', 'id', 'bigint', 0), ('UQ¹', 'ad', 'text', 0), ('UQ¹', 'bina', 'text', 0)]),
    'teslim_noktasi': (400, 470, [
        ('PK', 'id', 'bigint', 0), ('FK', 'yer_id', 'bigint', 0), ('UQ', 'ad', 'text', 0),
        ('', 'calisma_saatleri', 'text', 0), ('', 'telefon', 'text', 1), ('', 'aciklama', 'text', 1),
    ]),
    'esya': (760, 80, [
        ('PK', 'id', 'bigint', 0), ('FK', 'kategori_id', 'bigint', 0), ('FK', 'yer_id', 'bigint', 0),
        ('FK', 'teslim_noktasi_id', 'bigint', 1), ('', 'baslik', 'text', 0), ('', 'aciklama', 'text', 1),
        ('', 'bildirim_turu', 'text', 0), ('', 'durum', 'text', 0), ('', 'olay_tarihi', 'date', 0),
        ('', 'kayit_zamani', 'timestamptz', 1),
    ]),
    'gorevli': (760, 560, [
        ('PK,FK', 'user_id', 'uuid', 0), ('', 'ad', 'text', 0), ('FK', 'teslim_noktasi_id', 'bigint', 1),
        ('', 'eklenme_zamani', 'timestamptz', 0),
    ]),
    'teslim': (1120, 80, [
        ('PK', 'id', 'bigint', 0), ('FK,UQ', 'esya_id', 'bigint', 0),
        ('', 'teslim_tarihi', 'timestamptz', 0), ('', 'teslim_notu', 'text', 1),
    ]),
    'sahiplik_talebi': (1120, 260, [
        ('PK', 'id', 'bigint', 0), ('FK', 'esya_id', 'bigint', 0), ('', 'iletisim_eposta', 'text', 0),
        ('', 'aciklama', 'text', 0), ('', 'durum', 'text', 0), ('', 'olusturma_zamani', 'timestamptz', 0),
        ('', 'karar_zamani', 'timestamptz', 1),
    ]),
    'bildirim': (1120, 510, [
        ('PK', 'id', 'bigint', 0), ('', 'tur', 'text', 0), ('FK', 'kategori_id', 'bigint', 0),
        ('FK', 'yer_id', 'bigint', 0), ('FK', 'teslim_noktasi_id', 'bigint', 1), ('', 'baslik', 'text', 0),
        ('', 'aciklama', 'text', 1), ('', 'ayirt_edici', 'text', 1), ('', 'olay_tarihi', 'date', 0),
        ('', 'iletisim_eposta', 'text', 1), ('', 'durum', 'text', 0), ('FK,UQ', 'esya_id', 'bigint', 1),
        ('', 'olusturma_zamani', 'timestamptz', 0), ('', 'karar_zamani', 'timestamptz', 1),
    ]),
}
W, HEAD, ROW = 290, 38, 26
CW, CH = 1460, 1150
GREEN, INK, MUTED, LINE, BG, SURF, ACC = '#22402F', '#1B211D', '#5A625C', '#E0E3DC', '#F6F6F3', '#FFFFFF', '#7C9A86'

def row_y(t, i):
    return TABLES[t][1] + HEAD + ROW * i + ROW / 2

out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{CW}" height="{CH}" viewBox="0 0 {CW} {CH}" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif">',
       f'<rect width="{CW}" height="{CH}" fill="{BG}"/>',
       f'<text x="40" y="46" font-size="22" font-weight="700" fill="{GREEN}">Buluntu · ER diyagramı</text>',
       f'<text x="{CW-40}" y="46" font-size="13" fill="{MUTED}" text-anchor="end">PostgreSQL · Supabase · 8 tablo (Sprint 1–4)</text>']

def rel(a, ai, b, bi, xmid, la, lb, dashed=False, lane=None):
    ax, ay = TABLES[a][0] + W, row_y(a, ai)
    bx, by = TABLES[b][0], row_y(b, bi)
    dash = ' stroke-dasharray="5 4"' if dashed else ''
    if lane is None:
        d = f'M{ax} {ay} H{xmid} V{by} H{bx}'
    else:  # alttaki koridordan dolaş
        x1, x2, _ = lane
        d = f'M{ax} {ay} H{x1} V{lane[2]} H{x2} V{by} H{bx}'
    out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="1.4"{dash}/>')
    out.append(f'<circle cx="{ax}" cy="{ay}" r="3.5" fill="{INK}"/>')
    out.append(f'<path d="M{bx-9} {by-6} L{bx} {by} L{bx-9} {by+6}" fill="none" stroke="{INK}" stroke-width="1.4"/>')
    out.append(f'<text x="{ax+6}" y="{ay-6}" font-size="12" font-weight="700" fill="{GREEN}">{la}</text>')
    out.append(f'<text x="{bx-10}" y="{by-8}" font-size="12" font-weight="700" fill="{GREEN}" text-anchor="end">{lb}</text>')

# İlişkiler (çizgiler kutuların altında kalsın diye önce çizilir)
rel('kategori', 0, 'esya', 1, 715, '1', 'N')
rel('yer', 0, 'esya', 2, 730, '1', 'N')
rel('yer', 0, 'teslim_noktasi', 1, 360, '1', 'N')
rel('teslim_noktasi', 0, 'esya', 3, 745, '1', '0..N')
rel('teslim_noktasi', 0, 'gorevli', 2, 745, '1', '0..N')
rel('esya', 0, 'teslim', 1, 1075, '1', '0..1')
rel('esya', 0, 'sahiplik_talebi', 1, 1088, '1', 'N')
rel('esya', 0, 'bildirim', 11, 1101, '1', '0..1')
rel('kategori', 0, 'bildirim', 2, 0, '1', 'N', True, (345, 1080, 1010))
rel('yer', 0, 'bildirim', 3, 0, '1', 'N', True, (375, 1092, 1025))
rel('teslim_noktasi', 0, 'bildirim', 4, 0, '1', '0..N', True, (705, 1106, 1040))

for name, (x, y, cols) in TABLES.items():
    h = HEAD + ROW * len(cols) + 6
    out.append(f'<rect x="{x}" y="{y}" width="{W}" height="{h}" fill="{SURF}" stroke="{INK}" stroke-width="1.4" rx="4"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{W}" height="{HEAD}" fill="{GREEN}" rx="4"/>')
    out.append(f'<rect x="{x}" y="{y+HEAD-6}" width="{W}" height="6" fill="{GREEN}"/>')
    out.append(f'<text x="{x+14}" y="{y+25}" font-size="16" font-weight="700" fill="{BG}">{name}</text>')
    for i, (key, col, typ, nullable) in enumerate(cols):
        cy = y + HEAD + ROW * i
        if i:
            out.append(f'<line x1="{x}" y1="{cy}" x2="{x+W}" y2="{cy}" stroke="{LINE}"/>')
        weight = '600' if 'PK' in key else '400'
        out.append(f'<text x="{x+10}" y="{cy+18}" font-size="10.5" font-weight="700" fill="{ACC if "FK" in key else GREEN}" font-family="IBM Plex Mono, Menlo, monospace">{escape(key)}</text>')
        out.append(f'<text x="{x+62}" y="{cy+18}" font-size="13.5" font-weight="{weight}" fill="{INK}">{col}</text>')
        out.append(f'<text x="{x+W-10}" y="{cy+18}" font-size="11.5" fill="{MUTED}" text-anchor="end" font-family="IBM Plex Mono, Menlo, monospace">{typ}{" ?" if nullable else ""}</text>')

legend = ['PK birincil anahtar · FK yabancı anahtar · UQ benzersiz · UQ¹ (ad, bina) birlikte benzersiz · ? NULL olabilir',
          'Kesikli çizgi: bildirim → kategori / yer / teslim_noktasi · gorevli.user_id → auth.users (Supabase Auth)',
          'esya 1:0..1 teslim (teslim.esya_id UNIQUE) · onaylanan bildirim 1:0..1 esya (bildirim.esya_id UNIQUE)']
for i, t in enumerate(legend):
    out.append(f'<text x="40" y="{CH - 62 + i*20}" font-size="12.5" fill="{MUTED}">{escape(t)}</text>')
out.append('</svg>')
open('docs/database/er-diagram.svg', 'w').write('\n'.join(out) + '\n')
print('ok')
