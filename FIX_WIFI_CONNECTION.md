# حل مشكلة: Expo يعمل على USB فقط وليس WiFi

## 🔴 المشكلة
Expo يعمل فقط عند الاتصال عبر USB، لكن لا يعمل على WiFi.

## ✅ الحل السريع

### الخطوة 1: استخدم LAN Mode بدلاً من localhost

```bash
# بدلاً من:
npm start

# استخدم:
npm run start:lan
```

أو:

```bash
npx expo start --lan
```

### الخطوة 2: أصلح Firewall (مهم جداً!)

افتح PowerShell **كـ Administrator**:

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

### الخطوة 3: تأكد من نفس الشبكة

تأكد من أن:
- ✅ الكمبيوتر والموبايل على **نفس WiFi**
- ✅ **Mobile Hotspot** غير مفعّل (يسبب تعارض)
- ✅ **VPN** غير مفعّل

### الخطوة 4: استخدم IP Address مباشرة

1. **اعرف IP address:**
   ```powershell
   ipconfig
   # ابحث عن IPv4 Address تحت WiFi adapter
   # مثال: 192.168.1.100 أو 10.2.0.2
   ```

2. **شغل Expo:**
   ```bash
   npm run start:lan
   ```

3. **في Expo Go، أدخل URL يدوياً:**
   - اضغط على **Enter URL manually**
   - أدخل: `exp://10.2.0.2:8081` (استبدل بـ IP الخاص بك)
   - أو: `exp://10.129.70.69:8081`

## 🎯 الحل الموصى به

### الطريقة 1: استخدام LAN Mode (الأسرع)

```bash
# 1. أصلح Firewall أولاً (كـ Administrator)
.\fix-firewall.ps1

# 2. شغل LAN Mode
npm run start:lan

# 3. امسح QR Code أو أدخل IP يدوياً
```

### الطريقة 2: استخدام Tunnel Mode (يعمل دائماً)

```bash
npm run start:tunnel
```

**ملاحظة:** Tunnel Mode أبطأ قليلاً لكنه يعمل حتى لو لم تكونا على نفس الشبكة!

## 📱 خطوات إضافية

### إذا لم يعمل بعد:

1. **أعد تشغيل Expo:**
   ```bash
   npx expo start --clear --lan
   ```

2. **تحقق من Port:**
   ```bash
   # إذا كان Port 8081 مستخدم
   npx expo start --lan --port 8083
   ```

3. **أعد تشغيل WiFi:**
   ```powershell
   # إعادة تشغيل WiFi adapter
   Restart-NetAdapter -Name "Wi-Fi"
   ```

4. **استخدم USB Debugging (Android):**
   ```bash
   # اتصل الموبايل بالكمبيوتر عبر USB
   # فعّل USB Debugging في الموبايل
   npx expo start --android
   ```

## 🔧 إعدادات package.json

تم تحديث `package.json` لاستخدام LAN Mode افتراضياً:

```json
{
  "scripts": {
    "start": "expo start --lan",  // ✅ الآن يستخدم LAN افتراضياً
    "start:lan": "expo start --lan",
    "start:tunnel": "expo start --tunnel"
  }
}
```

## ✅ التحقق من الحل

بعد تطبيق الحلول:

1. شغل: `npm run start:lan`
2. يجب أن ترى في Terminal:
   ```
   Metro waiting on exp://10.2.0.2:8081
   ```
3. امسح QR Code من Expo Go
4. يجب أن يعمل! ✅

## 🆘 إذا استمرت المشكلة

1. **استخدم Tunnel Mode:**
   ```bash
   npm run start:tunnel
   ```

2. **أو استخدم Web للاختبار:**
   ```bash
   npm run web
   ```

---

**الحل الموصى به:** `npm run start:lan` + إصلاح Firewall!

