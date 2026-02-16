# إصلاح مشكلة Invalid UUID appId

## 🔴 المشكلة
```
Invalid UUID appId
Error: GraphQL request failed.
```

## ✅ الحل

تم إزالة `projectId` الخاطئ من `app.json`. الآن يجب إنشاء projectId جديد.

### الخطوات:

#### 1. تأكد من تسجيل الدخول:
```bash
eas login
```

#### 2. إنشاء projectId جديد:
```bash
eas build:configure
```

سيطلب منك:
- إنشاء مشروع جديد؟ اضغط `Y` (Yes)
- سيتم إنشاء projectId تلقائياً

#### 3. أو استخدم:
```bash
npx eas init
```

---

## 📝 ملاحظة

بعد تشغيل `eas build:configure` أو `eas init`، سيتم تحديث `app.json` تلقائياً بـ projectId صحيح.

---

**الآن جرب:**
```bash
eas build:configure
```

