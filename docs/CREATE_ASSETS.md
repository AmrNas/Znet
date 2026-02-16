# إنشاء Assets للتطبيق

## الملفات المطلوبة

أنشئ الملفات التالية في مجلد `assets/`:

### 1. icon.png
- الحجم: 1024x1024 pixels
- الاستخدام: أيقونة التطبيق الرئيسية
- يمكنك استخدام `Files/Logo.jpg` كأساس

### 2. splash.png
- الحجم: 1242x2436 pixels (أو أي حجم مناسب)
- الاستخدام: شاشة البداية
- يمكنك استخدام `Files/Intro.png` كأساس

### 3. adaptive-icon.png (Android)
- الحجم: 1024x1024 pixels
- الاستخدام: أيقونة Android Adaptive
- يمكنك نسخ icon.png

### 4. favicon.png (Web)
- الحجم: 48x48 pixels
- الاستخدام: أيقونة المتصفح
- يمكنك استخدام نسخة صغيرة من icon.png

## طريقة سريعة (مؤقت)

يمكنك إنشاء ملفات placeholder بسيطة أو استخدام الصور الموجودة في `Files/`:

```bash
# نسخ Logo كـ icon (مؤقت)
copy Files\Logo.jpg assets\icon.png

# نسخ Intro كـ splash (مؤقت)
copy Files\Intro.png assets\splash.png
```

## ملاحظة

هذه الملفات مؤقتة. يجب إنشاء ملفات عالية الجودة لـ production.

---

**للآن، يمكنك استخدام الصور الموجودة في `Files/` كـ placeholder.**

