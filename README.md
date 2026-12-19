# دليل التحديث إلى الكافي للألعاب v5 (45 ميزة جديدة مجانية)

## خطوة مهمة قبل الرفع
**لا ترفع أو تستبدل ملف `wrangler.toml` الموجود حالياً في GitHub** حتى لا تفقد معرّفات D1 وKV الحقيقية.

## الخطوة 1: تشغيل تحديث قاعدة البيانات (مرة واحدة فقط)
1. افتح لوحة **Cloudflare D1** ← قاعدة `elkafi-games-db` ← **Console**.
2. انسخ محتوى ملف `schema_v5_migration.sql` وشغّله.
   (آمن تماماً ولا يحذف أي بيانات أو ألعاب موجودة — يستخدم `CREATE TABLE IF NOT EXISTS` و`INSERT OR IGNORE`.)

## الخطوة 2: استبدال الملفات على GitHub
ارفع واستبدل الملفات التالية داخل مستودع `Elkafi-geme-` (فرع `main`):
- `src/worker.js`
- `src/layout.js`
- `src/pages/home.js`
- `src/pages/play.js`
- `src/pages/account.js`
- `src/pages/dev.js`
- `src/pages/admin.js`

*(اختياري: يمكنك الاحتفاظ بـ `src/pages/chat.js` و`public/play-sdk.js` كما هما — مضمّنان أيضاً في الحزمة للسهولة.)*

بعد الرفع، ستبني Cloudflare Workers التحديث تلقائياً في ثوانٍ.
