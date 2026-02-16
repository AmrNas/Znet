# تشخيص مشكلة Login - Invalid Token

## 🔍 خطوات التشخيص

### 1. تحقق من Console Logs

بعد محاولة تسجيل الدخول، افتح Console وابحث عن:

```
Login response: {...}
Token received: ...
User received: ...
```

هذا سيعطيك معلومات عن ما يرجع الـ API.

### 2. تحقق من API Response Structure

الـ API يجب أن يرجع:
```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "...",
  "data": {
    "user": { ... },
    "token": "jwt-token-here"
  }
}
```

### 3. تحقق من الاتصال بالـ API

تأكد من:
- ✅ API Server يعمل على `http://45.9.61.216/api/v1`
- ✅ الموبايل/المحاكي يستطيع الوصول للإنترنت
- ✅ لا يوجد Firewall يمنع الاتصال

### 4. تحقق من بيانات الدخول

تأكد من:
- ✅ Phone: `0981765555`
- ✅ Password: `superadmin12345@SUPER`

### 5. اختبر API مباشرة

يمكنك استخدام Postman أو curl:

```bash
curl -X POST http://45.9.61.216/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "0981765555",
    "password": "superadmin12345@SUPER"
  }'
```

## 🔧 الحلول المحتملة

### الحل 1: API يرجع structure مختلف

إذا كان الـ API يرجع token في مكان مختلف، عدّل `authStore.ts`:

```typescript
// بدلاً من
const { user, token } = response.data;

// جرب
const token = response.data.token || response.token;
const user = response.data.user || response.user;
```

### الحل 2: API لا يرجع token

إذا كان الـ API لا يرجع token:
- تحقق من Postman Documentation
- تحقق من أن الـ API يعمل بشكل صحيح
- قد تحتاج لتحديث API endpoint

### الحل 3: مشكلة في Network

```bash
# اختبر الاتصال
ping 45.9.61.216

# اختبر API
curl http://45.9.61.216/api/health
```

## 📝 معلومات مفيدة

بعد محاولة تسجيل الدخول، راجع Console logs وأرسل:
1. Login response structure
2. Error message الكامل
3. Network request details

---

**ملاحظة:** تم إضافة logging في `authStore.ts` لمساعدتك في التشخيص.

