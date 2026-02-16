# HTTPS Setup Guide - دليل إعداد HTTPS

## لماذا HTTPS؟

✅ **الأمان:** تشفير البيانات
✅ **لا حاجة لـ cleartext traffic:** Android لا يحتاج إعدادات خاصة
✅ **أفضل للمستخدمين:** أكثر أماناً وثقة

## المتطلبات

### 1. SSL Certificate
- يمكن استخدام Let's Encrypt (مجاني)
- أو شراء SSL certificate

### 2. إعداد السيرفر
- إعداد Nginx كـ reverse proxy
- أو استخدام HTTPS مباشرة في Express

## الخطوات

### الخيار 1: استخدام Nginx (موصى به)

1. **تثبيت Nginx على السيرفر**
2. **إعداد SSL Certificate:**
   ```bash
   # استخدام Let's Encrypt
   certbot --nginx -d yourdomain.com
   ```

3. **إعداد Nginx:**
   ```nginx
   server {
       listen 443 ssl;
       server_name yourdomain.com;
       
       ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
       
       location /api/v1 {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### الخيار 2: HTTPS مباشرة في Express

1. **إضافة SSL certificates إلى السيرفر**
2. **تعديل `app.js`:**
   ```javascript
   const https = require('https');
   const fs = require('fs');
   
   const options = {
     key: fs.readFileSync('path/to/private-key.pem'),
     cert: fs.readFileSync('path/to/certificate.pem')
   };
   
   https.createServer(options, app).listen(443);
   ```

## بعد إعداد HTTPS

1. **تغيير BASE_URL في `src/api/config.ts`:**
   ```typescript
   BASE_URL: 'https://yourdomain.com/api/v1',
   ```

2. **إزالة `usesCleartextTraffic` من `app.json`** (لن نحتاجه)

3. **إزالة Plugin** (لن نحتاجه)

## ملاحظات

- ⚠️ **إذا كان السيرفر على IP فقط (بدون domain):** لن يعمل Let's Encrypt
- ✅ **الحل:** استخدام self-signed certificate أو شراء SSL certificate
- 🔒 **الأمان:** HTTPS يحمي البيانات من التلاعب

