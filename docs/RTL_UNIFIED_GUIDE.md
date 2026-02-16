# دليل RTL والتوحيد الكامل - RTL & Unified Components Guide

## ✅ ما تم إنجازه

### 1. **دعم RTL الكامل**

#### في `App.tsx`:
```typescript
import { I18nManager } from 'react-native';

useEffect(() => {
  if (I18nManager.isRTL === false) {
    I18nManager.forceRTL(true);
    I18nManager.allowRTL(true);
  }
}, []);
```

#### في `app.json`:
```json
{
  "android": {
    "supportsRTL": true
  },
  "ios": {
    "supportsRTL": true
  },
  "extra": {
    "supportsRTL": true
  }
}
```

---

### 2. **توحيد Bottom Tabs**

تم إنشاء `CustomTabBar` موحد واحترافي:

```typescript
import { CustomTabBar } from '../components/navigation/CustomTabBar';

<Tab.Navigator
  tabBar={(props) => <CustomTabBar {...props} />}
  screenOptions={{
    headerShown: false,
  }}
>
```

**المزايا:**
- ✅ تصميم موحد لجميع التطبيق
- ✅ دعم RTL كامل
- ✅ أيقونات وألوان موحدة
- ✅ تأثيرات بصرية احترافية

---

### 3. **توحيد عناوين الصفحات**

جميع شاشات Stack Navigator تستخدم نفس التنسيق:

```typescript
<Stack.Screen
  name="AddSubscriber"
  component={AddSubscriberScreen}
  options={{
    title: 'إضافة مشترك',
    headerShown: true,
    headerStyle: {
      backgroundColor: colors.light,
    },
    headerTintColor: colors.primary,
    headerTitleStyle: {
      fontFamily: typography.fontFamily.bold,
    },
  }}
/>
```

---

### 4. **توحيد جميع الشاشات**

#### الشاشات الموحدة:

1. ✅ **DashboardScreen** - `PageHeader` + `StatCard`
2. ✅ **SubscriberListScreen** - `ListPageTemplate` + `ListItemWithAction`
3. ✅ **AgentListScreen** - `ListPageTemplate` + `ListItemWithAction`
4. ✅ **PlanListScreen** - `ListPageTemplate` + `ListItemWithAction`
5. ✅ **PaymentListScreen (Admin)** - `ListPageTemplate` + `ListItemWithAction`
6. ✅ **PaymentListScreen (Agent)** - `ListPageTemplate` + `ListItemWithAction`
7. ✅ **MySubscriberListScreen** - `ListPageTemplate` + `ListItemWithAction`
8. ✅ **SettingsScreen** - `PageHeader` + `Card` + `ListItem`

---

## 🎨 المكونات الموحدة

### Navigation Components

#### `CustomTabBar`
شريط تبويب سفلي موحد:

```typescript
import { CustomTabBar } from '../components';

<Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />}>
  {/* Tabs */}
</Tab.Navigator>
```

**المزايا:**
- تصميم احترافي مع ظلال وتأثيرات
- دعم RTL كامل
- أيقونات وألوان موحدة
- حالة نشطة واضحة

---

### Layout Components

#### `PageHeader`
رأس صفحة موحد:

```typescript
import { PageHeader } from '../components';

<PageHeader
  title="العنوان"
  subtitle="الوصف"
  rightAction={<ActionButton />}
/>
```

#### `ListPageTemplate`
قالب موحد لصفحات القوائم:

```typescript
import { ListPageTemplate } from '../components';

<ListPageTemplate
  title="العنوان"
  subtitle="الوصف"
  addButtonTitle="+ إضافة"
  onAddPress={() => {}}
  data={items}
  renderItem={(item) => <ListItemWithAction {...item} />}
  searchValue={searchText}
  onSearchChange={setSearchText}
  showFilter
  onFilterPress={() => {}}
  refreshing={refreshing}
  onRefresh={onRefresh}
  emptyIcon="📦"
  emptyTitle="لا يوجد عناصر"
  emptyMessage="ابدأ بإضافة عنصر جديد"
/>
```

---

## 📱 RTL Support

### التطبيق يدعم RTL بشكل كامل:

1. ✅ **I18nManager** - مفعّل في `App.tsx`
2. ✅ **app.json** - `supportsRTL: true` لجميع المنصات
3. ✅ **Navigation** - جميع الشاشات تدعم RTL
4. ✅ **Components** - جميع المكونات تدعم RTL
5. ✅ **Typography** - خط Tajawal يدعم RTL بشكل كامل

---

## 🔧 كيفية الاستخدام

### إنشاء شاشة قائمة جديدة:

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
      subtitle="إدارة جميع العناصر"
      addButtonTitle="+ إضافة"
      onAddPress={() => navigation.navigate('AddItem')}
      data={items}
      renderItem={(item) => (
        <ListItemWithAction
          title={item.name}
          subtitle={item.description}
          icon="📦"
          status={{
            label: item.status === 'active' ? 'نشط' : 'غير نشط',
            color: item.status === 'active' ? colors.success : colors.textSecondary,
          }}
          onPress={() => navigation.navigate('EditItem', { id: item._id })}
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

---

## 📋 Checklist للشاشات الجديدة

عند إنشاء شاشة جديدة:

- [ ] استخدام `ScreenContainer` أو `ListPageTemplate`
- [ ] استخدام `PageHeader` للعناوين
- [ ] استخدام `ListItemWithAction` للقوائم
- [ ] استخدام `StatusBadge` للحالات
- [ ] التأكد من دعم RTL
- [ ] استخدام خط Tajawal
- [ ] استخدام الألوان من `theme/colors`
- [ ] استخدام المسافات من `theme/spacing`

---

## 🎯 المزايا

1. ✅ **اتساق كامل** - جميع الشاشات تستخدم نفس المكونات
2. ✅ **RTL كامل** - التطبيق يدعم العربية بشكل كامل
3. ✅ **سهولة الصيانة** - تغيير واحد يؤثر على جميع الشاشات
4. ✅ **سرعة التطوير** - لا حاجة لكتابة كود متكرر
5. ✅ **جودة عالية** - تصميم احترافي موحد

---

## 📚 الملفات المهمة

- `App.tsx` - RTL configuration
- `app.json` - RTL support settings
- `src/components/navigation/CustomTabBar.tsx` - Bottom tabs
- `src/components/layout/PageHeader.tsx` - Page headers
- `src/templates/ListPageTemplate.tsx` - List pages template
- `src/navigation/AdminNavigator.tsx` - Admin navigation
- `src/navigation/AgentNavigator.tsx` - Agent navigation

---

**تم توحيد جميع الشاشات وإضافة دعم RTL الكامل! 🎉**

