#!/usr/bin/env python3
"""TORVA · make the QR code for a product page

  pip install segno
  python tools/make_qr.py https://YOUR-SITE/ SHO-001

Writes qr/SHO-001.png (1640 px, print) and qr/SHO-001.svg (vector).
Static code: the link is stored inside the code itself, nothing expires."""
import sys
from pathlib import Path
import segno

if len(sys.argv) != 3:
    sys.exit('usage: python tools/make_qr.py https://YOUR-SITE/ SHO-001')
base, sku = sys.argv[1].rstrip('/') + '/', sys.argv[2].upper()
url = f'{base}p/{sku}/'
out = Path(__file__).resolve().parent.parent / 'qr'; out.mkdir(exist_ok=True)
q = segno.make(url, error='m')
q.save(out / f'{sku}.png', scale=40, border=4, dark='#0F1012', light='#FFFFFF')
q.save(out / f'{sku}.svg', scale=10, border=4, dark='#0F1012', light='#FFFFFF')
print(url, '· version', q.version, '· saved in qr/')
