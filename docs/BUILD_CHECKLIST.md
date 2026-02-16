# Build Checklist - قائمة التحقق قبل Build

## ✅ الإعدادات المطبقة

### 1. Android Network Settings
- ✅ `usesCleartextTraffic: true` في `app.json`
- ✅ `INTERNET` و `ACCESS_NETWORK_STATE` permissions
- ✅ Network Security Config Plugin (`app.plugin.js`)

### 2. API Configuration
- ✅ Base URL: `http://45.9.61.216/api/v1`
- ✅ Timeout: 10000ms
- ✅ Enhanced error logging

### 3. Logging
- ✅ Detailed request/response logging
- ✅ Network error detection
- ✅ Token validation logging

## 🔍 خطوات التحقق قبل Build

### 1. اختبار الاتصال بالسيرفر
```bash
node test-connection.js
```

**يجب أن يظهر:**
- ✅ Server is reachable!
- ✅ Server is working correctly!

**إذا ظهر خطأ:**
- ❌ DO NOT BUILD
- 🔧 أصلح مشكلة الاتصال أولاً

### 2. التحقق من الموبايل
من الموبايل، افتح المتصفح وجرب:
```
http://45.9.61.216/api/v1/auth/login
```

**يجب أن:**
- ✅ الصفحة تفتح (حتى لو كان هناك خطأ 404 أو 400)
- ✅ لا تظهر رسالة "لا يمكن الوصول إلى الموقع"

### 3. التحقق من Firewall
- ✅ Port 80 (HTTP) مفتوح على السيرفر
- ✅ السيرفر يقبل الاتصالات من خارج الشبكة المحلية
- ✅ لا يوجد firewall يمنع الاتصال من IP الموبايل

## 🚀 خطوات Build

### 1. التأكد من الإعدادات
```bash
# تحقق من app.json
cat app.json | grep -A 5 "android"

# تحقق من plugin
cat app.plugin.js
```

### 2. Build للمستخدم
```bash
# Build APK للمستخدم
eas build --platform android --profile preview
```

### 3. بعد Build
- ✅ تثبيت APK على الموبايل
- ✅ فتح التطبيق
- ✅ محاولة تسجيل الدخول
- ✅ فحص Logcat للأخطاء:
  ```bash
  adb logcat | grep -E "API|Network|Error"
  ```

## 🐛 حل المشاكل

### إذا ظهر "خطأ في الاتصال بالشبكة":

1. **فحص Logs:**
   ```bash
   adb logcat | grep -E "API Request|Network Error|ERR_NETWORK"
   ```

2. **التحقق من:**
   - 🔍 هل السيرفر يعمل؟
   - 🔍 هل IP address صحيح؟
   - 🔍 هل Firewall يسمح بالاتصال؟
   - 🔍 هل الموبايل متصل بالإنترنت؟

3. **الحلول:**
   - ✅ تأكد أن السيرفر يعمل: `curl http://45.9.61.216/api/v1/auth/login`
   - ✅ تأكد أن Firewall يسمح بالاتصالات من خارج الشبكة
   - ✅ جرب ping من الموبايل: `ping 45.9.61.216`

## 📝 ملاحظات مهمة

- `usesCleartextTraffic: true` يجب أن يكون كافياً لـ Android 9+
- Plugin `app.plugin.js` يضيف Network Security Config إضافي
- Logging مفصل سيساعد في تحديد المشكلة بعد Build

## ⚠️ تحذير

**لا تقم بعمل Build إذا:**
- ❌ `test-connection.js` يفشل
- ❌ لا يمكن الوصول للسيرفر من الموبايل
- ❌ Firewall يمنع الاتصال

