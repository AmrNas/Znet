# حل المشاكل الشائعة - Z Net

## مشكلة: metro-cache error

إذا واجهت خطأ `Cannot find module 'metro-cache'`:

```bash
# استخدم expo install لتثبيت الإصدارات الصحيحة
npx expo install --fix
```

## مشكلة: Package subpath not exported

إذا واجهت خطأ `Package subpath './src/stores/FileStore' is not defined`:

```bash
# حدّث الإصدارات المتوافقة
npx expo install @expo/metro-config react-native

# ثم امسح الكاش
npx expo start --clear
```

## مشكلة: @tsconfig/react-native not found

إذا واجهت خطأ `File '@tsconfig/react-native/tsconfig.json' not found`:

```bash
# ثبّت المكتبة المطلوبة
npm install --save-dev @tsconfig/react-native

# ثم أعد التشغيل
npx expo start --clear
```

## مشكلة: Expo لا يبدأ

```bash
# 1. امسح الكاش
npx expo start --clear

# 2. إذا لم يعمل، امسح node_modules
rm -rf node_modules
npm install

# 3. امسح Expo cache
npx expo start --clear
```

## مشكلة: المكتبات غير متوافقة

```bash
# استخدم expo install دائماً للمكتبات المتعلقة بـ React Native
npx expo install [package-name]

# أو لتحديث كل شيء
npx expo install --fix
```

## نصائح عامة

1. **استخدم `expo install` دائماً** للمكتبات المتعلقة بـ React Native/Expo
2. **لا تستخدم `npm install` مباشرة** للمكتبات التي لها إصدارات محددة في Expo
3. **امسح الكاش** إذا واجهت مشاكل: `npx expo start --clear`
4. **تحقق من الإصدارات** باستخدام: `npx expo install --check`

## الأوامر المفيدة

```bash
# فحص الإصدارات المتوافقة
npx expo install --check

# تحديث كل شيء للإصدارات الصحيحة
npx expo install --fix

# تشغيل مع مسح الكاش
npx expo start --clear

# إعادة بناء الكاش
npx expo start --reset-cache
```

## مشكلة: الموبايل لا يتصل مع Expo

إذا كان الموبايل لا يستطيع الاتصال مع Expo على نفس الشبكة:

### الحل السريع:
```bash
# استخدم Tunnel Mode (يعمل دائماً حتى لو لم تكونا على نفس الشبكة)
npm run start:tunnel
# أو
npx expo start --tunnel
```

### حلول أخرى:
```bash
# استخدم LAN Mode
npm run start:lan
# أو
npx expo start --lan

# تحقق من Firewall settings (راجع NETWORK_SETUP.md)
```

**راجع ملف `NETWORK_SETUP.md` للحلول التفصيلية.**

## مشكلة: Failed to download remote update

إذا واجهت خطأ `java.IOException: Failed to download remote update`:

### الحل السريع:
```bash
# 1. أوقف Tunnel Mode (Ctrl+C)
# 2. استخدم LAN Mode
npm run start:lan

# 3. أصلح Firewall (كـ Administrator)
.\fix-firewall.ps1
```

### حلول أخرى:
- استخدم USB: `npx expo start --android`
- استخدم Web: `npm run web`
- أدخل URL يدوياً في Expo Go

**راجع ملف `FIX_DOWNLOAD_ERROR.md` للحلول التفصيلية.**

## مشكلة: Cannot find module '@react-native/js-polyfills'

إذا واجهت خطأ `Cannot find module '@react-native/js-polyfills'`:

```bash
npx expo install @react-native/js-polyfills
```

## مشكلة: Unable to resolve asset "./assets/icon.png"

إذا واجهت خطأ `Unable to resolve asset`:

1. **تأكد من وجود مجلد assets:**
   ```bash
   mkdir assets
   ```

2. **أنشئ ملفات placeholder:**
   - `assets/icon.png` (1024x1024)
   - `assets/splash.png` (1242x2436)
   - `assets/adaptive-icon.png` (1024x1024)
   - `assets/favicon.png` (48x48)

3. **أو استخدم الصور الموجودة:**
   ```powershell
   Copy-Item "Files\Logo.jpg" "assets\icon.png"
   Copy-Item "Files\Intro.png" "assets\splash.png"
   ```

**راجع ملف `CREATE_ASSETS.md` للتفاصيل.**

---

**ملاحظة:** دائماً استخدم `npx expo install` بدلاً من `npm install` للمكتبات المتعلقة بـ Expo/React Native.

