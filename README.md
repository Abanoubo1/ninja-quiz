# ضربة نينجا — مسابقة تفاعلية

هذه نسخة تجريبية ثانية بترويسة «اجتماع جامعيين وخريجين». احتفظ بالنسخة الأولى كما هي حتى تقرر اعتماد هذا التصميم.

موقع عربي ثابت للمسابقة. يعمل من المتصفح مباشرة، مع عجلة قرعة، فرق ولاعبين، أسئلة، توقيت، تحكيم ونقاط. حالة البطولة تُحفظ في متصفح الجهاز الذي يديرها؛ لا توجد مزامنة مباشرة بين الأجهزة حاليًا.

## تشغيل الموقع

- على استضافة Hostinger: ارفع **محتويات** مجلد `site-deploy/dist` إلى `public_html/ninja`، ثم افتح `https://avakastour-youth.online/ninja/`.
- على Windows دون استضافة: شغّل `Start-Ninja.cmd` بعد تثبيت Python 3. تعمل هذه النسخة على المنفذ `8767` بمعزل عن حفظ النسخة الأولى. تفاصيل التشغيل في [README-AR.md](README-AR.md).

## ملفات المشروع

- ملفات HTML وCSS وJavaScript الأساسية موجودة في جذر المستودع.
- `site-deploy/dist` نسخة الموقع الجاهزة للرفع، وتشمل صورة المسرح.
- `scripts/test_wheel.js` يتحقق من ظهور كل فريق مرة واحدة ومن تنوع القرعة.
- `scripts/package_hosted_site.py` يُنشئ أرشيف الاستضافة من `site-deploy/dist` داخل `output`.

## التحقق بعد أي تعديل

```powershell
node --check game-upgrade.js
node scripts/test_wheel.js
python scripts/package_hosted_site.py
python scripts/package_game.py
python scripts/smoke_bundle.py
```

قبل إنشاء أرشيف جديد، انسخ ملفات الموقع التي عدلتها من الجذر إلى `site-deploy/dist`. المستودع لا ينشر إلى Hostinger تلقائيًا؛ الرفع خطوة مستقلة.
