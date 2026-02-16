# Network Debug Guide - دليل تصحيح مشاكل الشبكة

## المشكلة
عند فتح APK على الموبايل، يظهر خطأ "يرجى التأكد من الاتصال بالشبكة" رغم وجود إنترنت.

## الحلول المطبقة

### 1. إعدادات Android في app.json
```json
"android": {
  "usesCleartextTraffic": true,
  "permissions": [
    "INTERNET",
    "ACCESS_NETWORK_STATE"
  ]
}
```
✅ **تم التطبيق**

### 2. Network Security Config Plugin
تم إنشاء `app.plugin.js` لإضافة Network Security Config صريح.
✅ **تم التطبيق**

### 3. تحسين Logging
تم إضافة logging مفصل في `src/api/client.ts` لتتبع:
- URL الكامل للطلبات
- تفاصيل أخطاء الشبكة
- حالة الـ token

## خطوات التحقق قبل Build

### 1. التحقق من السيرفر
```bash
# من الموبايل، افتح المتصفح وجرب:
http://45.9.61.216/api/v1/auth/login
```

### 2. التحقق من Firewall
- تأكد أن السيرفر يسمح بالاتصالات من IP الموبايل
- تأكد أن Port 80 (HTTP) مفتوح

### 3. اختبار الاتصال
```bash
# من الموبايل (استخدم تطبيق Terminal أو ADB)
ping 45.9.61.216
```

## بعد Build

### 1. فحص Logs
بعد تثبيت APK، افتح Logcat:
```bash
adb logcat | grep -E "API|Network|Error"
```

### 2. التحقق من الأخطاء
ابحث عن:
- `ERR_NETWORK` - مشكلة في الاتصال
- `ECONNREFUSED` - السيرفر يرفض الاتصال
- `ETIMEDOUT` - انتهت مهلة الاتصال
- `ENOTFOUND` - لا يمكن العثور على السيرفر

## الحلول البديلة

### إذا استمرت المشكلة:

1. **استخدام HTTPS بدلاً من HTTP**
   - تغيير `BASE_URL` في `src/api/config.ts` إلى HTTPS
   - الحصول على SSL Certificate للسيرفر

2. **استخدام Domain Name بدلاً من IP**
   - إضافة DNS record للسيرفر
   - استخدام domain name في `BASE_URL`

3. **التحقق من Network Security Policy**
   - بعض أجهزة Android تمنع HTTP بشكل كامل
   - قد نحتاج إلى Network Security Config أكثر تفصيلاً

## ملاحظات مهمة

- `usesCleartextTraffic: true` يجب أن يكون كافياً لـ Android 9+
- إذا كان السيرفر على نفس الشبكة، استخدم IP المحلي
- تأكد أن السيرفر يعمل ويستقبل الطلبات من خارج الشبكة المحلية

