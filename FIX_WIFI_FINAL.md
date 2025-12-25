# حل نهائي: Expo لا يتصل على WiFi

## 🔍 الفرق بين المشروعين

### المشروع الشغال ✅
```json
{
  "scripts": {
    "start": "expo start"  // بدون --lan
  }
}
```

### المشروع الحالي ❌
```json
{
  "scripts": {
    "start": "expo start --lan"  // مع --lan (قد يسبب مشاكل)
  }
}
```

## ✅ الحل

### 1. استخدم `expo start` بدون `--lan`

Expo يختار الوضع تلقائياً (LAN أو Tunnel) حسب الإعدادات.

```bash
npm start
```

أو:

```bash
npx expo start
```

### 2. امسح إعدادات .expo/settings.json

تم تحديث `.expo/settings.json` ليكون مثل المشروع الشغال:

```json
{
  "dev": true,
  "minify": false,
  "urlRandomness": null,
  "scheme": "znet"
}
```

**تم إزالة:**
- `"hostType": "lan"` - دع Expo يختار تلقائياً
- `"lanType": "ip"` - غير ضروري

### 3. امسح الكاش وأعد التشغيل

```bash
npx expo start --clear
```

## 🎯 الخطوات

1. **أوقف Expo** (Ctrl+C)

2. **امسح الكاش:**
   ```bash
   npx expo start --clear
   ```

3. **شغل Expo:**
   ```bash
   npm start
   ```

4. **Expo سيختار تلقائياً:**
   - إذا كانا على نفس WiFi → يستخدم LAN
   - إذا لم يكونا على نفس WiFi → يستخدم Tunnel

5. **امسح QR Code** من Expo Go

## 📱 إذا لم يعمل

### استخدم Tunnel Mode مباشرة:

```bash
npm run start:tunnel
```

**Tunnel Mode يعمل دائماً حتى لو لم تكونا على نفس الشبكة!**

---

## 🔧 ملاحظات

- ✅ **لا تستخدم `--lan`** في `npm start` - دع Expo يختار تلقائياً
- ✅ **امسح الكاش** قبل كل محاولة جديدة
- ✅ **استخدم Tunnel Mode** إذا استمرت المشكلة

---

**الحل:** استخدم `npm start` بدون `--lan` مثل المشروع الشغال!

