# إصلاح خطأ Build Failed

## 🔴 المشكلة
```
Build failed
Unknown error. See logs of the Install dependencies build phase for more information.
```

## ✅ الحل

تم إضافة `NPM_CONFIG_LEGACY_PEER_DEPS` إلى إعدادات EAS Build في `eas.json`.

هذا يحل مشكلة peer dependencies conflicts التي تسبب فشل تثبيت الحزم.

---

## 🚀 جرب البناء مرة أخرى:

```bash
npm run build:android:apk
```

---

## 📝 ملاحظات

- تم إضافة `NPM_CONFIG_LEGACY_PEER_DEPS: "true"` لجميع profiles
- هذا يسمح لـ npm بتجاهل peer dependency conflicts
- نفس الإعداد الذي استخدمناه محلياً مع `--legacy-peer-deps`

---

**الآن جرب البناء مرة أخرى!**

