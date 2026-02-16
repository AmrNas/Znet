# دليل المكونات السريع - Unified Components System

## 📦 استيراد المكونات

```typescript
// استيراد من مكان واحد
import {
  // Common
  Button, Input, Card, ListItem, LoadingSpinner, EmptyState,
  SearchBar, FilterModal, ScreenContainer, Text,
  
  // Forms
  SelectInput, CheckboxInput,
  
  // Layout
  PageHeader, SectionHeader, ActionButton, StatCard, InfoCard,
  
  // List
  ListContainer, ListItemWithAction, StatusBadge,
  
  // Templates
  PageTemplate, ListPageTemplate,
} from '../components';
```

---

## 🎨 Layout Components

### 1. PageHeader - رأس الصفحة الموحد

```typescript
import { PageHeader, ActionButton } from '../components';

<PageHeader
  title="المشتركين"
  subtitle="إدارة جميع المشتركين"
  rightAction={
    <ActionButton
      title="+ إضافة"
      onPress={() => navigation.navigate('AddSubscriber')}
      variant="primary"
      compact
    />
  }
/>
```

### 2. SectionHeader - رأس القسم

```typescript
import { SectionHeader } from '../components';

<SectionHeader
  title="الإحصائيات"
  action={<Button title="عرض الكل" />}
/>
```

### 3. ActionButton - زر إجراء سريع

```typescript
import { ActionButton } from '../components';

// Compact version (للـ headers)
<ActionButton
  title="+ إضافة"
  onPress={handleAdd}
  variant="primary"
  compact
  icon="➕"
/>

// Full version
<ActionButton
  title="حفظ"
  onPress={handleSave}
  variant="primary"
  icon="💾"
/>
```

### 4. StatCard - بطاقة إحصائية

```typescript
import { StatCard } from '../components';

<StatCard
  icon="👥"
  title="إجمالي المشتركين"
  value={150}
  label="مشترك نشط"
  variant="default" // default | success | warning | error
/>
```

### 5. InfoCard - بطاقة معلومات

```typescript
import { InfoCard } from '../components';

<InfoCard
  label="الباقة"
  value="Premium - $50"
  icon="📦"
/>
```

---

## 📋 List Components

### 1. ListContainer - حاوية قائمة موحدة

```typescript
import { ListContainer } from '../components';

<ListContainer
  data={subscribers}
  renderItem={({ item }) => <ListItem title={item.name} />}
  emptyIcon="👥"
  emptyTitle="لا يوجد مشتركين"
  emptyMessage="ابدأ بإضافة مشترك جديد"
  refreshing={refreshing}
  onRefresh={handleRefresh}
/>
```

### 2. ListItemWithAction - عنصر قائمة محسّن

```typescript
import { ListItemWithAction } from '../components';

<ListItemWithAction
  title="أحمد محمد"
  subtitle="0981765555 • Premium"
  icon="👤"
  status={{
    label: "مدفوع",
    color: colors.success
  }}
  onPress={() => navigation.navigate('EditSubscriber', { id: item._id })}
/>
```

### 3. StatusBadge - شارة حالة

```typescript
import { StatusBadge } from '../components';

<StatusBadge
  label="نشط"
  color={colors.success}
/>
```

---

## 📄 Templates - قوالب الصفحات

### 1. PageTemplate - قالب صفحة موحد

```typescript
import { PageTemplate, StatCard, SectionHeader } from '../components';

export const DashboardScreen = () => {
  return (
    <PageTemplate
      title="لوحة التحكم"
      subtitle="نظرة عامة على النظام"
      headerAction={<ActionButton title="تحديث" />}
      sections={[
        {
          title: "الإحصائيات",
          content: (
            <View style={styles.statsGrid}>
              <StatCard icon="👥" title="المشتركين" value={150} />
              <StatCard icon="💰" title="الإيرادات" value="$5000" />
            </View>
          )
        }
      ]}
    />
  );
};
```

### 2. ListPageTemplate - قالب صفحة قائمة

```typescript
import { ListPageTemplate, ListItemWithAction } from '../components';

export const SubscriberListScreen = () => {
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  return (
    <ListPageTemplate
      title="المشتركين"
      subtitle="إدارة جميع المشتركين"
      addButtonTitle="+ إضافة"
      onAddPress={() => navigation.navigate('AddSubscriber')}
      data={subscribers}
      renderItem={(item) => (
        <ListItemWithAction
          title={item.name}
          subtitle={`${item.phone} • ${item.plan.name}`}
          icon="👤"
          status={{
            label: getStatusText(item.status),
            color: getStatusColor(item.status)
          }}
          onPress={() => navigation.navigate('EditSubscriber', { id: item._id })}
        />
      )}
      searchValue={searchText}
      onSearchChange={setSearchText}
      searchPlaceholder="ابحث بالاسم أو رقم الهاتف..."
      showFilter
      onFilterPress={() => setShowFilter(true)}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      emptyIcon="👥"
      emptyTitle="لا يوجد مشتركين"
      emptyMessage="ابدأ بإضافة مشترك جديد"
    />
  );
};
```

---

## 🚀 أمثلة سريعة

### صفحة Dashboard بسيطة

```typescript
import { PageTemplate, StatCard } from '../components';

export const DashboardScreen = () => {
  return (
    <PageTemplate
      title="لوحة التحكم"
      sections={[
        {
          title: "الإحصائيات",
          content: (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
              <StatCard icon="👥" title="المشتركين" value={150} variant="default" />
              <StatCard icon="💰" title="الإيرادات" value="$5000" variant="success" />
              <StatCard icon="⚠️" title="متأخرين" value={5} variant="error" />
            </View>
          )
        }
      ]}
    />
  );
};
```

### صفحة قائمة بسيطة

```typescript
import { ListPageTemplate, ListItemWithAction } from '../components';

export const AgentListScreen = () => {
  return (
    <ListPageTemplate
      title="الوكلاء"
      addButtonTitle="+ إضافة وكيل"
      onAddPress={() => navigation.navigate('AddAgent')}
      data={agents}
      renderItem={(agent) => (
        <ListItemWithAction
          title={agent.name}
          subtitle={`${agent.phone} • عمولة: ${agent.commissionRate}%`}
          icon="🤝"
          status={{
            label: agent.status === 'active' ? 'نشط' : 'غير نشط',
            color: agent.status === 'active' ? colors.success : colors.textSecondary
          }}
          onPress={() => navigation.navigate('EditAgent', { id: agent._id })}
        />
      )}
      emptyIcon="🤝"
      emptyTitle="لا يوجد وكلاء"
      emptyMessage="ابدأ بإضافة وكيل جديد"
    />
  );
};
```

---

## 📝 ملاحظات مهمة

1. **جميع المكونات موحدة** - نفس التصميم والألوان في كل مكان
2. **قابلة لإعادة الاستخدام** - استخدمها مباشرة بدون كتابة كود إضافي
3. **TypeScript** - جميع المكونات مكتوبة بـ TypeScript مع types كاملة
4. **RTL Support** - دعم كامل للغة العربية و RTL
5. **Tajawal Font** - جميع المكونات تستخدم خط Tajawal تلقائياً

---

## 🎯 المزايا

✅ **سرعة التطوير** - لا حاجة لكتابة كود من الصفر  
✅ **تصميم موحد** - نفس المظهر في كل مكان  
✅ **سهولة الصيانة** - تحديث واحد يؤثر على كل المكونات  
✅ **Type Safety** - TypeScript يمنع الأخطاء  
✅ **Documentation** - كل مكون موثق بشكل كامل  

