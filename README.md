# مساعد الشباب السوداني

تطبيق ويب عربي (RTL) يساعد الشباب السوداني في الفرص، أفكار المشروعات، وتعلّم الذكاء الاصطناعي، بالاعتماد على Gemini.

**المطوّر:** معاوية إسماعيل إبراهيم — mawya1214@gmail.com

## التشغيل محلياً
```
npm install
cp .env.example .env.local   # ثم ضع GEMINI_API_KEY
npm run dev
```

## النشر (Render أو أي استضافة Node)
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- متغير البيئة: `GEMINI_API_KEY`

## بناء APK
الـAPK يتصل بالخادم المنشور عبر `VITE_API_URL`. يُبنى تلقائياً من GitHub Actions (Capacitor).
