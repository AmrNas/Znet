# تعليمات الإعداد - Z Net Mobile App

## ✅ ما تم إنجازه

### 1. البنية الأساسية
- ✅ إعداد TypeScript
- ✅ إعداد React Navigation
- ✅ إعداد Theme بناءً على Template
- ✅ إعداد API Client

### 2. المكونات الأساسية
- ✅ Button Component (مطابق للـ Template)
- ✅ Input Component (مطابق للـ Template)
- ✅ Card Component (مطابق للـ Template)
- ✅ ListItem Component (مطابق للـ Template)
- ✅ LoadingSpinner Component

### 3. Authentication
- ✅ Auth Store (Zustand)
- ✅ Login Screen (مطابق للـ Template)
- ✅ Splash Screen
- ✅ Navigation Setup

### 4. Navigation
- ✅ App Navigator
- ✅ Auth Navigator
- ✅ Main Navigator (Role-based)
- ✅ Admin Navigator
- ✅ Agent Navigator
- ✅ Accountant Navigator

## 🚀 الخطوات التالية

### 1. تثبيت المكتبات المطلوبة

```bash
npm install
```

**ملاحظة:** إذا واجهت مشاكل مع `react-native-linear-gradient`، يمكنك تثبيته:
```bash
npm install react-native-linear-gradient
# ثم
cd ios && pod install && cd .. # للـ iOS
```

### 2. إعداد الخطوط (اختياري)

إذا أردت استخدام خط Tajawal:
1. أضف ملفات الخطوط في `assets/fonts/`
2. أضف في `react-native.config.js`:
```js
module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ['./assets/fonts/'],
};
```
3. شغل: `npx react-native-asset`

### 3. تشغيل التطبيق

```bash
# Android
npm run android

# iOS
npm run ios
```

## 📱 الميزات الحالية

### ✅ جاهزة للاستخدام
- تسجيل الدخول مع بيانات Admin الافتراضية
- Navigation حسب Role (Admin/Agent/Accountant)
- تصميم مطابق للـ Template

### 🔄 قيد التطوير
- Dashboard Screens
- CRUD Operations للوكلاء والمشتركين
- Search & Filter
- WhatsApp Integration
- Reports & Exports

## 🎨 التصميم

التطبيق يستخدم نفس الألوان والتصميم من Template:
- **Primary:** #103545
- **Secondary:** #2995bc
- **Accent:** #e0dfe5
- **Success:** #27ae60

## 📝 ملاحظات

1. **API Base URL:** موجود في `src/api/config.ts`
2. **Admin Credentials:** موجودة في `src/api/config.ts` (للتطوير فقط)
3. **RTL Support:** التطبيق يدعم RTL بشكل كامل
4. **Theme:** جميع الألوان والمسافات في `src/theme/`

## 🐛 حل المشاكل الشائعة

### مشكلة: "Unable to resolve module"
```bash
# احذف node_modules وأعد التثبيت
rm -rf node_modules
npm install
```

### مشكلة: Metro bundler لا يعمل
```bash
# امسح الكاش
npm start -- --reset-cache
```

### مشكلة: Android build fails
```bash
cd android
./gradlew clean
cd ..
npm run android
```

## 📚 الملفات المهمة

- `App.tsx` - نقطة الدخول الرئيسية
- `src/navigation/AppNavigator.tsx` - Navigation الرئيسي
- `src/screens/common/LoginScreen.tsx` - شاشة تسجيل الدخول
- `src/api/client.ts` - API Client
- `src/store/authStore.ts` - Auth State Management
- `src/theme/` - Theme Configuration

---

**جاهز للبدء!** 🚀

