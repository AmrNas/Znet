# إعداد Expo - Z Net Mobile App

## ✅ تم تحويل المشروع إلى Expo!

المشروع الآن يعمل على Expo بدلاً من React Native CLI.

## 🚀 خطوات البدء

### 1. تثبيت Expo CLI (اختياري)

**لا حاجة لتثبيت Expo CLI global!** يمكنك استخدام `npx expo` مباشرة.

إذا أردت تثبيته global (اختياري):
```bash
npm install -g @expo/cli
```

**ملاحظة:** لا تستخدم `expo-cli` القديم، استخدم `@expo/cli` الجديد.

### 2. تثبيت المكتبات

```bash
npm install
```

### 3. تشغيل التطبيق

```bash
# تشغيل Expo Dev Server
npm start
# أو
expo start

# ثم اختر:
# - 'a' للـ Android
# - 'i' للـ iOS
# - 'w' للـ Web
```

أو مباشرة:

```bash
# Android
npm run android
# أو
expo start --android

# iOS
npm run ios
# أو
expo start --ios
```

## 📱 استخدام Expo Go

### الطريقة السريعة:
1. ثبت Expo Go من App Store أو Google Play
2. شغل `expo start`
3. امسح QR Code من التطبيق

### للـ Android:
```bash
expo start --android
```

### للـ iOS:
```bash
expo start --ios
```

## 🔧 التغييرات التي تمت

### 1. package.json
- تم تحديث dependencies لـ Expo
- تم تحديث scripts لـ Expo commands
- تم إضافة `expo-linear-gradient`

### 2. app.json
- تم تحويله إلى Expo config
- تم إضافة إعدادات iOS و Android

### 3. babel.config.js
- تم تحديثه لـ `babel-preset-expo`

### 4. index.js
- تم تحديثه لـ Expo entry point

### 5. App.tsx
- تم تحديث StatusBar لـ `expo-status-bar`

### 6. Components
- تم تحديث Button و Card لاستخدام `expo-linear-gradient`

## 📦 المكتبات المضافة

- `expo` - Expo SDK
- `expo-status-bar` - Status Bar
- `expo-linear-gradient` - Linear Gradients
- `expo-router` - (اختياري) للـ file-based routing

## 🎨 Assets

أنشئ مجلد `assets` وأضف:
- `icon.png` - أيقونة التطبيق (1024x1024)
- `splash.png` - شاشة البداية (1242x2436)
- `adaptive-icon.png` - أيقونة Android (1024x1024)
- `favicon.png` - أيقونة Web (48x48)

أو استخدم:
```bash
expo install expo-asset
```

## 🚀 Build للـ Production

### Android APK:
```bash
eas build --platform android
```

### iOS:
```bash
eas build --platform ios
```

## 📝 ملاحظات

1. **Expo Go** - للتطوير السريع، استخدم Expo Go
2. **Development Build** - للـ custom native code، استخدم Development Build
3. **EAS Build** - للـ production builds، استخدم EAS Build

## 🔗 روابط مفيدة

- [Expo Documentation](https://docs.expo.dev/)
- [Expo CLI](https://docs.expo.dev/workflow/expo-cli/)
- [EAS Build](https://docs.expo.dev/build/introduction/)

---

**جاهز للبدء!** 🎉

```bash
npm install
npm start
```

