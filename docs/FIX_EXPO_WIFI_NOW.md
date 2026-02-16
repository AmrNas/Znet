# حل مشكلة WiFi - Expo لا يتصل على نفس الجهاز

## 🔴 المشكلة
Expo يعمل على USB فقط، لكن لا يعمل على WiFi رغم أن المشروع الثاني كان يعمل 100%!

## ✅ الحل السريع (خطوة بخطوة)

### الخطوة 1: امسح الكاش تماماً

```bash
# أوقف Expo إذا كان شغال (Ctrl+C)
# ثم:
npx expo start --clear --lan
```

### الخطوة 2: تحقق من IP Address

```powershell
ipconfig
# ابحث عن IPv4 Address تحت WiFi adapter
# مثال: 10.2.0.2 أو 10.129.70.69
```

### الخطوة 3: استخدم IP مباشرة في Expo Go

1. **شغل Expo:**
   ```bash
   npm run start:lan
   ```

2. **في Expo Go:**
   - اضغط على **"Enter URL manually"**
   - أدخل: `exp://10.2.0.2:8081` (استبدل بـ IP الخاص بك)
   - أو: `exp://10.129.70.69:8081`

### الخطوة 4: تحقق من Firewall

```powershell
# كـ Administrator
.\fix-firewall.ps1
```

### الخطوة 5: استخدم Tunnel Mode (إذا لم يعمل LAN)

```bash
npm run start:tunnel
```

**Tunnel Mode يعمل دائماً حتى لو لم تكونا على نفس الشبكة!**

---

## 🔍 مقارنة مع المشروع الذي يعمل

إذا كان المشروع الثاني يعمل، تحقق من:

### 1. إعدادات .expo/settings.json

تم إنشاء ملف `.expo/settings.json` مع الإعدادات الصحيحة:

```json
{
  "hostType": "lan",
  "lanType": "ip",
  "dev": true,
  "minify": false,
  "scheme": "znet"
}
```

### 2. إعدادات package.json

تم تحديث `package.json` لاستخدام LAN افتراضياً:

```json
{
  "scripts": {
    "start": "expo start --lan"
  }
}
```

### 3. تحقق من Port

```bash
# إذا كان Port 8081 مستخدم
npx expo start --lan --port 8082
```

---

## 🎯 الحل الموصى به (الأسرع)

### الطريقة 1: Tunnel Mode (يعمل دائماً)

```bash
npm run start:tunnel
```

**مميزات:**
- ✅ يعمل حتى لو لم تكونا على نفس الشبكة
- ✅ لا يحتاج Firewall settings
- ✅ يعمل دائماً

**عيوب:**
- ⚠️ أبطأ قليلاً من LAN

### الطريقة 2: LAN Mode مع IP مباشر

```bash
# 1. شغل Expo
npm run start:lan

# 2. اعرف IP
ipconfig

# 3. في Expo Go، أدخل:
exp://YOUR_IP:8081
```

---

## 🔧 إصلاحات إضافية

### إذا استمرت المشكلة:

1. **أعد تشغيل WiFi:**
   ```powershell
   Restart-NetAdapter -Name "Wi-Fi"
   ```

2. **تحقق من Mobile Hotspot:**
   - تأكد من إيقاف Mobile Hotspot
   - يسبب تعارض مع WiFi

3. **تحقق من VPN:**
   - أطفئ VPN إذا كان مفعلاً
   - يسبب مشاكل في الاتصال

4. **استخدم Port مختلف:**
   ```bash
   npx expo start --lan --port 8083
   ```

5. **أعد تثبيت Expo Go:**
   - احذف Expo Go من الموبايل
   - ثبّته مرة أخرى
   - جرب مرة أخرى

---

## 📱 خطوات التحقق

بعد تطبيق الحلول:

1. ✅ شغل: `npm run start:lan`
2. ✅ يجب أن ترى: `Metro waiting on exp://10.2.0.2:8081`
3. ✅ في Expo Go، أدخل IP يدوياً
4. ✅ يجب أن يعمل!

---

## 🆘 إذا لم يعمل بعد

**استخدم Tunnel Mode دائماً:**

```bash
npm run start:tunnel
```

هذا يعمل 100% حتى لو لم تكونا على نفس الشبكة!

---

**ملاحظة:** تم إنشاء ملف `.expo/settings.json` لفرض استخدام LAN Mode.

