# المواصفات التقنية - تطبيق Z Net

## 🔧 البنية التقنية

### Stack التطبيق

```
Frontend: React Native (TypeScript)
State Management: Zustand + React Query
Navigation: React Navigation
API Client: Axios
Storage: AsyncStorage
Forms: React Hook Form
UI Library: React Native Paper
```

## 📡 API Integration

### Base Configuration

```typescript
// src/api/client.ts
const API_BASE_URL = process.env.API_BASE_URL || 'https://api.znet.com/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

### Authentication Flow

1. **Login**
   - POST `/api/v1/auth/login`
   - حفظ Token في AsyncStorage
   - تحديث Auth Store

2. **Token Refresh**
   - Interceptor للتحقق من Token
   - إعادة التوجيه للـ Login عند انتهاء الصلاحية

3. **Logout**
   - POST `/api/v1/auth/logout`
   - حذف Token من AsyncStorage
   - إعادة تعيين Store

### Response Handling

```typescript
interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}

// Error Codes
enum ErrorCode {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  NOT_ALLOWED = 'NOT_ALLOWED',
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  SERVER_ERROR = 'SERVER_ERROR',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
  NOT_FOUND = 'NOT_FOUND',
  EMPTY_QUERY = 'EMPTY_QUERY',
  DUPLICATE_PAYMENT = 'DUPLICATE_PAYMENT',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
}
```

## 🗂️ State Management

### Zustand Stores

```typescript
// authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

// userStore.ts
interface UserState {
  currentUser: User | null;
  role: 'admin' | 'agent' | 'accountant' | null;
  permissions: string[];
}
```

### React Query

```typescript
// استخدام React Query للـ API Calls
const { data, isLoading, error } = useQuery({
  queryKey: ['subscribers', page, filters],
  queryFn: () => fetchSubscribers(page, filters),
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

## 🧭 Navigation Structure

```
AppNavigator
├── AuthNavigator (if not authenticated)
│   ├── SplashScreen
│   └── LoginScreen
│
└── MainNavigator (if authenticated)
    ├── AdminNavigator (if role === 'admin')
    │   ├── DashboardTab
    │   ├── SubscribersTab
    │   ├── AgentsTab
    │   └── SettingsTab
    │
    ├── AgentNavigator (if role === 'agent')
    │   ├── DashboardTab
    │   ├── MySubscribersTab
    │   └── PaymentsTab
    │
    └── AccountantNavigator (if role === 'accountant')
        ├── DashboardTab
        ├── PaymentsTab
        └── SettlementsTab
```

## 📱 Component Architecture

### Common Components

```typescript
// Button Component
<Button
  title="Submit"
  onPress={handleSubmit}
  variant="primary" // primary | secondary | outline
  loading={isLoading}
  disabled={!isValid}
/>

// Input Component
<Input
  label="Name"
  value={name}
  onChangeText={setName}
  error={errors.name}
  required
/>

// Card Component
<Card>
  <Card.Title>Title</Card.Title>
  <Card.Content>Content</Card.Content>
</Card>
```

### Form Components

```typescript
// استخدام React Hook Form
const { control, handleSubmit, formState: { errors } } = useForm({
  defaultValues: {
    name: '',
    phone: '',
    email: '',
  },
});

<Controller
  control={control}
  name="name"
  rules={{ required: 'Name is required' }}
  render={({ field: { onChange, value } }) => (
    <Input
      value={value}
      onChangeText={onChange}
      error={errors.name?.message}
    />
  )}
/>
```

## 🔍 Search & Filter Implementation

### Search API Usage

```typescript
// Search with query parameters
GET /api/v1/search/subscribers?name__regex=mo&status=unpaid&plan__in=basic,premium

// Operators:
// [] => equal: name=moones
// []__regex => regex: name__regex=mo
// []__lte => <=: age__lte=20
// []__gte => >=: age__gte=20
// []__in => includes: section__in=arabic
```

### Filter Component

```typescript
<FilterModal
  visible={showFilter}
  onClose={() => setShowFilter(false)}
  onApply={handleApplyFilter}
  filters={[
    { key: 'status', label: 'Payment Status', type: 'select', options: [...] },
    { key: 'agent', label: 'Agent', type: 'select', options: [...] },
    { key: 'plan', label: 'Plan', type: 'select', options: [...] },
  ]}
/>
```

## 💬 WhatsApp Integration

### Implementation

```typescript
// استخدام React Native WhatsApp أو API
import { Linking } from 'react-native';

const sendWhatsAppMessage = async (phone: string, message: string) => {
  const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
  const canOpen = await Linking.canOpenURL(url);
  
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    // Fallback to web WhatsApp
    const webUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    await Linking.openURL(webUrl);
  }
};
```

### Auto Reminder Logic

```typescript
// حساب موعد التذكير (قبل يومين)
const reminderDate = new Date(paymentDueDate);
reminderDate.setDate(reminderDate.getDate() - 2);

// التحقق من الحاجة لإرسال تذكير
const shouldSendReminder = (
  subscriber: Subscriber
): boolean => {
  // استثناء المشتركين المدفوعين مسبقاً
  if (subscriber.paidMonths > 0) return false;
  
  // استثناء الشهر المجاني الأول
  if (subscriber.isFirstMonthFree) return false;
  
  // التحقق من موعد التذكير
  const today = new Date();
  const reminderDate = calculateReminderDate(subscriber.nextPaymentDate);
  
  return isSameDay(today, reminderDate);
};
```

## 💰 Payment & Settlement Flow

### Payment Calculation

```typescript
// حساب المبلغ بالعملة المحلية
const calculateLocalAmount = (
  usdAmount: number,
  exchangeRate: number
): number => {
  return usdAmount * exchangeRate;
};

// حساب عمولة الوكيل
const calculateCommission = (
  totalAmount: number,
  commissionRate: number
): number => {
  return totalAmount * (commissionRate / 100);
};

// حساب المبلغ المستحق لصاحب الشركة
const calculateCompanyAmount = (
  totalAmount: number,
  commission: number
): number => {
  return totalAmount - commission;
};
```

### Settlement Processing

```typescript
// تصغير حساب الوكيل
const markSettlement = async (agentId: string) => {
  await api.put(`/api/v1/admin/settlements/${agentId}/received`);
  // هذا سيعيد تعيين رصيد الوكيل إلى 0
};
```

## 📊 Reports & Statistics

### Statistics Calculation

```typescript
// إحصائيات Dashboard
interface DashboardStats {
  totalSubscribers: number;
  activeSubscribers: number;
  totalAgents: number;
  totalRevenue: number;
  pendingPayments: number;
  overdueSubscribers: number;
}

// استخدام React Query
const { data: stats } = useQuery({
  queryKey: ['statistics'],
  queryFn: () => api.get('/api/v1/admin/statistics'),
});
```

### Charts

```typescript
// استخدام react-native-chart-kit
import { LineChart } from 'react-native-chart-kit';

<LineChart
  data={{
    labels: ['Jan', 'Feb', 'Mar'],
    datasets: [{ data: [20, 45, 28] }],
  }}
  width={screenWidth}
  height={220}
/>
```

## 📤 Export Functionality

### Excel Export

```typescript
// تصدير المدفوعات
const exportPayments = async (filters: PaymentFilters) => {
  const response = await api.get('/api/v1/exports/payments', {
    params: filters,
    responseType: 'blob',
  });
  
  // حفظ الملف
  const fileUri = await saveFile(response.data, 'payments.xlsx');
  await shareFile(fileUri);
};
```

## 🔐 Security Best Practices

1. **Token Storage**
   ```typescript
   // استخدام AsyncStorage بشكل آمن
   await AsyncStorage.setItem('token', token);
   ```

2. **API Security**
   - استخدام HTTPS فقط
   - التحقق من الصلاحيات في كل API Call
   - إضافة Request Interceptors للـ Token

3. **Input Validation**
   - التحقق من المدخلات في الـ Frontend
   - استخدام React Hook Form للتحقق

## 🎨 Theme Configuration

```typescript
// src/theme/colors.ts
export const colors = {
  primary: '#103545',
  secondary: '#2995bc',
  accent: '#e0dfe5',
  light: '#ffffff',
  dark: '#0a1e29',
  success: '#27ae60',
  error: '#e74c3c',
  warning: '#f39c12',
  info: '#3498db',
};
```

## 📱 Platform Specific Code

```typescript
// iOS vs Android differences
import { Platform } from 'react-native';

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
});
```

## 🧪 Testing Strategy

```typescript
// Unit Tests
describe('Payment Calculation', () => {
  it('should calculate local amount correctly', () => {
    expect(calculateLocalAmount(100, 50)).toBe(5000);
  });
});

// Integration Tests
describe('Subscriber API', () => {
  it('should fetch subscribers', async () => {
    const subscribers = await fetchSubscribers();
    expect(subscribers).toBeDefined();
  });
});
```

## 🚀 Performance Optimization

1. **Image Optimization**
   - استخدام lazy loading
   - ضغط الصور
   - استخدام CDN

2. **List Optimization**
   - استخدام FlatList مع getItemLayout
   - Virtualization
   - Pagination

3. **Caching**
   - React Query caching
   - Image caching
   - API response caching

---

**ملاحظة:** هذه مواصفات تقنية عامة. يجب تكييفها حسب احتياجات المشروع الفعلية.

