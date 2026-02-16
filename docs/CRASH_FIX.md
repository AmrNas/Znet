# حل مشكلة: التطبيق يفتح ثم يتوقف فوراً (Crash)

## 🔴 المشكلة:
التطبيق يفتح ثم يتوقف فوراً بعد التثبيت.

## ✅ الحلول المطبقة:

### 1. إزالة `expo-dev-client` من plugins
- **السبب:** `expo-dev-client` يحتاج development build وليس standalone
- **الحل:** تم إزالة `expo-dev-client` من `app.json` plugins

### 2. إضافة Error Boundary
- **السبب:** لمعرفة سبب الـ crash
- **الحل:** تم إضافة Error Boundary في `App.tsx`

### 3. إصلاح `initialize` في AppNavigator
- **السبب:** `initialize` قد لا يتم استدعاؤه بشكل صحيح
- **الحل:** تم إضافة `useEffect` لاستدعاء `initialize` عند بدء التطبيق

---

## 🔧 خطوات التشخيص:

### 1. الحصول على Logs من الموبايل:
```bash
# على الكمبيوتر (مع USB debugging)
adb logcat -c  # مسح الـ logs
adb logcat | grep -i "error\|exception\|crash\|znet"
# ثم افتح التطبيق على الموبايل
```

### 2. التحقق من الأخطاء الشائعة:

#### أ) مشكلة في الخطوط:
- تأكد من وجود `@expo-google-fonts/tajawal` في `package.json`
- تأكد من تحميل الخطوط قبل عرض التطبيق

#### ب) مشكلة في AsyncStorage:
- تأكد من تثبيت `@react-native-async-storage/async-storage`
- تحقق من أن البيانات المحفوظة صحيحة

#### ج) مشكلة في Navigation:
- تأكد من تثبيت `@react-navigation/native` و `@react-navigation/stack`
- تحقق من أن `AppNavigator` يعمل بشكل صحيح

#### د) مشكلة في RTL:
- `I18nManager.forceRTL` قد يسبب مشاكل في بعض الأجهزة
- جرب تعطيل RTL مؤقتاً للاختبار

---

## 🎯 Build جديد:

### Build بدون expo-dev-client (Standalone):
```bash
npx eas-cli build --platform android --profile production --non-interactive
```

### Build مع expo-dev-client (Development):
```bash
# أعد إضافة expo-dev-client في app.json
npx eas-cli build --platform android --profile development --non-interactive
```

---

## 📱 اختبار سريع:

### 1. احذف التطبيق القديم:
```bash
adb uninstall com.znet.mobile
```

### 2. ثبّت النسخة الجديدة:
- حمّل الـ APK من رابط EAS
- ثبّت على الموبايل

### 3. افتح التطبيق:
- راقب الـ logs في `adb logcat`
- تحقق من أي أخطاء تظهر

---

## 🔍 الأخطاء الشائعة:

### Error: "Unable to resolve module"
**الحل:**
```bash
npm install
npx expo install --fix
```

### Error: "Font not found"
**الحل:**
- تأكد من وجود الخطوط في `assets/`
- تحقق من `useFonts` في `App.tsx`

### Error: "Navigation container not found"
**الحل:**
- تأكد من وجود `NavigationContainer` في `AppNavigator`
- تحقق من تثبيت `@react-navigation/native`

---

## 📝 ملاحظات:

1. **Error Boundary** سيعرض رسالة خطأ بدلاً من crash
2. **Logs** مهمة جداً لتشخيص المشكلة
3. **Development Build** قد يكون أفضل للاختبار
4. **Production Build** للاستخدام النهائي

---

## 🚀 الخطوات التالية:

1. ✅ إزالة `expo-dev-client` من plugins
2. ✅ إضافة Error Boundary
3. ✅ إصلاح `initialize`
4. ⏳ بناء APK جديد
5. ⏳ اختبار على الموبايل
6. ⏳ مراجعة Logs

---

**إذا استمرت المشكلة، أرسل:**
- Logs من `adb logcat`
- نوع الخطأ (إن ظهر في Error Boundary)
- نموذج الموبايل وإصدار Android

