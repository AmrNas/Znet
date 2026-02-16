# حل مشكلة: Failed to download remote update

## 🔴 المشكلة
```
Uncaught error: java.IOException: Failed to download remote update
```

## ✅ الحلول

### الحل 1: استخدام LAN Mode بدلاً من Tunnel

```bash
# أوقف Tunnel Mode (Ctrl+C)
# ثم شغل:
npm run start:lan
```

أو:

```bash
npx expo start --lan
```

### الحل 2: إعادة بناء الكاش

```bash
# امسح الكاش تماماً
npx expo start --clear

# أو
npx expo start --reset-cache
```

### الحل 3: استخدام Localhost مع USB Debugging (Android)

إذا كنت تستخدم Android:

1. **فعّل USB Debugging:**
   - Settings > About phone > Tap "Build number" 7 times
   - Settings > Developer options > USB debugging

2. **اتصل بالكمبيوتر عبر USB**

3. **شغل:**
   ```bash
   npx expo start --android
   ```

### الحل 4: استخدام Development Build

```bash
# ثبّت Expo Development Build
npx expo install expo-dev-client

# ثم شغل
npx expo start --dev-client
```

### الحل 5: التحقق من الاتصال بالإنترنت

```bash
# تحقق من الاتصال
ping expo.io

# إذا لم يعمل، جرب:
npx expo start --offline
```

### الحل 6: استخدام IP Address مباشرة

1. **اعرف IP address:**
   ```powershell
   ipconfig
   # ابحث عن IPv4 Address (مثال: 192.168.1.100)
   ```

2. **شغل Expo:**
   ```bash
   npx expo start --lan
   ```

3. **في Expo Go، أدخل URL يدوياً:**
   ```
   exp://192.168.1.100:8081
   ```

### الحل 7: إعادة تثبيت Expo Go

1. احذف Expo Go من الموبايل
2. ثبّته مرة أخرى
3. جرب مرة أخرى

### الحل 8: استخدام Web Version للاختبار

```bash
npm run web
```

هذا يعمل في المتصفح ويمكنك اختبار الوظائف الأساسية.

## 🎯 الحل الموصى به (خطوة بخطوة)

### للـ Android:

1. **أوقف Tunnel Mode:**
   ```bash
   # اضغط Ctrl+C
   ```

2. **شغل LAN Mode:**
   ```bash
   npm run start:lan
   ```

3. **أصلح Firewall:**
   ```powershell
   # كـ Administrator
   .\fix-firewall.ps1
   ```

4. **امسح QR Code** من Expo Go

5. **إذا لم يعمل، استخدم USB:**
   ```bash
   npx expo start --android
   ```

### للـ iOS:

1. **استخدم Tunnel Mode:**
   ```bash
   npm run start:tunnel
   ```

2. **أو استخدم LAN Mode:**
   ```bash
   npm run start:lan
   ```

3. **امسح QR Code** من Camera app

## 🔍 تشخيص المشكلة

### تحقق من:
1. ✅ نفس WiFi network (للـ LAN Mode)
2. ✅ Firewall settings
3. ✅ Expo Go app محدث
4. ✅ Internet connection يعمل
5. ✅ Port 8081/8082 غير مستخدم

### جرب:
```bash
# 1. امسح الكاش
npx expo start --clear

# 2. استخدم LAN
npx expo start --lan

# 3. إذا لم يعمل، استخدم USB (Android)
npx expo start --android
```

## 📱 بديل: استخدام Web للاختبار

```bash
npm run web
```

يفتح التطبيق في المتصفح ويمكنك اختبار الوظائف الأساسية.

---

**الحل الأكثر نجاحاً:** استخدم `npm run start:lan` مع إصلاح Firewall!

