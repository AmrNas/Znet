# حل سريع: مشكلة WiFi مع Expo

## 🔍 المشكلة
- USB يعمل ✅
- WiFi لا يعمل ❌
- النسخ حديثة على الموبايل واللابتوب

## ✅ الحل السريع (خطوات عملية)

### الخطوة 1: أوقف Expo الحالي
اضغط `Ctrl+C` في Terminal لإيقاف Expo

### الخطوة 2: امسح الكاش وشغل Expo بـ LAN Mode
```bash
npx expo start --clear --lan
```

أو:
```bash
npm run start:lan
```

### الخطوة 3: تحقق من IP Address
بعد تشغيل Expo، يجب أن ترى في Terminal:
```
Metro waiting on exp://10.2.0.2:8081
```
أو:
```
Metro waiting on exp://10.60.244.69:8081
```

### الخطوة 4: استخدم IP مباشرة في Expo Go

في Expo Go على الموبايل:
1. اضغط على **"Enter URL manually"** (أدخل الرابط يدوياً)
2. أدخل أحد:
   - `exp://10.2.0.2:8081`
   - `exp://10.60.244.69:8081`
   
**استخدم IP الذي يظهر في Terminal بعد تشغيل Expo!**

### الخطوة 5: تحقق من Firewall (إذا لم يعمل)

افتح PowerShell **كـ Administrator** و شغّل:
```powershell
cd C:\Users\Amr\source\repos\Znet
.\fix-firewall.ps1
```

أو يدوياً:
1. افتح **Windows Security**
2. **Firewall & network protection**
3. **Allow an app through firewall**
4. **Change settings**
5. ابحث عن **Node.js** وفعّل **Private**
6. إذا لم تجده، اضغط **Allow another app** وأضف:
   - `C:\Program Files\nodejs\node.exe`

---

## 🎯 إذا لم يعمل بعد

### الحل البديل: Tunnel Mode (يعمل دائماً!)
```bash
npm run start:tunnel
```

**Tunnel Mode يعمل حتى لو لم تكونا على نفس WiFi!**

---

## 📋 التحقق من المشاكل الشائعة

### 1. تأكد من نفس WiFi
- ✅ الكمبيوتر والموبايل على **نفس شبكة WiFi**
- ✅ **Mobile Hotspot** غير مفعّل (يسبب تعارض)
- ✅ **VPN** غير مفعّل

### 2. تحقق من IP Address
```powershell
ipconfig
```
ابحث عن IPv4 Address تحت WiFi adapter. يجب أن يكون مثل:
- `10.2.0.2`
- `10.60.244.69`
- `192.168.x.x`

### 3. أعد تشغيل WiFi Adapter
```powershell
Restart-NetAdapter -Name "Wi-Fi"
```

---

## 🔧 ما تم إصلاحه

✅ تم إنشاء ملف `.expo/settings.json` مع الإعدادات:
- `"hostType": "lan"` - لإجبار Expo على استخدام LAN
- `"lanType": "ip"` - لاستخدام IP مباشرة

---

## 📱 خطوات سريعة (ملخص)

1. **أوقف Expo** (Ctrl+C)
2. **شغل:** `npx expo start --clear --lan`
3. **انسخ IP** من Terminal (مثال: `exp://10.2.0.2:8081`)
4. **في Expo Go:** أدخل URL يدوياً
5. **إذا لم يعمل:** شغّل `npm run start:tunnel`

---

**ملاحظة:** USB يعمل لأن Expo يستخدم localhost (127.0.0.1) عند الاتصال عبر USB. للحصول على WiFi، يجب أن يستخدم Expo LAN IP الخاص بالكمبيوتر.

