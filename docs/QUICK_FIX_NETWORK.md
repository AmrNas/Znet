# حل سريع لمشكلة الاتصال - Expo

## 🚀 الحل الأسرع (Tunnel Mode)

```bash
npm run start:tunnel
```

أو:

```bash
npx expo start --tunnel
```

**هذا يعمل دائماً حتى لو لم تكونا على نفس الشبكة!**

## 🔧 إذا أردت استخدام LAN Mode (أسرع)

### 1. إصلاح Firewall (Windows)

**كـ Administrator:**
```powershell
# افتح PowerShell كـ Administrator
# ثم شغل:
.\fix-firewall.ps1
```

أو يدوياً:
1. افتح **Windows Security**
2. **Firewall & network protection**
3. **Allow an app through firewall**
4. **Change settings**
5. ابحث عن **Node.js** وفعّل **Private**

### 2. استخدم LAN Mode

```bash
npm run start:lan
```

أو:

```bash
npx expo start --lan
```

## 📱 الخطوات

1. **شغل Tunnel Mode:**
   ```bash
   npm run start:tunnel
   ```

2. **امسح QR Code** من Expo Go

3. **جاهز!** ✅

## ⚠️ ملاحظات

- **Tunnel Mode** أبطأ قليلاً لكنه يعمل دائماً
- **LAN Mode** أسرع لكن يحتاج نفس WiFi
- **Firewall** غالباً هو السبب في Windows

---

**الحل الموصى به:** استخدم `npm run start:tunnel` دائماً!

