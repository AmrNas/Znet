# حل مشكلة: التطبيق لا يفتح بعد التثبيت

## 🔍 المشاكل المحتملة والحلول:

### 1. **تفعيل "Install from Unknown Sources"**
إذا كان التطبيق لا يثبت أصلاً:

**Android 8+ (Oreo):**
1. Settings > Apps > Special access > Install unknown apps
2. اختر المتصفح الذي استخدمته للتحميل (Chrome/Firefox)
3. فعّل "Allow from this source"

**Android 7 أو أقدم:**
1. Settings > Security
2. فعّل "Unknown sources"

---

### 2. **التطبيق يفتح لكن يتوقف فوراً (Crash)**
هذا يعني مشكلة في الكود. للتحقق:

**على الكمبيوتر:**
```bash
# شغّل adb logcat لرؤية الأخطاء
adb logcat | grep -i "error\|exception\|crash"
```

**أو استخدم Android Studio:**
- افتح Android Studio
- Tools > Logcat
- ابحث عن أخطاء عند فتح التطبيق

---

### 3. **التطبيق لا يظهر في قائمة التطبيقات**
- تأكد من أن التثبيت اكتمل بنجاح
- أعد تشغيل الموبايل
- ابحث عن "Z Net" في قائمة التطبيقات

---

### 4. **مشكلة في التوقيع (Signing)**
إذا ظهرت رسالة "App not installed" أو "Package appears to be corrupt":

**الحل:**
- احذف أي نسخة قديمة من التطبيق
- أعد تحميل الـ APK من EAS
- ثبّت مرة أخرى

---

### 5. **مشكلة في الأذونات**
تأكد من أن التطبيق لديه الصلاحيات المطلوبة:
- Settings > Apps > Z Net > Permissions
- فعّل "Internet" و "Network access"

---

## 🔧 خطوات التشخيص:

### الخطوة 1: تحقق من التثبيت
```bash
# على الكمبيوتر (مع USB debugging)
adb devices
adb shell pm list packages | grep znet
```

### الخطوة 2: شغّل التطبيق يدوياً
```bash
adb shell am start -n com.znet.mobile/.MainActivity
```

### الخطوة 3: راجع Logs
```bash
adb logcat -c  # مسح الـ logs
adb logcat | grep -i "znet\|error\|exception"
# ثم افتح التطبيق على الموبايل
```

---

## ✅ الحل السريع:

1. **احذف التطبيق القديم** (إن وجد)
2. **أعد تحميل الـ APK** من رابط EAS
3. **ثبّت مرة أخرى** مع تفعيل "Unknown sources"
4. **افتح التطبيق** من قائمة التطبيقات

---

## 📱 إذا لم يعمل:

أرسل لي:
1. **نوع الخطأ** (لا يفتح / يفتح ويتوقف / رسالة خطأ)
2. **نموذج الموبايل** و **إصدار Android**
3. **Logs** من `adb logcat` (إن أمكن)

---

## 🎯 Build جديد بدون expo-dev-client:

إذا كانت المشكلة من `expo-dev-client`، يمكن بناء نسخة standalone:

```bash
# Build بدون dev client (standalone)
npx eas-cli build --platform android --profile production --non-interactive
```

