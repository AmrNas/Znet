# دليل توحيد الستايل - Z Net Mobile App

## 📋 نظرة عامة

هذا الدليل يوضح معايير توحيد الستايل والهوامش في جميع صفحات التطبيق.

---

## 🎨 **نظام الألوان الموحد**

### الألوان الأساسية
```typescript
colors.primary = '#103545'      // اللون الرئيسي
colors.secondary = '#2995bc'    // اللون الثانوي
colors.accent = '#e0dfe5'       // لون التمييز
colors.light = '#ffffff'        // الأبيض
colors.dark = '#0a1e29'         // الداكن
```

### ألوان الحالات
```typescript
colors.success = '#27ae60'      // النجاح (أخضر)
colors.error = '#e74c3c'        // الخطأ (أحمر)
colors.warning = '#f39c12'      // التحذير (برتقالي)
colors.info = '#3498db'         // المعلومات (أزرق)
```

### ألوان النصوص والخلفيات
```typescript
colors.background = '#e0dfe5'           // خلفية التطبيق
colors.cardBackground = '#f8f9fa'       // خلفية البطاقات
colors.text = '#103545'                 // النص الرئيسي
colors.textSecondary = '#666666'        // النص الثانوي
colors.textLight = '#999999'            // النص الخفيف
```

---

## 📐 **نظام الهوامش الموحد**

### الهوامش القياسية
```typescript
spacing.xs = 4      // صغير جداً
spacing.sm = 8      // صغير
spacing.md = 12     // متوسط
spacing.lg = 16     // كبير
spacing.xl = 20     // كبير جداً
spacing.xxl = 24    // كبير جداً جداً
spacing.xxxl = 32   // الأكبر
```

### الاستخدام الموصى به
- **بين العناصر الصغيرة:** `spacing.sm` (8px)
- **بين الحقول في النماذج:** `spacing.md` (12px)
- **بين الأقسام:** `spacing.xl` (20px)
- **حول الصفحة:** `spacing.xl` (20px)
- **أسفل الصفحة:** `spacing.xxxl` (32px)

---

## 📱 **screenStyles الموحد**

### الاستخدام الإلزامي
جميع الصفحات يجب أن تستخدم `screenStyles` للهوامش الأساسية:

```typescript
import { screenStyles } from '../../styles/screenStyles';

// في ScreenContainer:
<ScreenContainer
  scrollable
  scrollViewProps={{
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
```

### الأنماط المتاحة

#### 1. `screenStyles.scrollContent`
```typescript
scrollContent: {
  padding: spacing.xl,           // 20px حول المحتوى
  paddingBottom: spacing.xxxl,   // 32px أسفل (للـ Tab Bar)
}
```
**الاستخدام:** في `scrollViewProps.contentContainerStyle`

#### 2. `screenStyles.form`
```typescript
form: {
  width: '100%',
  marginTop: spacing.lg,         // 16px أعلى النموذج
}
```
**الاستخدام:** للنماذج (Add/Edit Screens)

#### 3. `screenStyles.section`
```typescript
section: {
  marginBottom: spacing.xl,      // 20px أسفل القسم
  marginTop: spacing.md,         // 12px أعلى القسم
}
```
**الاستخدام:** لتقسيم المحتوى إلى أقسام

#### 4. `screenStyles.submitButton`
```typescript
submitButton: {
  marginTop: spacing.xl,         // 20px أعلى زر الإرسال
}
```
**الاستخدام:** لأزرار الإرسال في النماذج

#### 5. `screenStyles.content`
```typescript
content: {
  padding: spacing.xl,           // 20px حول المحتوى
  paddingBottom: spacing.xxxl,   // 32px أسفل
}
```
**الاستخدام:** للمحتوى غير القابل للتمرير

---

## 🏗️ **بنية الصفحة الموحدة**

### 1. صفحات القوائم (List Screens)

```typescript
<ScreenContainer
  scrollable
  scrollViewProps={{
    refreshControl: <RefreshControl />,
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="العنوان"
    subtitle="الوصف"
    action={<ActionButton />}
  />
  
  <SearchBar />
  
  <ListContainer>
    {items.map(item => (
      <ListItem key={item.id} {...item} />
    ))}
  </ListContainer>
</ScreenContainer>
```

### 2. صفحات النماذج (Form Screens)

```typescript
<ScreenContainer
  scrollable
  keyboardAvoiding
  scrollViewProps={{
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="إضافة/تعديل"
    subtitle="الوصف"
  />
  
  <View style={screenStyles.form}>
    <Input label="الحقل 1" />
    <Input label="الحقل 2" />
    <SelectInput label="الحقل 3" />
    
    <Button
      title="حفظ"
      onPress={handleSubmit}
      style={screenStyles.submitButton}
    />
  </View>
</ScreenContainer>
```

### 3. صفحات Dashboard

```typescript
<ScreenContainer
  scrollable
  scrollViewProps={{
    refreshControl: <RefreshControl />,
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="لوحة التحكم"
    subtitle="نظرة عامة"
  />
  
  <SearchBarButton />
  
  <View style={styles.statsGrid}>
    <StatCard {...stat1} />
    <StatCard {...stat2} />
  </View>
</ScreenContainer>
```

### 4. صفحات التفاصيل (Details Screens)

```typescript
<ScreenContainer
  scrollable
  scrollViewProps={{
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="التفاصيل"
    subtitle="معلومات تفصيلية"
  />
  
  <View style={screenStyles.section}>
    <SectionHeader title="القسم 1" />
    <InfoCard label="الحقل 1" value="القيمة" />
    <InfoCard label="الحقل 2" value="القيمة" />
  </View>
  
  <View style={screenStyles.section}>
    <SectionHeader title="القسم 2" />
    <InfoCard label="الحقل 3" value="القيمة" />
  </View>
</ScreenContainer>
```

---

## 🎯 **قواعد توحيد الستايل**

### ✅ افعل (DO)

1. **استخدم screenStyles دائماً:**
   ```typescript
   scrollViewProps={{
     contentContainerStyle: screenStyles.scrollContent,
   }}
   ```

2. **استخدم spacing من theme:**
   ```typescript
   marginTop: spacing.lg,
   padding: spacing.xl,
   ```

3. **استخدم colors من theme:**
   ```typescript
   backgroundColor: colors.background,
   color: colors.text,
   ```

4. **استخدم typography من theme:**
   ```typescript
   fontSize: typography.fontSize.base,
   fontFamily: typography.fontFamily.regular,
   ```

5. **استخدم المكونات الموحدة:**
   ```typescript
   <PageHeader />
   <SectionHeader />
   <StatCard />
   <InfoCard />
   ```

### ❌ لا تفعل (DON'T)

1. **لا تستخدم أرقام ثابتة:**
   ```typescript
   // ❌ خطأ
   marginTop: 20,
   padding: 16,
   
   // ✅ صحيح
   marginTop: spacing.xl,
   padding: spacing.lg,
   ```

2. **لا تستخدم ألوان مباشرة:**
   ```typescript
   // ❌ خطأ
   backgroundColor: '#103545',
   color: '#666666',
   
   // ✅ صحيح
   backgroundColor: colors.primary,
   color: colors.textSecondary,
   ```

3. **لا تكرر الأنماط:**
   ```typescript
   // ❌ خطأ
   const styles = StyleSheet.create({
     scrollContent: {
       padding: 20,
       paddingBottom: 32,
     },
   });
   
   // ✅ صحيح
   scrollViewProps={{
     contentContainerStyle: screenStyles.scrollContent,
   }}
   ```

4. **لا تستخدم inline styles:**
   ```typescript
   // ❌ خطأ
   <View style={{ marginTop: 20, padding: 16 }}>
   
   // ✅ صحيح
   <View style={styles.container}>
   ```

---

## 📊 **Grid System للبطاقات**

### StatCards في Dashboard

```typescript
const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  statCard: {
    width: '48%',              // عرضان في صف
    marginBottom: spacing.md,
  },
});
```

### InfoCards في Details

```typescript
const styles = StyleSheet.create({
  infoCard: {
    marginBottom: spacing.md,  // مسافة بين البطاقات
  },
});
```

---

## 🔤 **Typography الموحد**

### أحجام الخطوط
```typescript
typography.fontSize.xs = 11      // صغير جداً
typography.fontSize.sm = 12      // صغير
typography.fontSize.md = 13      // متوسط صغير
typography.fontSize.base = 14    // أساسي (الافتراضي)
typography.fontSize.lg = 15      // كبير قليلاً
typography.fontSize.xl = 16      // كبير
typography.fontSize.xxl = 18     // كبير جداً
typography.fontSize.xxxl = 20    // الأكبر
```

### أوزان الخطوط
```typescript
typography.fontWeight.regular = '400'   // عادي
typography.fontWeight.medium = '500'    // متوسط
typography.fontWeight.semibold = '600'  // شبه عريض
typography.fontWeight.bold = '700'      // عريض
```

### عائلات الخطوط
```typescript
typography.fontFamily.regular = 'Tajawal-Regular'
typography.fontFamily.medium = 'Tajawal-Medium'
typography.fontFamily.bold = 'Tajawal-Bold'
```

---

## 🎨 **أمثلة عملية**

### مثال 1: Login Screen
```typescript
<ScreenContainer
  scrollable
  keyboardAvoiding
  backgroundColor={colors.background}
  scrollViewProps={{
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <View style={screenStyles.content}>
    <View style={styles.header}>
      <Text style={styles.title}>Z Net</Text>
      <Text style={styles.subtitle}>نظام إدارة وكلاء Starlink</Text>
    </View>
    
    <View style={screenStyles.form}>
      <Input label="رقم الهاتف" />
      <Input label="كلمة المرور" secureTextEntry />
      <Button
        title="تسجيل الدخول"
        style={screenStyles.submitButton}
      />
    </View>
  </View>
</ScreenContainer>
```

### مثال 2: Dashboard Screen
```typescript
<ScreenContainer
  scrollable
  scrollViewProps={{
    refreshControl: <RefreshControl />,
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="لوحة التحكم"
    subtitle="نظرة عامة على النظام"
  />
  
  <View style={styles.searchContainer}>
    <SearchBarButton onPress={handleSearch} />
  </View>
  
  <View style={styles.statsGrid}>
    <StatCard icon="👥" title="المشتركين" value={100} />
    <StatCard icon="🤝" title="الوكلاء" value={10} />
  </View>
</ScreenContainer>
```

### مثال 3: Add/Edit Screen
```typescript
<ScreenContainer
  scrollable
  keyboardAvoiding
  scrollViewProps={{
    contentContainerStyle: screenStyles.scrollContent,
  }}
>
  <PageHeader
    title="إضافة مشترك"
    subtitle="أدخل بيانات المشترك الجديد"
  />
  
  <View style={screenStyles.form}>
    <Input label="الاسم *" />
    <Input label="رقم الهاتف *" />
    <SelectInput label="الباقة *" />
    <SelectInput label="الوكيل *" />
    
    <Button
      title="حفظ"
      onPress={handleSubmit}
      style={screenStyles.submitButton}
    />
  </View>
</ScreenContainer>
```

---

## ✅ **Checklist للمراجعة**

عند مراجعة أي صفحة، تحقق من:

- [ ] استخدام `screenStyles.scrollContent` في scrollViewProps
- [ ] استخدام `screenStyles.form` للنماذج
- [ ] استخدام `screenStyles.section` للأقسام
- [ ] استخدام `screenStyles.submitButton` لأزرار الإرسال
- [ ] استخدام `spacing` من theme (لا أرقام ثابتة)
- [ ] استخدام `colors` من theme (لا ألوان مباشرة)
- [ ] استخدام `typography` من theme
- [ ] استخدام المكونات الموحدة (PageHeader, StatCard, etc.)
- [ ] استيراد `screenStyles` في أعلى الملف
- [ ] عدم وجود inline styles
- [ ] عدم وجود أنماط مكررة

---

## 📝 **ملاحظات مهمة**

### 1. RTL Support
جميع الأنماط تدعم RTL تلقائياً، لا حاجة لإضافات خاصة.

### 2. Responsive Design
استخدم النسب المئوية للعروض:
```typescript
width: '48%'  // للبطاقات في grid
width: '100%' // للنماذج
maxWidth: 400 // للمحتوى المركز
```

### 3. Keyboard Avoiding
استخدم `keyboardAvoiding` في ScreenContainer للنماذج:
```typescript
<ScreenContainer
  scrollable
  keyboardAvoiding  // ✅ مهم للنماذج
>
```

### 4. RefreshControl
أضف RefreshControl لصفحات القوائم:
```typescript
scrollViewProps={{
  refreshControl: (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  ),
}}
```

---

## 🎯 **الهدف النهائي**

**جميع الصفحات يجب أن:**
1. تستخدم نفس الهوامش والمسافات
2. تستخدم نفس الألوان والخطوط
3. تستخدم نفس المكونات الموحدة
4. تكون سهلة الصيانة والتطوير
5. تقدم تجربة مستخدم متسقة

---

**آخر تحديث:** الآن  
**الحالة:** ✅ دليل شامل ومكتمل

