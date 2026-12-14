# موقع Marwan Portfolio — React + Express

المشروع منظم إلى مجلدَي `client` و`server`: واجهة React/Vite، وخادم Express مع MongoDB Atlas/Mongoose، وAPI للمشاريع والرسائل، وتسجيل دخول المدير ولوحة إدارية. بيانات الملف الشخصي المؤكدة موجودة في `client/src/content.js`، وروابط LinkedIn والسيرة الذاتية فارغة لحين توفرهما.

## تشغيله على Windows

فك ضغط المشروع في مجلد جديد، مثل `D:\MarwanPortfolio`. لا تخلط ملفات هذه النسخة مع مجلد مشروع قديم. ثبّت Node.js 20 أو أحدث.

في CMD الأولى:

```cmd
cd /d "D:\MarwanPortfolio\server"
npm install
copy .env.example .env
notepad .env
```

أدخل قيمك في `.env` المحلي: رابط Atlas في `MONGODB_URI`، بريد المدير في `ADMIN_EMAIL`، كلمة مرور قوية (12 محرفًا على الأقل) في `ADMIN_PASSWORD`، ومفتاحًا عشوائيًا طويلًا في `JWT_SECRET`. لا تشارك `.env` أو ترفعه إلى GitHub.

بعد حفظ الملف:

```cmd
npm run reset-admin
npm run seed
npm run dev
```

يحدّث `reset-admin` بيانات حساب المدير لتطابق `.env`. يضيف `seed` مشاريع Marwan الأربعة الحقيقية بالبيانات والروابط التي تم توفيرها. الصور اختيارية حاليًا، لذلك تظهر معاينة التصميم إلى أن نضيف Screenshots حقيقية من المشاريع. أي مشاريع مؤقتة موجودة من تشغيل سابق لا تُحذف تلقائيًا؛ احذفها يدويًا من لوحة الإدارة بعد التأكد من المشاريع الجديدة.

في CMD ثانية:

```cmd
cd /d "D:\MarwanPortfolio\client"
npm install
npm run dev
```

افتح عنوان Vite الذي يظهر، غالبًا `http://localhost:3000`. صفحة الدخول هي `/admin/login`. احذف أو عدّل المشاريع النموذجية من لوحة الإدارة وأضف بيانات مشاريعك الحقيقية عندما تكون جاهزة.

عند نشر الواجهة والخادم على نطاقين مختلفين، أنشئ ملف `client/.env` وضع عنوان الخادم العام، مثل `VITE_API_URL=https://api.example.com`، ثم نفّذ `npm run build`. اترك القيمة فارغة أثناء التطوير المحلي لأن Vite يوجّه `/api` تلقائيًا إلى الخادم على المنفذ 5000.

للتفاصيل ونقاط API، راجع `server/README.md`.

## Premium dashboard features

The admin dashboard now includes a **Site settings** workspace for the profile, Hero copy, social links, CV, SEO title/description, and Open Graph image. Project editing includes a media library: upload JPG, PNG, WebP, GIF, or AVIF files up to 8MB, preview them, remove them, and control gallery order line by line. Case study pages include a responsive gallery and click-to-open lightbox.

Uploaded media is served from the server's `uploads/` directory. In production, set `PUBLIC_API_URL` to the backend's public HTTPS origin (for example, `https://api.example.com`) so the dashboard stores image URLs pointing to the backend, not localhost. Set `CLIENT_ORIGIN` to the exact frontend origin and set `UPLOAD_DIR` to a persistent disk/path; otherwise uploaded files may disappear when the host rebuilds or restarts. The API allows cross-origin display of uploaded images while keeping the other Helmet protections enabled. Use HTTPS in production and keep `JWT_SECRET`, `MONGODB_URI`, and admin credentials outside version control. The dashboard automatically signs out after 30 minutes of inactivity, and the browser token is kept in `sessionStorage`.

For SEO, replace the placeholder host in `client/public/sitemap.xml` with the real public domain before deployment.
