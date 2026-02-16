# دليل المكونات الموحدة - Unified Components System

## 📦 نظرة عامة

تم توحيد جميع المكونات في نظام موحد لإعادة الاستخدام، مما يسهل التطوير ويضمن الاتساق في التصميم.

---

## 🎯 المكونات الموحدة

### 1. **Common Components** (المكونات الأساسية)

#### `ScreenContainer`
حاوية موحدة للشاشات مع SafeAreaView و ScrollView اختياري.

```typescript
import { ScreenContainer } from '../components';

<ScreenContainer scrollable scrollViewProps={{...}}>
  {/* محتوى الشاشة */}
</ScreenContainer>
```

#### `LoadingSpinner`
مؤشر تحميل موحد.

```typescript
import { LoadingSpinner } from '../components';

<LoadingSpinner fullScreen size="large" color={colors.secondary} />
```

#### `Text`
مكون نص موحد مع خط Tajawal.

```typescript
import { Text } from '../components';

<Text style={styles.text}>نص موحد</Text>
```

---

### 2. **Layout Components** (مكونات التخطيط)

#### `PageHeader`
رأس صفحة موحد مع عنوان ووصف وإجراءات.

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

#### `StatCard`
بطاقة إحصائية موحدة.

```typescript
import { StatCard } from '../components';

<StatCard
  icon="👥"
  title="إجمالي المشتركين"
  value={100}
  label="مشترك نشط"
  variant="success" // 'default' | 'success' | 'warning' | 'error'
/>
```

---

### 3. **List Components** (مكونات القوائم)

#### `ListItemWithAction`
عنصر قائمة محسّن مع إجراءات وحالة.

```typescript
import { ListItemWithAction } from '../components';

<ListItemWithAction
  title="أحمد محمد"
  subtitle="0987654321 • باقة أساسية"
  icon="👤"
  status={{
    label: 'مدفوع',
    color: colors.success,
  }}
  onPress={() => navigation.navigate('EditSubscriber', { id: item._id })}
/>
```

#### `StatusBadge`
شارة حالة موحدة.

```typescript
import { StatusBadge } from '../components';

<StatusBadge
  label="نشط"
  color={colors.success}
/>
```

---

### 4. **Templates** (القوالب)

#### `ListPageTemplate`
قالب موحد لصفحات القوائم.

```typescript
import { ListPageTemplate } from '../components';

<ListPageTemplate
  title="المشتركين"
  subtitle="إدارة جميع المشتركين"
  addButtonTitle="+ إضافة"
  onAddPress={() => navigation.navigate('AddSubscriber')}
  data={subscribers}
  renderItem={(item) => (
    <ListItemWithAction
      title={item.name}
      subtitle={item.phone}
      icon="👤"
      onPress={() => navigation.navigate('EditSubscriber', { id: item._id })}
    />
  )}
  keyExtractor={(item) => item._id}
  searchValue={searchText}
  onSearchChange={setSearchText}
  searchPlaceholder="ابحث..."
  showFilter
  onFilterPress={() => setShowFilter(true)}
  refreshing={refreshing}
  onRefresh={onRefresh}
  emptyIcon="👥"
  emptyTitle="لا يوجد مشتركين"
  emptyMessage="ابدأ بإضافة مشترك جديد"
/>
```

---

## ✅ الشاشات الموحدة

### تم توحيدها:

1. ✅ **DashboardScreen** - يستخدم `PageHeader` و `StatCard`
2. ✅ **SubscriberListScreen** - يستخدم `ListPageTemplate` و `ListItemWithAction`
3. ✅ **AgentListScreen** - يستخدم `ListPageTemplate` و `ListItemWithAction`
4. ✅ **MySubscriberListScreen** - يستخدم `ListPageTemplate` و `ListItemWithAction`

---

## 📝 أمثلة الاستخدام

### مثال 1: صفحة قائمة بسيطة

```typescript
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getItems } from '../../api/items';

export const ItemListScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['items'],
    queryFn: () => getItems(),
  });

  const items = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && items.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="العناصر"
      data={items}
      renderItem={(item) => (
        <ListItemWithAction
          title={item.name}
          subtitle={item.description}
          icon="📦"
          onPress={() => {/* navigate */}}
        />
      )}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📦"
      emptyTitle="لا يوجد عناصر"
      emptyMessage="ابدأ بإضافة عنصر جديد"
    />
  );
};
```

### مثال 2: صفحة إحصائيات

```typescript
import React, { useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
} from '../../components';
import { getStatistics } from '../../api/stats';
import { spacing } from '../../theme';

export const StatsScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['statistics'],
    queryFn: () => getStatistics(),
  });

  const stats = data?.data || null;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !stats) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        refreshControl: (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ),
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="الإحصائيات"
        subtitle="نظرة عامة على النظام"
      />

      <View style={styles.statsGrid}>
        <StatCard
          icon="👥"
          title="المستخدمين"
          value={stats?.users || 0}
          variant="default"
          style={styles.statCard}
        />
        <StatCard
          icon="✅"
          title="النشطين"
          value={stats?.active || 0}
          variant="success"
          style={styles.statCard}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.lg,
  },
});
```

---

## 🎨 المزايا

1. ✅ **اتساق التصميم** - جميع الشاشات تستخدم نفس المكونات
2. ✅ **سهولة الصيانة** - تغيير واحد يؤثر على جميع الشاشات
3. ✅ **سرعة التطوير** - لا حاجة لكتابة كود متكرر
4. ✅ **جودة أعلى** - المكونات مختبرة ومحسّنة
5. ✅ **خط موحد** - خط Tajawal مطبق على جميع المكونات

---

## 📚 الملفات المهمة

- `src/components/index.ts` - استيراد جميع المكونات من مكان واحد
- `src/templates/ListPageTemplate.tsx` - قالب صفحة القوائم
- `src/templates/PageTemplate.tsx` - قالب صفحة عام
- `src/components/layout/` - مكونات التخطيط
- `src/components/list/` - مكونات القوائم
- `src/components/common/` - المكونات الأساسية

---

## 🔄 الخطوات التالية

1. توحيد شاشات Add/Edit
2. توحيد شاشات Payments
3. إضافة مكونات إضافية (Modal, Toast, etc.)
4. تحسين الأداء والتحسينات

---

**تم إنشاء هذا الدليل لمساعدة المطورين على استخدام المكونات الموحدة بسهولة!**

