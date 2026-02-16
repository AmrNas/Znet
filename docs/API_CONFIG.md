# تكوين API - Z Net

## 🔗 معلومات الاتصال

**API Base URL:** `http://45.9.61.216/api/v1`

**Postman Documentation:** [https://documenter.getpostman.com/view/28836077/2sB3dWqkyj](https://documenter.getpostman.com/view/28836077/2sB3dWqkyj)

## 🔐 بيانات Admin الافتراضية

```
ADMIN_PHONE: "0981765555"
ADMIN_PASS: "superadmin12345@SUPER"
ADMIN_NAME: "root"
```

## 📡 Response Format

جميع الـ APIs ترجع Response بنفس الشكل:

```typescript
interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}
```

## 📋 Response Codes

- `SUCCESS` - العملية نجحت
- `FAILED` - العملية فشلت
- `NOT_ALLOWED` - غير مسموح
- `VALIDATION_FAILED` - فشل التحقق من البيانات
- `TOKEN_EXPIRED` - انتهت صلاحية Token
- `SERVER_ERROR` - خطأ في السيرفر
- `TOO_MANY_REQUESTS` - طلبات كثيرة جداً
- `NOT_FOUND` - غير موجود
- `EMPTY_QUERY` - استعلام فارغ
- `DUPLICATE_PAYMENT` - دفعة مكررة
- `TRANSACTION_FAILED` - فشلت المعاملة

## 🔍 Field Selection (X-Fields Header)

يمكن اختيار الحقول المطلوبة من Response باستخدام Header:

```
X-Fields: name,email,profile.avatar
```

**مثال:**
- بدون Field Selection: ترجع جميع الحقول
- مع Field Selection: ترجع فقط الحقول المحددة

**فوائد:**
- تقليل حجم البيانات
- دعم Nested Fields (dot notation)
- تحسين الأداء

**ملاحظة:** يعمل فقط على حقل `data` في Response

## 📚 قائمة APIs الكاملة

### Health Check
- `GET /api/health` - فحص حالة النظام

### Authentication
- `POST /api/v1/auth/login` - تسجيل الدخول
- `POST /api/v1/auth/logout` - تسجيل الخروج
- `GET /api/v1/auth/me` - الحصول على بياناتي

### Admin - User Management
- `GET /api/v1/admin/user/:id` - الحصول على بيانات مستخدم (agent, accountant)
- `PUT /api/v1/admin/user/:id/status` - تحديث حالة المستخدم
- `PUT /api/v1/admin/user/:id` - تحديث بيانات المستخدم (name, phone)

### Admin - Agents
- `POST /api/v1/admin/agents` - إنشاء وكيل
- `GET /api/v1/admin/agents` - الحصول على جميع الوكلاء مع pagination (`?page=`)
- `GET /api/v1/admin/agents/poor` - الحصول على الوكلاء غير المخصصين لمنطقة (`?page=`)
- `PUT /api/v1/admin/agents/canViewTowers/:id` - تحديث (Toggle) canViewTowers للوكيل

### Admin - Settlements
- `GET /api/v1/admin/settlements` - الحصول على جميع التسويات مع pagination (`?page=`) وفلترة (`?filter=[all, marked, notMarked]`)
- `PUT /api/v1/admin/settlements/:id/received` - جعل مدفوعات الوكيل مستلمة (إعادة تعيين رصيد الوكيل)

### Admin - Areas
- `POST /api/v1/admin/areas` - إنشاء منطقة
- `GET /api/v1/admin/areas` - الحصول على جميع المناطق مع pagination (`?page=`)
- `PUT /api/v1/admin/areas/:id` - تحديث المنطقة (name, assignedAgent, day)

### Admin - Towers
- `POST /api/v1/admin/towers` - إنشاء برج
- `GET /api/v1/admin/towres` - الحصول على جميع الأبراج مع pagination (`?page=`)
- `GET /api/v1/admin/towres/:id` - الحصول على برج بالـ ID
- `PUT /api/v1/admin/towers/:id/section` - إضافة قسم للبرج
- `PUT /api/v1/admin/towers/:id` - تحديث البرج (name أو capacity أو كليهما)
- `DELETE /api/v1/admin/towers/:id` - حذف برج مع جميع البيانات المرتبطة (sections, subscribers)

### Admin - Sections
- `GET /api/v1/admin/sections` - الحصول على جميع الأقسام
- `PUT /api/v1/admin/sections/:id` - تحديث القسم (name, capacity)

### Admin - Accountants
- `POST /api/v1/admin/accountants` - إنشاء محاسب

### Admin - Plans
- `POST /api/v1/admin/plans` - إنشاء باقة
- `GET /api/v1/admin/plans` - الحصول على جميع الباقات
- `GET /api/v1/admin/plans/:id` - الحصول على تفاصيل الباقة مع جميع المشتركين
- `PUT /api/v1/admin/plans/:id` - تحديث الباقة (name, price, description)
- `PUT /api/v1/admin/plans/:id/unactive` - تعطيل باقة
- `DELETE /api/v1/admin/plans/:id` - حذف باقة مع جميع المشتركين المرتبطين

### Admin - Messages
- `GET /api/v1/admin/messages` - قائمة جميع الرسائل المرسلة
- `POST /api/v1/admin/messages` - إرسال رسالة جديدة

### Admin - Statistics
- `GET /api/v1/admin/statistics` - الحصول على إحصائيات النظام الكاملة

### Settings
- `GET /api/v1/settings` - الحصول على إعدادات النظام
- `PUT /api/v1/settings` - تحديث سعر الصرف فقط

### Subscribers
- `GET /api/v1/subscribers` - الحصول على جميع المشتركين مع pagination (`?page=`)
- `GET /api/v1/subscribers/:id` - الحصول على مشترك بالـ ID
- `PUT /api/v1/subscribers/:id` - تحديث المشترك (name, phone, plan)
- `POST /api/v1/subscribers` - إنشاء مشترك
- `PUT /api/v1/subscribers/whatsapp/:id` - تحديث (Toggle) Whatsapp Reminder
- `DELETE /api/v1/subscribers/:id` - حذف مشترك مع جميع البيانات المرتبطة (schedule)

### Search
- `GET /api/v1/search/subscribers` - البحث في المشتركين (name, phone, section, plan, status)
- `GET /api/v1/search/agents` - البحث في الوكلاء (name, phone, commissionRate, status)
- `GET /api/v1/search/areas` - البحث في المناطق (name, assignedAgent)
- `GET /api/v1/search/towers` - البحث في الأبراج (name, area, sections)
- `GET /api/v1/search/plans` - البحث في الباقات (name, priceUSD, isActive)

### Agent APIs
- `GET /api/v1/agents/subscribers` - الحصول على جميع مشتركي الوكيل مع pagination (`?page=`)
- `POST /api/v1/agents/payments/:subscriber` - إضافة دفعة من مشترك (فقط من مشتركي الوكيل)
- `GET /api/v1/agents/towers` - الحصول على جميع الأبراج مع pagination (`?page=`) (فقط للوكلاء الذين لديهم canViewTowers: true)

### Accountant APIs
- `GET /api/v1/accountants/agents` - الحصول على جميع الوكلاء مع المدفوعات مع فلترة
- `GET /api/v1/accountants/summary` - الحصول على إحصائيات النظام الكاملة
- `PUT /api/v1/accountants/settlements/:id/marked` - تحديد تسويات الوكيل كمحددة (تصغير حساب الوكيل)

### Exports
- `GET /api/v1/exports/payments` - الحصول على بيانات المدفوعات كملف Excel مع فلترة
- `GET /api/v1/exports/subscribers` - الحصول على بيانات جميع المشتركين كملف Excel

## 🔎 Search Query Operators

### Operators المدعومة:

1. **Equal (`=`)**
   ```
   name=moones
   ```

2. **Regex (`__regex`)**
   ```
   name__regex=mo
   ```

3. **Less Than or Equal (`__lte`)**
   ```
   age__lte=20
   ```

4. **Greater Than or Equal (`__gte`)**
   ```
   age__gte=20
   ```

5. **In Array (`__in`)**
   ```
   section__in=arabic,english
   ```

**ملاحظة:** ستحصل على `EMPTY_QUERY` code إذا لم تضيف أي query parameters

## 💻 مثال على استخدام API في React Native

### إعداد Axios Client

```typescript
// src/api/client.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://45.9.61.216/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - إضافة Token
client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - معالجة الأخطاء
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired - إعادة توجيه للـ Login
      await AsyncStorage.removeItem('token');
      // Navigation to login
    }
    return Promise.reject(error);
  }
);

export default client;
```

### مثال على Login

```typescript
// src/api/auth.ts
import client from './client';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    user: {
      _id: string;
      name: string;
      phone: string;
      role: 'admin' | 'agent' | 'accountant';
    };
    token: string;
  };
}

export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await client.post<LoginResponse>('/auth/login', credentials);
  return response.data;
};
```

### مثال على استخدام Field Selection

```typescript
// الحصول على بيانات محددة فقط
const response = await client.get('/subscribers', {
  headers: {
    'X-Fields': 'name,phone,plan.name,agent.name',
  },
});
```

### مثال على Search

```typescript
// البحث في المشتركين
const searchSubscribers = async (filters: {
  name?: string;
  status?: string;
  plan?: string;
}) => {
  const params = new URLSearchParams();
  
  if (filters.name) {
    params.append('name__regex', filters.name);
  }
  if (filters.status) {
    params.append('status', filters.status);
  }
  if (filters.plan) {
    params.append('plan__in', filters.plan);
  }
  
  const response = await client.get(`/search/subscribers?${params.toString()}`);
  return response.data;
};
```

## 🔒 Authentication Flow

1. **Login**
   ```typescript
   const { data } = await login({ phone: '0981765555', password: 'superadmin12345@SUPER' });
   await AsyncStorage.setItem('token', data.data.token);
   ```

2. **استخدام Token في الطلبات**
   - يتم إضافة Token تلقائياً عبر Request Interceptor

3. **Logout**
   ```typescript
   await client.post('/auth/logout');
   await AsyncStorage.removeItem('token');
   ```

## 📝 ملاحظات مهمة

1. **Pagination**: معظم APIs التي تعيد قوائم تدعم pagination عبر `?page=`
2. **Filtering**: APIs البحث تدعم فلترة متقدمة باستخدام Query Operators
3. **Field Selection**: استخدم `X-Fields` header لتقليل حجم البيانات
4. **Error Handling**: تحقق دائماً من `code` في Response للتعامل مع الأخطاء
5. **Token Management**: احفظ Token في AsyncStorage وأضفه تلقائياً في كل طلب

---

**تاريخ التحديث:** 2024
**API Version:** v1

