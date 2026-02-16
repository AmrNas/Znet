# 🔧 حل مشكلة "Failed to download remote update" - الآن!

## المشكلة:
```
Uncaught error: java.IOException: Failed to download remote update
```

## ✅ الحل السريع:

### الخطوة 1: أوقف Tunnel Mode
اضغط `Ctrl+C` في Terminal

### الخطوة 2: شغل LAN Mode
```bash
npm run start:lan
```

### الخطوة 3: أصلح Firewall (مهم!)
افتح PowerShell **كـ Administrator**:
```powershell
cd C:\Users\Amr\source\repos\Znet
.\fix-firewall.ps1
```

### الخطوة 4: امسح QR Code
من Expo Go app

---

## 🎯 إذا لم يعمل:

### البديل 1: استخدام USB (Android)
```bash
# اتصل الموبايل بالكمبيوتر عبر USB
# فعّل USB Debugging في الموبايل
npx expo start --android
```

### البديل 2: استخدام Web للاختبار
```bash
npm run web
```

### البديل 3: إدخال URL يدوياً
في Expo Go:
1. اضغط على **Enter URL manually**
2. أدخل:
   ```
   exp://10.2.0.2:8081
   ```
   أو
   ```
   exp://10.129.70.69:8081
   ```

---

## 📝 ملاحظات:

- **Tunnel Mode** قد لا يعمل بسبب مشاكل في الاتصال
- **LAN Mode** أسرع وأكثر موثوقية
- **Firewall** يجب أن يسمح بـ Node.js
- تأكد من أن الموبايل والكمبيوتر على **نفس WiFi**

---

**الحل الموصى به:** `npm run start:lan` + إصلاح Firewall!

