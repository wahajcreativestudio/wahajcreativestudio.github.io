# TORVA · موقع كتالوج الجملة (تجريبي)

موقع ثابت مستقل ضمن ملف أعمال WAHAJ · مشروع ٤. لا يحتاج خادماً ولا قاعدة بيانات ولا أي خدمة مدفوعة. كل البيانات والأسعار تجريبية.

## الروابط
| الصفحة | المسار |
|---|---|
| الكتالوج | `/` |
| صفحة المنتج | `/p/SHO-001/` |
| أي منتج لاحق | `/p/SHO-002/`، `/p/SHO-003/` … |

## بنية الملفات
```
index.html            الكتالوج (يُبنى تلقائياً)
p/SHO-001/index.html  صفحة المنتج (تُبنى تلقائياً)
data/products.json    ← بيانات كل المنتجات (هنا تضيف المنتجات)
assets/config.js      ← رقم واتساب ووضع DEMO (هنا تضيف الرقم)
assets/app.js         منطق الصفحة: الألوان، المقاسات، المجموع، رسالة واتساب
assets/style.css      هوية TORVA
img/sho-001/          صور المنتج (WebP مضغوطة 720×960)
templates/            قوالب الصفحات
tools/build.py        يبني صفحات /p/SKU من products.json
tools/make_qr.py      يصنع QR لأي كود
404.html              صفحة الرابط غير الموجود
```

## إضافة منتج جديد (مثال SHO-002)
1. ضع صوره في `img/sho-002/` بصيغة WebP أو JPG، بنسبة 3:4 (مثلاً 720×960)، وصورة مصغّرة 300×400 لكل لون إن أردت.
2. انسخ كتلة `SHO-001` في `data/products.json` وغيّر الكود والبيانات:
```json
"SHO-002": {
  "name": "اسم الموديل",
  "category": "RUNNING",
  "type": "رياضي",
  "cartonPairs": 6,
  "sizes": [40, 41, 42, 43, 44, 45],
  "pricePerPair": 14.50,
  "currency": "USD",
  "availability": "in_stock",
  "demo": true,
  "colors": [
    { "name": "أبيض", "hex": "#F2F2F2",
      "images": ["img/sho-002/white-1.webp", "img/sho-002/white-2.webp"],
      "thumb": "img/sho-002/white-thumb.webp" }
  ]
}
```
   - `availability`: `in_stock` متوفر · `low` كمية محدودة · `out` غير متوفر (يُعطَّل زر الطلب).
   - صيغة الكود: حروف ثم شرطة ثم أرقام، مثل `SHO-002`.
3. شغّل: `python tools/build.py` ← ينشئ `p/SHO-002/index.html` ويتحقق من وجود الصور.
4. ارفع الملفات المتغيرة إلى المستودع. الكتالوج يعرض المنتج الجديد تلقائياً.

بلا Python؟ انسخ مجلد `p/SHO-001` باسم `p/SHO-002`، وافتح `index.html` داخله، واستبدل كل `SHO-001` بـ `SHO-002`.

## إضافة رقم واتساب الحقيقي لاحقاً
في `assets/config.js`:
```js
whatsappNumber: "9639XXXXXXXX",   // أرقام فقط، بلا + أو 00
```
لا حاجة لإعادة البناء. ما دام الحقل فارغاً يفتح واتساب بالرسالة جاهزة ويختار المرسل جهة الإرسال، ويظهر «WHATSAPP · DEMO CONTACT».
عند اعتماد بيانات حقيقية فقط: `demo: false` يخفي شارات DEMO.

## النشر المجاني على GitHub Pages (بلا برامج)
1. أنشئ حساباً مجانياً على github.com.
2. **New repository** ← الاسم: `USERNAME.github.io` (اسم حسابك نفسه) ← Public ← Create.
   هذا يعطي أقصر رابط: `https://USERNAME.github.io/p/SHO-001/`
3. في صفحة المستودع: **uploading an existing file** ← اسحب **محتوى** مجلد الموقع (وليس المجلد نفسه) ← **Commit changes**.
4. **Settings ← Pages** ← Source: **Deploy from a branch** ← Branch: `main` / `(root)` ← Save.
5. بعد دقيقة إلى دقيقتين يعمل الموقع على `https://USERNAME.github.io/`.

## QR لكل كود
```
pip install segno
python tools/make_qr.py https://USERNAME.github.io/ SHO-001
```
ينتج `qr/SHO-001.png` و`qr/SHO-001.svg`. الكود ثابت: الرابط مكتوب داخله ولا ينتهي.

## الانتقال لاحقاً إلى نطاق TORVA
المسار `/p/SKU/` ثابت على أي استضافة. عند شراء `torva.store` مثلاً يُربط بـ GitHub Pages من Settings ← Pages ← Custom domain، فيصبح الرابط `https://torva.store/p/SHO-001/` بالكود نفسه. الأكواد المطبوعة على الرابط القديم تحتاج إعادة طباعة، ما لم تُطبع من البداية على النطاق النهائي.

---
عرض تصوّري لملف أعمال WAHAJ · الصور مراجع توضيحية · العلامات التجارية ملك لأصحابها ولا توجد شراكة رسمية مع TORVA.
