# 🐍 بازی مار (Snake Game)

یک بازی وب مدرن مار با کنترل‌های صفحه‌کلید و لمسی، مکث، راه‌اندازی مجدد، گزینه‌های دشواری و ردیابی امتیاز.

## ✨ ویژگی‌ها

- 🎮 کنترل با صفحه‌کلید (کلیدهای جهت‌دار و WASD)
- 📱 کنترل لمسی (کشیدن انگشت + دکمه‌های D-Pad)
- ⏸️ مکث و ادامه بازی
- 🔄 راه‌اندازی مجدد
- 🎯 سه سطح دشواری (آسان، متوسط، سخت)
- 🏆 ردیابی امتیاز فعلی و بالاترین رکورد (ذخیره در localStorage)
- 🎨 طراحی مدرن با انیمیشن‌های سبک
- 📐 ریسپانسیو برای دسکتاپ و موبایل

## 🚀 استقرار روی GitHub Pages

### روش خودکار (توصیه شده)

1. این repository را به GitHub push کنید:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

2. به تنظیمات repository بروید:
   - **Settings** → **Pages**
   - در بخش **Source** گزینه **GitHub Actions** را انتخاب کنید

3. Workflow به صورت خودکار با هر push به شاخه `main` اجرا می‌شود.

### دسترسی به بازی

پس از deploy موفق، بازی در آدرس زیر در دسترس خواهد بود:

```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/
```

## 🎮 نحوه بازی

### دسکتاپ
| کلید | عملکرد |
|------|---------|
| ↑ ↓ ← → یا W A S D | حرکت مار |
| Space یا Escape | مکث / ادامه |
| Enter | شروع بازی |

### موبایل
- **کشیدن انگشت** روی صفحه: تغییر جهت
- **دکمه‌های D-Pad**: تغییر جهت
- **دکمه وسط**: مکث / ادامه

## 🛠️ توسعه محلی

```bash
npm install
npm run dev
```

## 📦 Build

```bash
npm run build
```

فایل‌های خروجی در پوشه `dist` قرار می‌گیرند.

## 🔧 تکنولوژی‌ها

- React 18
- TypeScript
- Vite
- Tailwind CSS 4
- Canvas API (رندر بازی)
