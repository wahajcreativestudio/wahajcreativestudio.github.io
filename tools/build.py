#!/usr/bin/env python3
"""TORVA · build the pages from data/products.json

Run from the site folder:   python tools/build.py
It writes index.html (catalogue) and p/<SKU>/index.html for every SKU,
and removes pages of SKUs that are no longer in products.json.
Python 3 only, no extra packages."""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKU_RE = re.compile(r'^[A-Z]{2,5}-\d{3,5}$')

def main():
    data = json.loads((ROOT / 'data/products.json').read_text(encoding='utf-8'))
    errors = []
    for sku, p in data.items():
        if not SKU_RE.match(sku):
            errors.append(f'{sku}: SKU must look like SHO-001')
        for key in ('name', 'category', 'type', 'cartonPairs', 'sizes', 'pricePerPair', 'availability', 'colors'):
            if key not in p:
                errors.append(f'{sku}: missing "{key}"')
        if p.get('availability') not in ('in_stock', 'low', 'out'):
            errors.append(f'{sku}: availability must be in_stock, low or out')
        for c in p.get('colors', []):
            for img in c.get('images', []) + ([c['thumb']] if c.get('thumb') else []):
                if not (ROOT / img).is_file():
                    errors.append(f'{sku}: image not found: {img}')
    if errors:
        print('Fix these first:\n  ' + '\n  '.join(errors)); sys.exit(1)

    (ROOT / 'index.html').write_text((ROOT / 'templates/catalog.html').read_text(encoding='utf-8'), encoding='utf-8')
    tpl = (ROOT / 'templates/product.html').read_text(encoding='utf-8')
    pdir = ROOT / 'p'; pdir.mkdir(exist_ok=True)
    for old in pdir.iterdir():
        if old.is_dir() and old.name not in data:
            shutil.rmtree(old); print('removed', old.name)
    for sku in data:
        d = pdir / sku; d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(tpl.replace('{{SKU}}', sku).replace('{{ROOT}}', '../../'), encoding='utf-8')
        print('built  p/' + sku + '/')
    print(f'done · {len(data)} product(s)')

if __name__ == '__main__':
    main()
