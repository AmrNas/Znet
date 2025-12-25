# تطبيق Z Net - نظام إدارة وكلاء Starlink

## 📱 نظرة عامة

تطبيق React Native متكامل لإدارة وكلاء خدمة Starlink في مختلف المناطق. يتيح النظام إدارة الوكلاء والمشتركين، تحديد أسعار الصرف، وإرسال تذكيرات تلقائية عبر واتساب.

## ✨ الميزات الرئيسية

- 👥 **إدارة المستخدمين**: إدارة الوكلاء والمحاسبين والمشتركين
- 📊 **لوحات تحكم متخصصة**: لوحة تحكم منفصلة لكل دور (Admin, Agent, Accountant)
- 💰 **إدارة مالية**: تتبع المدفوعات والتسويات والأرصدة
- 📱 **تذكيرات واتساب**: إرسال تذكيرات تلقائية قبل يومين من موعد الدفع
- 🔍 **بحث وفلترة متقدمة**: بحث شامل في جميع البيانات مع فلترة متعددة المعايير
- 📈 **تقارير وإحصائيات**: تقارير مفصلة عن الأداء والإيرادات
- 📤 **تصدير البيانات**: تصدير المدفوعات والمشتركين كملفات Excel

## 🎯 الأدوار في النظام

### 1. صاحب الشركة (Admin)
- إضافة وإدارة الوكلاء والمحاسبين
- إدارة البنية التحتية (الأبراج، الأقسام، المناطق)
- إدارة المشتركين والباقات
- تحديد سعر الصرف الموحد
- مراقبة المدفوعات والتسويات
- إرسال رسائل جماعية
- تصدير التقارير

### 2. الوكيل (Agent)
- إدارة المشتركين في منطقته
- تسجيل المدفوعات المستلمة
- عرض التسويات والرصيد
- إضافة وتعديل المشتركين

### 3. المحاسب (Accountant)
- مراجعة المدفوعات
- معالجة التسويات
- تصغير حسابات الوكلاء
- عرض التقارير المالية

## 🛠️ التقنيات المستخدمة

- **React Native** - Framework التطبيق
- **TypeScript** - للأنواع الآمنة
- **React Navigation** - للتنقل بين الشاشات
- **React Query** - لإدارة الحالة والـ API Calls
- **Zustand** - لإدارة الحالة العامة
- **Axios** - للـ HTTP Requests
- **React Hook Form** - لإدارة النماذج
- **AsyncStorage** - للتخزين المحلي

## 📦 التثبيت والبدء

### المتطلبات الأساسية
- Node.js >= 18
- Expo CLI (`npm install -g expo-cli`)
- Expo Go App (للاختبار السريع)

### خطوات التثبيت

```bash
# الانتقال إلى المجلد
cd Znet

# تثبيت المكتبات
npm install

# تشغيل Expo Dev Server
npm start
# أو
expo start

# ثم اختر:
# - 'a' للـ Android
# - 'i' للـ iOS
# - 'w' للـ Web
```

### استخدام Expo Go (الطريقة السريعة)
1. ثبت Expo Go من App Store أو Google Play
2. شغل `expo start`
3. امسح QR Code من التطبيق

### تشغيل مباشر
```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

### ملاحظات مهمة
- تأكد من أن API Server يعمل على `http://45.9.61.216/api/v1`
- بيانات Admin الافتراضية موجودة في `src/api/config.ts`
- التصميم مبني على Template الموجود في `Files/Template2/t2.html`

## 🔧 الإعداد

1. إنشاء ملف `.env` في جذر المشروع:
```
API_BASE_URL=https://your-api-url.com/api/v1
WHATSAPP_API_KEY=your-whatsapp-api-key
```

2. تحديث `API_BASE_URL` في `src/api/client.ts`

## 📱 الشاشات

### الشاشات المشتركة
- Splash Screen
- Login Screen
- Global Search Screen
- Profile & Settings Screen

### شاشات Admin
- Dashboard
- Agent Management
- Accountant Management
- Infrastructure Management (Towers, Sections, Areas)
- Subscriber Management
- Plan Management
- Payments & Settlements
- Messages
- Reports & Exports
- System Settings

### شاشات Agent
- Dashboard
- My Subscribers
- My Payments
- My Settlements

### شاشات Accountant
- Dashboard
- Payment Management
- Settlement Processing
- Financial Reports

## 🔐 الأمان

- تخزين آمن للـ Tokens
- التحقق من الصلاحيات في كل عملية
- استخدام HTTPS فقط
- إدارة آمنة للجلسات

## 📝 API Documentation

جميع الـ APIs ترجع Response بنفس الشكل:
```json
{
  "success": boolean,
  "code": string,
  "message": string,
  "data": Object | Array
}
```

للتفاصيل الكاملة، راجع ملف `Files/DOC.md`

## 🎨 التصميم

التطبيق يستخدم نظام ألوان موحد:
- Primary: #103545
- Secondary: #2995bc
- Accent: #e0dfe5
- Success: #27ae60

## 📄 الترخيص

[أضف معلومات الترخيص هنا]

## 👥 المساهمون

[أضف قائمة المساهمين هنا]

## 📞 الدعم

للأسئلة والدعم، يرجى التواصل عبر [البريد الإلكتروني أو الرابط]

---

**تم التطوير بواسطة:** [اسم المطور]
**تاريخ الإصدار:** 2024

