# حل مشكلة AsyncStorage Warning

## 🔴 المشكلة:
```
[AsyncStorage] Passing null/undefined as value is not supported. 
If you want to remove value, Use .removeItem method instead. 
Passed value: undefined
Passed key: token
```

## ✅ الحل:

### المشكلة:
AsyncStorage لا يقبل `null` أو `undefined` كقيمة. يجب استخدام `removeItem` بدلاً من `setItem` مع `null/undefined`.

### ما تم إصلاحه:

1. **في `authStore.ts`:**
   - التحقق من `token` قبل حفظه
   - استخدام `removeItem` بدلاً من `setItem` مع `null/undefined`
   - تنظيف البيانات غير الصالحة في `initialize`

2. **في `client.ts`:**
   - التحقق من `token` قبل استخدامه
   - تجاهل القيم `null` أو `undefined`

## 📝 القواعد:

### ✅ صحيح:
```typescript
// حفظ قيمة صالحة
await AsyncStorage.setItem('token', 'valid-token-string');

// حذف قيمة
await AsyncStorage.removeItem('token');

// التحقق قبل الحفظ
if (token && token !== 'null' && token !== 'undefined') {
  await AsyncStorage.setItem('token', token);
}
```

### ❌ خطأ:
```typescript
// لا تفعل هذا
await AsyncStorage.setItem('token', null); // ❌
await AsyncStorage.setItem('token', undefined); // ❌
await AsyncStorage.setItem('token', token); // ❌ إذا token = undefined
```

## 🔍 التحقق:

بعد الإصلاح، يجب أن يختفي التحذير. إذا استمر:

1. **امسح AsyncStorage:**
   ```typescript
   await AsyncStorage.clear();
   ```

2. **أعد تسجيل الدخول**

3. **تحقق من Console** للتأكد من عدم وجود أخطاء

---

**تم إصلاح المشكلة في:**
- `src/store/authStore.ts`
- `src/api/client.ts`

