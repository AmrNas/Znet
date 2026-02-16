# خطة تنفيذ التعديلات المطلوبة من الزبون

## 📋 ملخص عام

تم مراجعة جميع الطلبات (19 نقطة) وتحليل الكود الحالي. بعض الطلبات محققة بالفعل وبعضها يحتاج إلى تعديلات.

---

## ✅ النقاط المحققة بالفعل (لا تحتاج تعديل)

### 2. صفحة الوكلاء غير المخصصين ✅
- **الوضع الحالي**: ✅ محقق
- **الملف**: `src/screens/admin/PoorAgentsScreen.tsx`
- **API المستخدم**: `/admin/agents/poor` ✅
- **ملاحظة**: الصفحة موجودة وتستخدم API الصحيح

### 3. صفحة تحديث الباقة ✅
- **الوضع الحالي**: ✅ محقق
- **الملف**: `src/screens/admin/EditPlanScreen.tsx`
- **ملاحظة**: الصفحة موجودة وتعمل

### 4. عرض المشتركين في تفاصيل الباقة ✅
- **الوضع الحالي**: ✅ محقق
- **الملف**: `src/screens/admin/PlanDetailsScreen.tsx`
- **السطر**: 71-81 يعرض المشتركين (name - phone)
- **ملاحظة**: يعرض المشتركين مع الاسم والهاتف

---

## 🔧 النقاط التي تحتاج تعديلات

### 1. تحديث APIs لإرسال الحقول المعدلة فقط
**الوضع الحالي**: 
- ✅ `EditPlanScreen.tsx` محقق (السطور 103-128)
- ✅ `EditSubscriberScreen.tsx` محقق (السطور 240-265)
- ❓ **يحتاج فحص**: باقي شاشات التحديث (EditAgent, EditArea, EditTower, EditSection, EditAccountant, EditUser)

**المطلوب**:
- فحص جميع شاشات التحديث (Update/PUT operations)
- التأكد من إرسال الحقول المعدلة فقط
- عدم إرسال `null` للحقول غير المعدلة
- عدم إرسال القيم القديمة للحقول غير المعدلة

**الملفات للفحص**:
- `src/screens/admin/EditAgentScreen.tsx`
- `src/screens/admin/EditAreaScreen.tsx`
- `src/screens/admin/EditTowerScreen.tsx`
- `src/screens/admin/EditSectionScreen.tsx`
- `src/screens/admin/EditAccountantScreen.tsx`
- `src/screens/admin/ChangePasswordScreen.tsx` (إن وجد)

---

### 5. Select Input لا يحترم الجزء السفلي على الموبايل
**الوضع الحالي**: 
- ❌ غير محقق
- **الملف**: `src/components/forms/SelectInput.tsx`
- **المشكلة**: Modal لا يراعي `KeyboardAvoidingView` أو `SafeAreaView` عند فتحه من أسفل الشاشة

**المطلوب**:
- استخدام `react-native-modal` أو تحسين `Modal` الحالي
- إضافة `KeyboardAvoidingView` أو `useKeyboard` hook
- التأكد من ظهور القائمة فوق لوحة المفاتيح
- استخدام `bottomSheet` pattern أو `Modal` من الأسفل مع `paddingBottom` مناسب

**الحل المقترح**:
```typescript
// استخدام react-native-modal أو إضافة KeyboardAvoidingView
import { KeyboardAvoidingView, Platform } from 'react-native';

// في Modal:
<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
>
  <ModalContent />
</KeyboardAvoidingView>
```

---

### 6. إضافة Tower Sections للوكلاء (canViewTowers = true)
**الوضع الحالي**: 
- ⚠️ جزئياً
- **API موجود**: `/agents/towers` في `src/api/agent.ts` (السطر 20-23)
- **المشكلة**: لا يوجد شاشة لعرض الأبراج للوكلاء

**المطلوب**:
- إنشاء شاشة `AgentTowersScreen.tsx`
- التحقق من `canViewTowers` في Agent Dashboard
- إضافة رابط في Agent Navigator للوكلاء الذين لديهم `canViewTowers = true`
- عرض الأبراج والأقسام بشكل مشابه لـ `AdminTowerListScreen`

**الخطوات**:
1. إنشاء `src/screens/agent/TowerListScreen.tsx`
2. إضافة route في `src/navigation/AgentNavigator.tsx`
3. إضافة menu item في Agent Dashboard مع شرط `canViewTowers`
4. استخدام `getAgentTowers` API

---

### 7. توحيد نمط رسالة "Too Many Requests"
**الوضع الحالي**: 
- ⚠️ جزئياً
- **الملف**: `src/utils/errorHandler.ts` (السطر 103-104)
- **المشكلة**: الرسالة موحدة في `errorHandler` لكن عرضها يختلف حسب الصفحة

**المطلوب**:
- إنشاء مكون موحد `TooManyRequestsView.tsx`
- استخدامه في جميع الصفحات عند `error.code === 'TOO_MANY_REQUESTS'`
- نمط موحد: Card مع أيقونة + عنوان + رسالة + زر إعادة المحاولة

**الحل المقترح**:
```typescript
// src/components/common/TooManyRequestsView.tsx
export const TooManyRequestsView = ({ onRetry }) => (
  <View style={styles.container}>
    <Text style={styles.icon}>⏱️</Text>
    <Text style={styles.title}>تم تجاوز الحد المسموح</Text>
    <Text style={styles.message}>تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة بعد قليل.</Text>
    <Button title="إعادة المحاولة" onPress={onRetry} />
  </View>
);
```

---

### 8. التقارير (Reports) يجب أن لا تعمل
**الوضع الحالي**: 
- ❌ غير محقق (تعمل حالياً)
- **الملفات**:
  - `src/screens/admin/ReportsScreen.tsx` - يعمل
  - `src/screens/accountant/FinancialReportsScreen.tsx` - معطل جزئياً (enabled: false)

**المطلوب**:
- تعطيل جميع API calls في `ReportsScreen.tsx` (admin)
- إبقاء `FinancialReportsScreen.tsx` معطل (موجود بالفعل)
- عرض رسالة "التقارير غير متاحة حالياً" بدلاً من البيانات

**الخطوات**:
1. تعطيل `useQuery` في `ReportsScreen.tsx` (إضافة `enabled: false`)
2. إضافة رسالة "التقارير غير متاحة حالياً"

---

### 9. تحسين عرض تفاصيل العناصر في القوائم
**الوضع الحالي**: 
- ❌ غير محقق
- **المشكلة**: عرض مثل "Tower 2 - 099999999" بدلاً من "Tower: Tower 2, Phone: 09999999"

**الملفات المتأثرة**:
- `src/screens/admin/SubscriberListScreen.tsx` (السطر 112)
- `src/screens/agent/MySubscriberListScreen.tsx` (السطر 66)
- أي قائمة أخرى تعرض subscribers

**المطلوب**:
- تغيير subtitle في `ListItemWithAction` ليكون أكثر وضوحاً
- استخدام تنسيق: `"البرج: Tower 2 • الهاتف: 09999999"` أو `"Tower: Tower 2, Phone: 09999999"`
- التأكد من عرض Section أيضاً إذا كان موجود: `"البرج: Tower 2 • القسم: Section 1 • الهاتف: 09999999"`

**التعديلات**:
```typescript
// قبل:
subtitle={`الهاتف: ${item.phone} • الباقة: ${item.plan.name}`}

// بعد:
subtitle={`${item.section?.tower?.name ? `البرج: ${item.section.tower.name}` : ''}${item.section ? ` • القسم: ${item.section.name}` : ''} • الهاتف: ${item.phone}`}
```

---

### 10. إدارة المشتركين المجانيين (Free Subscribers) - CRUD + Upgrade
**الوضع الحالي**: 
- ❌ غير موجود
- **API متوفر في DOC.md**:
  - `GET /api/v1/freesubscribers`
  - `GET /api/v1/freesubscribers/:id`
  - `POST /api/v1/freesubscribers`
  - `PUT /api/v1/freesubscribers/:id`
  - `PUT /api/v1/freesubscribers/upgrade/:id`
  - `DELETE /api/v1/freesubscribers/:id`

**المطلوب**:
1. إنشاء API functions في `src/api/freesubscribers.ts`
2. إنشاء شاشات:
   - `FreeSubscriberListScreen.tsx` (Admin)
   - `AddFreeSubscriberScreen.tsx` (Admin)
   - `EditFreeSubscriberScreen.tsx` (Admin)
   - `FreeSubscriberDetailsScreen.tsx` (Admin)
3. إضافة زر "Upgrade" في `EditFreeSubscriberScreen` أو `FreeSubscriberDetailsScreen`
4. إضافة route في `AdminNavigator.tsx`
5. إضافة menu item في Admin Menu

**الخطوات**:
1. إنشاء `src/api/freesubscribers.ts` (مشابه لـ `subscribers.ts`)
2. إنشاء `src/screens/admin/freesubscribers/` directory
3. إنشاء جميع الشاشات المطلوبة
4. استخدام `screenStyles` للتوحيد
5. تطبيق Update API pattern (النقطة 1) - إرسال الحقول المعدلة فقط

---

### 11. تقليل حجم التطبيق
**الوضع الحالي**: 
- ❓ غير محدد (يحتاج فحص)

**المطلوب**:
- تحليل حجم التطبيق الحالي
- استخدام `expo-bundle-analyzer` أو `react-native-bundle-visualizer`
- تقليل حجم bundle:
  - Tree-shaking للـ dependencies
  - إزالة unused imports
  - استخدام `react-native-reanimated` بدلاً من `Animated` (✅ تم بالفعل)
  - تقليل حجم الصور (compress images)
  - استخدام `metro.config.js` لتحسين bundling

**الخطوات**:
1. فحص حجم APK/IPA الحالي
2. تحليل bundle size
3. تحديد أكبر dependencies
4. تحسين imports
5. ضغط الصور في `assets/`

---

### 12. الحصول على المشتركين حسب المنطقة (Area)
**الوضع الحالي**: 
- ❓ يحتاج فحص
- **API موجود**: `GET /api/v1/subscribers/area/:id` في DOC.md

**المطلوب**:
- التحقق من وجود API function في `src/api/subscribers.ts`
- إضافة filter/select في `SubscriberListScreen.tsx` للفلترة حسب Area
- استخدام API عند اختيار area في الفلتر

**الفحص المطلوب**:
- فحص `src/api/subscribers.ts` - هل يوجد `getSubscribersByArea`?
- فحص `src/screens/admin/SubscriberListScreen.tsx` - هل يدعم فلترة حسب area?

---

### 13. الحصول على المدفوعات والتسويات حسب المنطقة (Area)
**الوضع الحالي**: 
- ❓ يحتاج فحص
- **API موجود**:
  - `GET /api/v1/admin/payments?area=...`
  - `GET /api/v1/admin/settlement/area/:id`
  - `GET /api/v1/accountants/payments/filter?area=...`
  - `GET /api/v1/accountants/settlement/area/:id`

**المطلوب**:
- فحص `src/api/payments.ts` و `src/api/settlements.ts`
- إضافة فلترة حسب area في:
  - `PaymentListScreen.tsx` (Admin)
  - `SettlementListScreen.tsx` (Admin)
  - `FinancialReportsScreen.tsx` (Accountant) - إذا كان يعمل

---

### 14. عرض المبالغ الثلاثة (new SP, old SP, dollar)
**الوضع الحالي**: 
- ❓ يحتاج فحص
- **المقصود**: عند عرض المدفوعات يجب عرض:
  - المبلغ بالدولار (amountUSD)
  - المبلغ بالليرة بسعر الصرف الجديد (new SP = amountUSD * exchangeRate)
  - المبلغ بالليرة بسعر الصرف القديم (old SP = amountUSD * oldExchangeRate)

**المطلوب**:
- فحص Payment models/types
- التأكد من أن API يُرجع `exchangeRate` و `oldExchangeRate`
- تحديث عرض المدفوعات في:
  - `PaymentListScreen.tsx` (Admin)
  - `PaymentListScreen.tsx` (Agent)
  - أي شاشة تعرض payment details

**الملفات للفحص**:
- `src/screens/admin/PaymentListScreen.tsx`
- `src/screens/agent/PaymentListScreen.tsx`
- `src/api/payments.ts` - Payment interface

---

### 15. إضافة دفعة من قبل الوكيل
**الوضع الحالي**: 
- ❓ يحتاج فحص
- **API موجود**: `POST /api/v1/agents/payments/:subscriber` في DOC.md

**المطلوب**:
- فحص `src/screens/agent/AddPaymentScreen.tsx`
- التأكد من استخدام API الصحيح
- التأكد من أن الوكيل يضيف دفعة فقط لمشتركيه

**الفحص المطلوب**:
- فحص `src/api/agent.ts` - هل يوجد `addPayment` function?
- فحص `src/screens/agent/AddPaymentScreen.tsx` - هل يعمل؟

---

### 16. إعادة تعيين مدفوعات الوكيل (Reset Agent Payments/Settlement)
**الوضع الحالي**: 
- ❓ يحتاج فحص
- **API موجود**:
  - Admin: `PUT /api/v1/admin/settlements/:id/received` (:id هو agent ID)
  - Accountant: `PUT /api/v1/accountants/payments/received/:id` (مع شرط canMakeReset)

**المطلوب**:
- فحص `src/screens/admin/SettlementListScreen.tsx`
- إضافة زر "إعادة تعيين" (Reset) في Agent Settlement
- التحقق من permissions:
  - Admin: يمكنه دائماً
  - Accountant: فقط إذا كان `canMakeReset = true`

**الفحص المطلوب**:
- فحص `src/api/settlements.ts` - هل يوجد `resetAgentPayments`?
- فحص `src/screens/admin/SettlementListScreen.tsx`
- فحص Accountant screens للـ settlements

---

### 17. عرض سعر الصرف في الصفحة الأولى (Dashboard)
**الوضع الحالي**: 
- ❓ جزئياً
- **Dashboard موجود**: 
  - `src/screens/admin/DashboardScreen.tsx`
  - `src/screens/agent/DashboardScreen.tsx`
  - `src/screens/accountant/DashboardScreen.tsx`

**المطلوب**:
- إضافة عرض سعر الصرف في جميع Dashboards (Admin, Agent, Accountant)
- استخدام API: `GET /api/v1/settings` للحصول على `exchangeRate`
- عرضه كـ StatCard أو InfoCard في أعلى Dashboard

**الخطوات**:
1. فحص `src/api/settings.ts` - هل يوجد `getSettings`?
2. إضافة query في كل Dashboard
3. عرض Exchange Rate كـ card في Dashboard

---

### 18. عرض اسم البرج والقسم معاً (Tower - Section)
**الوضع الحالي**: 
- ❓ جزئياً
- **المشكلة**: عرض مثل "Tower 2" أو "Section 1" بشكل منفصل

**المطلوب**:
- عرض: "Front Tower - Apple Section" أو "البرج: Front Tower • القسم: Apple Section"
- تحديث جميع الأماكن التي تعرض Tower/Section:
  - Subscriber lists
  - Subscriber details
  - Tower/Section lists

**الملفات للتحديث**:
- `src/screens/admin/SubscriberListScreen.tsx`
- `src/screens/agent/MySubscriberListScreen.tsx`
- `src/screens/admin/SubscriberDetailsScreen.tsx` (إن وجد)
- أي component يعرض tower/section

---

### 19. الحصول على المشتركين غير المدفوعين (Unpaid Subscribers)
**الوضع الحالي**: 
- ❓ جزئياً
- **API موجود**:
  - Admin: `GET /api/v1/subscribers/not-paid?area=...`
  - Agent: `GET /api/v1/agents/subscribers/not-paid`
  - Accountant: `GET /api/v1/accountants/subscribers/not-paid?area=...`

**المطلوب**:
- فحص `src/api/subscribers.ts` و `src/api/agent.ts` - هل يوجد functions للـ unpaid?
- إضافة filter/button في SubscriberListScreen لعرض غير المدفوعين فقط
- أو إنشاء شاشة منفصلة `UnpaidSubscribersScreen.tsx`

**الفحص المطلوب**:
- فحص `src/api/subscribers.ts`
- فحص `src/api/agent.ts`
- فحص `src/api/accountant.ts` (إن وجد)

---

## 📊 ملخص الأولويات

### عالية الأولوية (Critical)
1. ✅ **#1**: تحديث APIs لإرسال الحقول المعدلة فقط
2. ✅ **#5**: Select Input keyboard issue
3. ✅ **#10**: Free Subscribers CRUD
4. ✅ **#14**: عرض المبالغ الثلاثة
5. ✅ **#17**: عرض سعر الصرف في Dashboard

### متوسطة الأولوية (Important)
6. ✅ **#6**: Agent Towers (canViewTowers)
7. ✅ **#7**: توحيد نمط Too Many Requests
8. ✅ **#9**: تحسين عرض تفاصيل العناصر
9. ✅ **#12**: فلترة المشتركين حسب Area
10. ✅ **#13**: فلترة المدفوعات حسب Area
11. ✅ **#15**: إضافة دفعة من الوكيل
12. ✅ **#16**: Reset Agent Payments
13. ✅ **#18**: عرض Tower - Section
14. ✅ **#19**: Unpaid Subscribers

### منخفضة الأولوية (Nice to have)
15. ✅ **#8**: تعطيل Reports (سهل - enabled: false)
16. ✅ **#11**: تقليل حجم التطبيق (يحتاج تحليل أولاً)

---

## 🔍 قائمة الملفات للفحص

### APIs
- [ ] `src/api/subscribers.ts` - فحص unpaid functions
- [ ] `src/api/payments.ts` - فحص area filter و exchange rates
- [ ] `src/api/settlements.ts` - فحص reset functions
- [ ] `src/api/agent.ts` - فحص addPayment و unpaid
- [ ] `src/api/accountant.ts` - فحص unpaid و reset
- [ ] `src/api/freesubscribers.ts` - **إنشاء جديد**
- [ ] `src/api/settings.ts` - فحص getSettings

### Screens - Admin
- [ ] `src/screens/admin/EditAgentScreen.tsx` - فحص Update API
- [ ] `src/screens/admin/EditAreaScreen.tsx` - فحص Update API
- [ ] `src/screens/admin/EditTowerScreen.tsx` - فحص Update API
- [ ] `src/screens/admin/EditSectionScreen.tsx` - فحص Update API
- [ ] `src/screens/admin/EditAccountantScreen.tsx` - فحص Update API
- [ ] `src/screens/admin/SubscriberListScreen.tsx` - فحص عرض Tower-Section و unpaid filter
- [ ] `src/screens/admin/PaymentListScreen.tsx` - فحص عرض المبالغ الثلاثة و area filter
- [ ] `src/screens/admin/SettlementListScreen.tsx` - فحص reset function
- [ ] `src/screens/admin/DashboardScreen.tsx` - إضافة Exchange Rate
- [ ] `src/screens/admin/ReportsScreen.tsx` - تعطيل (enabled: false)
- [ ] `src/screens/admin/freesubscribers/` - **إنشاء جديد**

### Screens - Agent
- [ ] `src/screens/agent/DashboardScreen.tsx` - إضافة Exchange Rate
- [ ] `src/screens/agent/MySubscriberListScreen.tsx` - تحسين عرض Tower-Section
- [ ] `src/screens/agent/PaymentListScreen.tsx` - فحص عرض المبالغ الثلاثة
- [ ] `src/screens/agent/AddPaymentScreen.tsx` - فحص API
- [ ] `src/screens/agent/TowerListScreen.tsx` - **إنشاء جديد**

### Screens - Accountant
- [ ] `src/screens/accountant/DashboardScreen.tsx` - إضافة Exchange Rate
- [ ] `src/screens/accountant/FinancialReportsScreen.tsx` - التأكد من التعطيل

### Components
- [ ] `src/components/forms/SelectInput.tsx` - إصلاح keyboard issue
- [ ] `src/components/common/TooManyRequestsView.tsx` - **إنشاء جديد**

### Navigation
- [ ] `src/navigation/AdminNavigator.tsx` - إضافة Free Subscribers routes
- [ ] `src/navigation/AgentNavigator.tsx` - إضافة Towers route (مع شرط)

---

## 📝 ملاحظات إضافية

1. **Update API Pattern**: يجب تطبيق نفس النمط المستخدم في `EditPlanScreen.tsx` و `EditSubscriberScreen.tsx` على جميع شاشات التحديث.

2. **Field Selector**: السيرفر يدعم `X-Fields` header لتقليل payload. يمكن الاستفادة منه في بعض الحالات.

3. **Error Handling**: التأكد من استخدام `errorHandler.ts` بشكل موحد في جميع الصفحات.

4. **Screen Styles**: جميع الشاشات يجب أن تستخدم `screenStyles` من `src/styles/screenStyles.ts`.

5. **API Response Handling**: استخدام `extractArrayData` و `extractObjectData` من `src/utils/apiResponse.ts` للتعامل مع field selector variations.

---

## ✅ التحقق النهائي

بعد تنفيذ جميع التعديلات، يجب التحقق من:
- [ ] جميع Update APIs ترسل الحقول المعدلة فقط
- [ ] Select Input يعمل بشكل صحيح على الموبايل
- [ ] Free Subscribers CRUD يعمل
- [ ] Exchange Rate يظهر في جميع Dashboards
- [ ] Too Many Requests style موحد
- [ ] Reports معطل
- [ ] جميع القوائم تعرض التفاصيل بشكل واضح
- [ ] Agent Towers يعمل للوكلاء المناسبين
- [ ] جميع الفلترة حسب Area تعمل
- [ ] المبالغ الثلاثة تظهر في جميع Payment screens
- [ ] Reset Payments يعمل للـ Admin و Accountant المصرح لهم
- [ ] Unpaid Subscribers يعمل
