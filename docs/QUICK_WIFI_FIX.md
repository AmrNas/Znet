# حل سريع: Expo WiFi

## 🚀 الحل الأسرع (Tunnel Mode)

```bash
npm run start:tunnel
```

**هذا يعمل دائماً حتى لو لم تكونا على نفس الشبكة!**

---

## 🔧 إذا أردت LAN Mode

### الخطوة 1: أصلح Firewall

```powershell
# كـ Administrator
.\fix-firewall.ps1
```

### الخطوة 2: شغل Expo

```bash
npm start
```

### الخطوة 3: استخدم IP مباشرة

1. اعرف IP:
   ```powershell
   ipconfig
   # ابحث عن IPv4 Address (مثال: 10.2.0.2)
   ```

2. في Expo Go:
   - اضغط "Enter URL manually"
   - أدخل: `exp://10.2.0.2:8081`

---

## ✅ ما تم تحديثه:

1. ✅ `app.json` - أضفت `web.bundler: "metro"` و `supportsRTL: true`
2. ✅ `app.json` - أضفت permissions للإنترنت
3. ✅ حذف `.expo/settings.json` - Expo يختار تلقائياً
4. ✅ `package.json` - `"start": "expo start"` بدون flags

---

## 🎯 الحل الموصى به:

**استخدم Tunnel Mode دائماً:**

```bash
npm run start:tunnel
```

**هذا الحل الوحيد المضمون 100%!**

---

**ملاحظة:** تم مسح كاش `.expo` تماماً. جرب الآن!

