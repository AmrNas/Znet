# إعداد الشبكة - Expo

## مشكلة: الموبايل لا يتصل مع Expo

### الحلول الممكنة:

## 1. استخدام Tunnel Mode (الأسهل) ✅

```bash
npx expo start --tunnel
```

هذا يستخدم Expo's tunneling service ويعمل حتى لو لم تكونا على نفس الشبكة!

## 2. التحقق من Firewall

### Windows Firewall:
1. افتح **Windows Defender Firewall**
2. اضغط **Allow an app or feature through Windows Firewall**
3. تأكد من تفعيل **Node.js** و **Expo** للـ Private networks

أو أضف قاعدة يدوياً:
```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Expo Dev Server" -Direction Inbound -LocalPort 8081,8082 -Protocol TCP -Action Allow
```

## 3. التحقق من IP Address

تأكد من أن الموبايل والكمبيوتر على نفس الشبكة (WiFi).

```bash
# لمعرفة IP address
ipconfig

# ابحث عن IPv4 Address تحت WiFi adapter
# مثال: 192.168.1.100
```

## 4. استخدام LAN Mode

```bash
npx expo start --lan
```

هذا يجبر Expo على استخدام LAN IP بدلاً من localhost.

## 5. التحقق من Port

إذا كان Port 8081 مستخدم:

```bash
# استخدم port مختلف
npx expo start --port 8083
```

## 6. استخدام Expo Go مع Tunnel (الأفضل)

```bash
npx expo start --tunnel
```

ثم امسح QR Code من Expo Go app.

## 7. حل مشاكل Windows Firewall

### إضافة Node.js للـ Firewall:

1. افتح **Windows Security**
2. اذهب إلى **Firewall & network protection**
3. اضغط **Allow an app through firewall**
4. اضغط **Change settings**
5. ابحث عن **Node.js** وفعّل **Private**
6. إذا لم تجده، اضغط **Allow another app** وأضف:
   - `C:\Program Files\nodejs\node.exe`

## 8. استخدام ngrok (بديل)

إذا لم يعمل Tunnel Mode:

```bash
# ثبّت ngrok
npm install -g ngrok

# في terminal آخر
ngrok http 8081
```

ثم استخدم URL الذي يعطيه ngrok.

## 9. التحقق من Network Adapter

تأكد من أن WiFi adapter مفعّل:

```powershell
# عرض network adapters
Get-NetAdapter | Where-Object {$_.Status -eq "Up"}
```

## 10. إعادة تشغيل Network

```powershell
# إعادة تشغيل WiFi adapter
Restart-NetAdapter -Name "Wi-Fi"
```

## الحل السريع الموصى به:

```bash
# 1. استخدم Tunnel Mode (يعمل دائماً)
npx expo start --tunnel

# 2. أو استخدم LAN Mode
npx expo start --lan

# 3. تأكد من Firewall settings
```

## نصائح إضافية:

1. **Tunnel Mode** هو الأسهل والأكثر موثوقية
2. **LAN Mode** أسرع لكن يحتاج نفس الشبكة
3. **Firewall** غالباً هو السبب في Windows
4. تأكد من أن **Mobile Hotspot** غير مفعّل (يسبب تعارض)

---

**ملاحظة:** Tunnel Mode قد يكون أبطأ قليلاً لكنه يعمل دائماً!

