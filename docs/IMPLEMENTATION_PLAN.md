# خطة تنفيذ تطبيق Z Net - React Native

## 📋 نظرة عامة على المشروع

تطبيق React Native لإدارة وكلاء Starlink مع الميزات التالية:
- إدارة الوكلاء والمشتركين
- نظام باقات متعدد
- تذكيرات تلقائية عبر واتساب
- إدارة مالية ومحاسبية
- تقارير وإحصائيات

---

## 🏗️ البنية التقنية المقترحة

### التقنيات الأساسية
- **React Native** (Expo أو CLI)
- **TypeScript** للأنواع الآمنة
- **React Navigation** للتنقل
- **React Query / TanStack Query** لإدارة الحالة والـ API
- **AsyncStorage** للتخزين المحلي
- **React Hook Form** للنماذج
- **Zustand / Redux Toolkit** لإدارة الحالة العامة
- **React Native Paper / NativeBase** للـ UI Components
- **Axios** للـ HTTP Requests
- **React Native WhatsApp** لإرسال الرسائل

---

## 📁 هيكل المشروع

```
Znet/
├── src/
│   ├── api/                    # API Services
│   │   ├── client.ts          # Axios configuration
│   │   ├── auth.ts            # Authentication APIs
│   │   ├── admin.ts           # Admin APIs
│   │   ├── agent.ts           # Agent APIs
│   │   ├── accountant.ts      # Accountant APIs
│   │   ├── subscribers.ts     # Subscriber APIs
│   │   ├── payments.ts        # Payment APIs
│   │   ├── search.ts          # Search APIs
│   │   └── exports.ts         # Export APIs
│   │
│   ├── navigation/             # Navigation Setup
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── AdminNavigator.tsx
│   │   ├── AgentNavigator.tsx
│   │   └── AccountantNavigator.tsx
│   │
│   ├── screens/                # Screens
│   │   ├── common/            # Common Screens
│   │   │   ├── SplashScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── SearchScreen.tsx
│   │   │   └── ProfileScreen.tsx
│   │   │
│   │   ├── admin/             # Admin Screens
│   │   │   ├── DashboardScreen.tsx
│   │   │   ├── agents/
│   │   │   │   ├── AgentListScreen.tsx
│   │   │   │   ├── AddAgentScreen.tsx
│   │   │   │   └── EditAgentScreen.tsx
│   │   │   ├── accountants/
│   │   │   │   ├── AccountantListScreen.tsx
│   │   │   │   ├── AddAccountantScreen.tsx
│   │   │   │   └── EditAccountantScreen.tsx
│   │   │   ├── infrastructure/
│   │   │   │   ├── towers/
│   │   │   │   ├── sections/
│   │   │   │   └── areas/
│   │   │   ├── subscribers/
│   │   │   │   ├── SubscriberListScreen.tsx
│   │   │   │   ├── AddSubscriberScreen.tsx
│   │   │   │   └── EditSubscriberScreen.tsx
│   │   │   ├── plans/
│   │   │   │   ├── PlanListScreen.tsx
│   │   │   │   ├── AddPlanScreen.tsx
│   │   │   │   └── EditPlanScreen.tsx
│   │   │   ├── payments/
│   │   │   │   └── PaymentListScreen.tsx
│   │   │   ├── settlements/
│   │   │   │   └── SettlementListScreen.tsx
│   │   │   ├── messages/
│   │   │   │   ├── MessageListScreen.tsx
│   │   │   │   └── SendMessageScreen.tsx
│   │   │   └── reports/
│   │   │       └── ReportsScreen.tsx
│   │   │
│   │   ├── agent/             # Agent Screens
│   │   │   ├── DashboardScreen.tsx
│   │   │   ├── subscribers/
│   │   │   │   ├── MySubscriberListScreen.tsx
│   │   │   │   ├── AddSubscriberScreen.tsx
│   │   │   │   └── EditSubscriberScreen.tsx
│   │   │   ├── payments/
│   │   │   │   ├── PaymentListScreen.tsx
│   │   │   │   └── AddPaymentScreen.tsx
│   │   │   └── settlements/
│   │   │       └── SettlementScreen.tsx
│   │   │
│   │   └── accountant/        # Accountant Screens
│   │       ├── DashboardScreen.tsx
│   │       ├── payments/
│   │       │   └── PaymentListScreen.tsx
│   │       ├── settlements/
│   │       │   └── SettlementListScreen.tsx
│   │       └── reports/
│   │           └── FinancialReportsScreen.tsx
│   │
│   ├── components/            # Reusable Components
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── ListItem.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── FilterModal.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── forms/
│   │   │   ├── AgentForm.tsx
│   │   │   ├── SubscriberForm.tsx
│   │   │   ├── PlanForm.tsx
│   │   │   └── PaymentForm.tsx
│   │   └── charts/
│   │       └── StatisticsChart.tsx
│   │
│   ├── store/                 # State Management
│   │   ├── authStore.ts
│   │   ├── userStore.ts
│   │   └── settingsStore.ts
│   │
│   ├── hooks/                 # Custom Hooks
│   │   ├── useAuth.ts
│   │   ├── useSubscribers.ts
│   │   ├── usePayments.ts
│   │   └── useSearch.ts
│   │
│   ├── utils/                 # Utilities
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   └── storage.ts
│   │
│   ├── types/                 # TypeScript Types
│   │   ├── api.ts
│   │   ├── user.ts
│   │   ├── subscriber.ts
│   │   ├── payment.ts
│   │   └── plan.ts
│   │
│   ├── theme/                 # Theme & Styles
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── spacing.ts
│   │
│   └── App.tsx                # Root Component
│
├── assets/                    # Assets
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── .env                       # Environment Variables
├── package.json
├── tsconfig.json
└── app.json                   # Expo Config (if using Expo)
```

---

## 🎯 مراحل التنفيذ

### المرحلة 1: الإعداد الأساسي (Foundation) - أسبوع 1

#### 1.1 إعداد المشروع
- [ ] إنشاء مشروع React Native (Expo أو CLI)
- [ ] إعداد TypeScript
- [ ] تثبيت المكتبات الأساسية:
  - React Navigation
  - React Query
  - Axios
  - AsyncStorage
  - React Hook Form
  - UI Library (React Native Paper أو NativeBase)
- [ ] إعداد ESLint و Prettier
- [ ] إعداد Git و .gitignore

#### 1.2 البنية الأساسية
- [ ] إنشاء هيكل المجلدات
- [ ] إعداد Theme (الألوان من Template)
  - Primary: #103545
  - Secondary: #2995bc
  - Accent: #e0dfe5
  - Success: #27ae60
- [ ] إنشاء مكونات UI الأساسية:
  - Button
  - Input
  - Card
  - ListItem
  - LoadingSpinner
- [ ] إعداد API Client مع Axios
- [ ] إعداد AsyncStorage للـ Token

#### 1.3 Authentication
- [ ] إنشاء Auth Store (Zustand)
- [ ] إنشاء Login Screen
- [ ] إنشاء Splash Screen
- [ ] إعداد Navigation للـ Auth
- [ ] ربط Login مع API
- [ ] حفظ Token وإدارة Session

---

### المرحلة 2: الشاشات المشتركة (Common Screens) - أسبوع 1-2

#### 2.1 Navigation Setup
- [ ] إعداد AppNavigator الرئيسي
- [ ] إعداد AuthNavigator
- [ ] إعداد Role-based Navigation (Admin/Agent/Accountant)
- [ ] إعداد Bottom Tab Navigator

#### 2.2 Common Screens
- [ ] Splash Screen (مع Logo)
- [ ] Login Screen (مع تصميم من Template)
- [ ] Global Search Screen
  - بحث في المشتركين
  - بحث في الوكلاء
  - بحث في المناطق
- [ ] Profile & Settings Screen
  - عرض معلومات المستخدم
  - تغيير كلمة المرور
  - تسجيل الخروج

---

### المرحلة 3: Admin Dashboard - أسبوع 2-4

#### 3.1 Admin Dashboard
- [ ] إنشاء Dashboard Screen
  - إحصائيات عامة
  - عدد المشتركين
  - عدد الوكلاء
  - إجمالي المدفوعات
  - رسوم بيانية

#### 3.2 User Management
- [ ] Agent List Screen
  - عرض قائمة الوكلاء
  - فلترة وبحث
  - Pagination
- [ ] Add Agent Screen
  - نموذج إضافة وكيل
  - ربط بالمناطق
- [ ] Edit Agent Screen
  - تعديل بيانات الوكيل
  - تغيير المناطق المخصصة
- [ ] Accountant List Screen
- [ ] Add/Edit Accountant Screens

#### 3.3 Infrastructure Management
- [ ] Tower List Screen
  - عرض الأبراج
  - إضافة/تعديل/حذف برج
- [ ] Section List Screen
  - إدارة الأقسام داخل الأبراج
- [ ] Area List Screen
  - إدارة المناطق
  - ربط الوكيل بالمنطقة
  - تحديد يوم التحصيل

#### 3.4 Subscriber Management
- [ ] Subscriber List Screen
  - عرض جميع المشتركين
  - فلترة متقدمة:
    - حسب حالة الدفع
    - حسب الوكيل
    - حسب المنطقة/البرج
    - حسب نوع الباقة
  - بحث بالاسم/الهاتف/العنوان
- [ ] Add Subscriber Screen
  - نموذج إضافة مشترك
  - اختيار الوكيل
  - اختيار الباقة
  - تحديد تاريخ الاشتراك
  - خيار الشهر المجاني الأول
  - خيار الدفع المسبق
- [ ] Edit Subscriber Screen
  - تعديل بيانات المشترك
  - تغيير الباقة
  - تغيير الوكيل

#### 3.5 Plan Management
- [ ] Plan List Screen
  - عرض جميع الباقات
  - حالة الباقة (نشط/غير نشط)
- [ ] Add Plan Screen
  - إضافة باقة جديدة
  - تحديد السعر بالدولار
  - الوصف
- [ ] Edit Plan Screen
  - تعديل الباقة
  - تفعيل/تعطيل الباقة

#### 3.6 Financial Management
- [ ] Payment List Screen
  - عرض جميع المدفوعات
  - فلترة حسب:
    - التاريخ
    - الوكيل
    - المشترك
    - حالة التسوية
- [ ] Settlement List Screen
  - عرض التسويات
  - فلترة حسب الحالة (marked/notMarked)
  - تصغير حساب الوكيل

#### 3.7 Messages
- [ ] Message List Screen
  - عرض الرسائل المرسلة
  - تاريخ الإرسال
  - عدد المستلمين
- [ ] Send Message Screen
  - إرسال رسالة جماعية
  - اختيار المستلمين:
    - حسب الوكيل
    - حسب المنطقة
    - حسب حالة الدفع
  - معاينة الرسالة

#### 3.8 Reports & Exports
- [ ] Reports Screen
  - تقارير الإيرادات
  - تقارير المبيعات
  - أداء الوكلاء
  - المقارنات
- [ ] Export Functionality
  - تصدير المدفوعات (Excel)
  - تصدير المشتركين (Excel)

#### 3.9 System Settings
- [ ] Settings Screen
  - عرض سعر الصرف الحالي
  - تحديث سعر الصرف
  - إعدادات أخرى

---

### المرحلة 4: Agent Dashboard - أسبوع 4-5

#### 4.1 Agent Dashboard
- [ ] Dashboard Screen
  - إحصائيات المشتركين
  - المدفوعات المستلمة
  - الرصيد الحالي
  - المشتركين المتأخرين

#### 4.2 My Subscribers
- [ ] My Subscriber List Screen
  - عرض مشتركي الوكيل فقط
  - فلترة وبحث
- [ ] Add Subscriber Screen (للوكيل)
- [ ] Edit Subscriber Screen (للوكيل)

#### 4.3 My Payments
- [ ] Payment List Screen
  - عرض مدفوعات الوكيل
- [ ] Add Payment Screen
  - تسجيل دفعة من مشترك
  - اختيار المشترك
  - إدخال المبلغ
  - إدخال التاريخ

#### 4.4 My Settlements
- [ ] Settlement Screen
  - عرض التسويات
  - الرصيد الحالي
  - تاريخ آخر تسوية

#### 4.5 Towers (إذا كان canViewTowers = true)
- [ ] Tower List Screen
  - عرض الأبراج المتاحة

---

### المرحلة 5: Accountant Dashboard - أسبوع 5

#### 5.1 Accountant Dashboard
- [ ] Dashboard Screen
  - إحصائيات مالية
  - إجمالي المدفوعات
  - إجمالي التسويات

#### 5.2 Payment Management
- [ ] Payment List Screen
  - عرض جميع المدفوعات
  - فلترة متقدمة
  - مراجعة المدفوعات

#### 5.3 Settlement Processing
- [ ] Settlement List Screen
  - عرض التسويات
  - Mark Settlements (تصغير حساب الوكيل)
  - فلترة حسب الحالة

#### 5.4 Financial Reports
- [ ] Financial Reports Screen
  - تقارير مالية مفصلة
  - إحصائيات الوكلاء
  - تحليل الأداء

---

### المرحلة 6: الميزات المتقدمة - أسبوع 6

#### 6.1 Search & Filter
- [ ] Global Search Implementation
  - بحث في المشتركين
  - بحث في الوكلاء
  - بحث في المناطق
  - بحث في الأبراج
  - بحث في الباقات
- [ ] Advanced Filters
  - فلترة متعددة المعايير
  - حفظ الفلاتر المفضلة

#### 6.2 WhatsApp Integration
- [ ] إعداد React Native WhatsApp
- [ ] إرسال تذكيرات تلقائية
  - قبل يومين من موعد الدفع
  - استثناء المشتركين المدفوعين مسبقاً
  - استثناء الشهر المجاني الأول
- [ ] إرسال رسائل جماعية
- [ ] معاينة الرسالة قبل الإرسال

#### 6.3 Payment Scheduling
- [ ] حساب مواعيد التجديد تلقائياً
- [ ] جدولة التذكيرات
- [ ] معالجة الدفع المسبق
  - استثناء من الرسائل للفترة المدفوعة
  - تحديث موعد الدفع التالي

#### 6.4 Notifications
- [ ] Push Notifications Setup
- [ ] إشعارات المدفوعات الجديدة
- [ ] إشعارات التسويات
- [ ] إشعارات التذكيرات

---

### المرحلة 7: Polish & Optimization - أسبوع 7

#### 7.1 UI/UX Improvements
- [ ] تحسين التصميم حسب Template
- [ ] إضافة Animations
- [ ] تحسين Loading States
- [ ] تحسين Error Handling
- [ ] إضافة Empty States
- [ ] تحسين Responsive Design

#### 7.2 Performance
- [ ] تحسين Performance
- [ ] Lazy Loading للقوائم
- [ ] Image Optimization
- [ ] Caching Strategy

#### 7.3 Testing
- [ ] Unit Tests للـ Utils
- [ ] Integration Tests للـ API
- [ ] E2E Tests للشاشات الرئيسية

#### 7.4 Documentation
- [ ] توثيق الكود
- [ ] إنشاء User Guide
- [ ] إنشاء Developer Guide

---

## 🔧 التكوينات المطلوبة

### Environment Variables (.env)
```
API_BASE_URL=http://45.9.61.216/api/v1
WHATSAPP_API_KEY=your-whatsapp-api-key
```

### API Configuration
- **API Base URL:** `http://45.9.61.216/api/v1`
- **Postman Documentation:** [https://documenter.getpostman.com/view/28836077/2sB3dWqkyj](https://documenter.getpostman.com/view/28836077/2sB3dWqkyj)
- **Admin Credentials (for testing):**
  - Phone: `0981765555`
  - Password: `superadmin12345@SUPER`
  - Name: `root`

### API Response Handling
جميع الـ APIs ترجع Response بنفس الشكل:
```typescript
{
  success: boolean,
  code: string,
  message: string,
  data: Object | Array
}
```

### Error Codes
- SUCCESS
- FAILED
- NOT_ALLOWED
- VALIDATION_FAILED
- TOKEN_EXPIRED
- SERVER_ERROR
- TOO_MANY_REQUESTS
- NOT_FOUND
- EMPTY_QUERY
- DUPLICATE_PAYMENT
- TRANSACTION_FAILED

---

## 📱 الشاشات المطلوبة (Checklist)

### Common Screens
- [x] Splash Screen
- [x] Login Screen
- [x] Global Search Screen
- [x] User Profile & Settings Screen

### Admin Screens
- [x] Admin Dashboard
- [x] Agent List → +Add, → Edit
- [x] Accountant List → +Add, → Edit
- [x] Tower List → +Add, → Edit
- [x] Section List → +Add, → Edit
- [x] Area List → +Add, → Edit
- [x] Subscriber List → +Add, → Edit
- [x] Plan List → +Add, → Edit
- [x] All Payments
- [x] All Settlements
- [x] Messages List → +Add
- [x] Export Reports
- [x] System Settings

### Accountant Screens
- [x] Accountant Dashboard
- [x] Payment List
- [x] Settlement List
- [x] Financial Reports

### Agent Screens
- [x] Agent Dashboard
- [x] My Subscriber List → +Add, → Edit
- [x] My Payment List → +Add
- [x] My Settlements & Balance

---

## 🎨 Design Guidelines

### Colors (من Template)
- Primary: #103545
- Secondary: #2995bc
- Accent: #e0dfe5
- Light: #ffffff
- Dark: #0a1e29
- Success: #27ae60

### Typography
- استخدام خط عربي مناسب (Tajawal أو Cairo)
- دعم RTL بشكل كامل

### Components Style
- Border Radius: 12-16px
- Shadows: ناعمة وخفيفة
- Gradients: استخدام التدرجات من Template
- Icons: استخدام إيقونات واضحة

---

## 🚀 خطوات البدء السريع

1. **إنشاء المشروع**
   ```bash
   npx react-native init Znet --template react-native-template-typescript
   # أو
   npx create-expo-app Znet --template
   ```

2. **تثبيت المكتبات**
   ```bash
   npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
   npm install @tanstack/react-query axios @react-native-async-storage/async-storage
   npm install react-hook-form zustand
   npm install react-native-paper react-native-vector-icons
   ```

3. **إعداد API Client**
   - إنشاء `src/api/client.ts`
   - إعداد Axios مع Interceptors
   - إعداد Token Management

4. **إنشاء Navigation**
   - إعداد AppNavigator
   - إنشاء Role-based Navigation

5. **بدء بناء الشاشات**
   - البدء بالـ Common Screens
   - ثم Admin Screens
   - ثم Agent Screens
   - ثم Accountant Screens

---

## 📝 ملاحظات مهمة

1. **الأمان**
   - تخزين Token بشكل آمن
   - استخدام HTTPS فقط
   - التحقق من الصلاحيات في كل API Call

2. **الأداء**
   - استخدام Pagination في جميع القوائم
   - Caching للبيانات التي لا تتغير كثيراً
   - Lazy Loading للصور

3. **تجربة المستخدم**
   - Loading States في كل عملية
   - Error Messages واضحة
   - Confirmations للعمليات الحساسة
   - Offline Support (اختياري)

4. **الاختبار**
   - اختبار على أجهزة مختلفة
   - اختبار على iOS و Android
   - اختبار مع بيانات حقيقية

---

## ✅ Checklist النهائي

- [ ] جميع الشاشات مكتملة
- [ ] جميع الـ APIs مربوطة
- [ ] التصميم مطابق للـ Template
- [ ] دعم RTL كامل
- [ ] WhatsApp Integration يعمل
- [ ] Payment Scheduling يعمل
- [ ] Search & Filter يعمل
- [ ] Reports & Exports يعمل
- [ ] Testing مكتمل
- [ ] Documentation مكتمل
- [ ] Performance محسّن
- [ ] Ready for Production

---

**تاريخ الإنشاء:** 2024
**آخر تحديث:** 2024

