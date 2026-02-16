# دليل بناء APK للتطبيق

## 📱 طرق بناء APK

هناك طريقتان رئيسيتان لبناء APK:

### الطريقة 1: EAS Build (موصى بها) ✅

هذه الطريقة تستخدم Expo Application Services لبناء APK في السحابة.

#### المتطلبات:
1. حساب Expo (مجاني)
2. EAS CLI مثبت

#### الخطوات:

##### 1. تثبيت EAS CLI:
```bash
npm install -g eas-cli
```

##### 2. تسجيل الدخول إلى Expo:
```bash
eas login
```

##### 3. إعداد المشروع:
```bash
eas build:configure
```

##### 4. بناء APK (Preview - للتجربة):
```bash
npm run build:android:apk
```

أو:
```bash
eas build --platform android --profile preview
```

##### 5. بناء APK (Production - للإصدار النهائي):
```bash
npm run build:android:production
```

أو:
```bash
eas build --platform android --profile production
```

#### بعد البناء:
- سيتم إرسال رابط التحميل إلى بريدك الإلكتروني
- أو يمكنك تحميله من: https://expo.dev/accounts/[your-account]/builds

---

### الطريقة 2: البناء المحلي (Local Build)

هذه الطريقة تبني APK على جهازك مباشرة.

#### المتطلبات:
1. Android Studio مثبت
2. Android SDK
3. Java JDK

#### الخطوات:

##### 1. إنشاء مجلدات Android/iOS:
```bash
npx expo prebuild
```

##### 2. بناء APK محلياً:
```bash
cd android
./gradlew assembleRelease
```

أو:
```bash
cd android
./gradlew assembleDebug
```

##### 3. موقع ملف APK:
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release APK: `android/app/build/outputs/apk/release/app-release.apk`

---

## 🎯 الأوامر السريعة

### بناء APK للتجربة (Preview):
```bash
npm run build:android:apk
```

### بناء APK للإصدار النهائي (Production):
```bash
npm run build:android:production
```

### بناء APK للتطوير (Development):
```bash
npm run build:android
```

---

## ⚙️ إعدادات EAS Build

تم إنشاء ملف `eas.json` مع الإعدادات التالية:

- **development**: للبناء مع Development Client
- **preview**: للبناء كـ APK للتجربة
- **production**: للبناء كـ APK للإصدار النهائي

---

## 📝 ملاحظات مهمة

### 1. تحديث projectId في app.json:
قبل البناء، يجب تحديث `projectId` في `app.json`:

```json
{
  "extra": {
    "eas": {
      "projectId": "your-actual-project-id"
    }
  }
}
```

يمكنك الحصول على projectId من:
```bash
eas init
```

### 2. Keystore (للبناء Production):
عند البناء للإصدار النهائي، سيطلب منك EAS إنشاء keystore. احفظ المعلومات بشكل آمن!

### 3. حجم APK:
- Preview APK: ~30-50 MB
- Production APK: ~20-40 MB (مضغوط أكثر)

---

## 🔧 استكشاف الأخطاء

### إذا فشل البناء:

1. **تحقق من إعدادات app.json:**
   - تأكد من وجود `package` في `android`
   - تأكد من وجود `icon` و `splash`

2. **امسح الكاش:**
   ```bash
   npx expo start --clear
   ```

3. **تحقق من الأخطاء:**
   ```bash
   eas build:list
   ```

---

## 📦 بعد بناء APK

1. **للاختبار:**
   - انقل APK إلى الموبايل
   - فعّل "تثبيت من مصادر غير معروفة" في إعدادات Android
   - ثبت APK

2. **للتوزيع:**
   - يمكنك رفعه على Google Play Store
   - أو توزيعه مباشرة للمستخدمين

---

## 🚀 الخطوات السريعة (ملخص)

```bash
# 1. تثبيت EAS CLI
npm install -g eas-cli

# 2. تسجيل الدخول
eas login

# 3. إعداد المشروع
eas build:configure

# 4. بناء APK
npm run build:android:apk
```

---

**جاهز للبناء! 🎉**

