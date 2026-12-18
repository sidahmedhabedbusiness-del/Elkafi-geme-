# دليل نشر منصة الكافي للألعاب (`games.elkafi.app` + `play.elkafi.app`)

هذا الدليل مصمم للعمل مباشرة من متصفح الهاتف عبر **GitHub** و**Cloudflare Dashboard** (أو Google Cloud Shell عند الحاجة).

## 1. إنشاء قاعدة البيانات والتخزين (Cloudflare Dashboard)
1. افتح **D1** وأنشئ قاعدة جديدة باسم **`elkafi-games-db`**.
2. افتح **R2** وأنشئ Bucket جديد باسم **`elkafi-games`**.
3. افتح **KV** وأنشئ Namespace (أو اربط الموجود) وانسخ الـ `ID`.
4. ضع معرفات `D1` و`KV` داخل ملف `wrangler.toml`.

## 2. تطبيق مخطط الجداول
من داخل تبويب **Console** في قاعدة `elkafi-games-db` على Cloudflare Dashboard، الصق محتوى **`schema.sql`** ونفّذه لمرة واحدة.

## 3. ضبط الأسرار (مهم جداً لإغلاق لوحة الإدارة)
في إعدادات Worker **`elkafi-games`** ← **Settings** ← **Variables and Secrets**:
- أضف Secret باسم **`ADMIN_EMAIL`** وضع فيه البريد الإلكتروني الوحيد المسموح له بفتح `/admin`.
- أضف Secret باسم **`SESSION_PEPPER`** وضع فيه نصاً عشوائياً طويلاً (32 حرفاً على الأقل).

## 4. ربط النطاقين الفرعيين (دون المساس بـ `elkafi.app` الحالي)
في تبويب **Settings** ← **Domains & Routes** داخل Worker **`elkafi-games`**:
- أضف **`games.elkafi.app`** (الواجهة الأمامية + المطور + الإدارة).
- أضف **`play.elkafi.app`** (معزل تشغيل الألعاب `iframe` من R2).

## 5. رفع أول لعبة
1. أنشئ حساباً في `/login` باستخدام بريد الإدارة `ADMIN_EMAIL` (يأخذ صلاحية `admin` تلقائياً).
2. ارفع ملفات اللعبة إلى R2 تحت المسار:
   `games/{gameId}/{versionId}/index.html`
3. أرسل اللعبة للمراجعة من **`/dev`**، ثم وافق عليها من **`/admin`** لتظهر فوراً في الواجهة الأمامية.

## ملاحظة أمان
- لا ترفع أبداً قيمة `ADMIN_EMAIL` أو `SESSION_PEPPER` داخل ملفات GitHub العامة.
