# إصلاح خطأ spacing

## 🔴 المشكلة
```
ERROR  ReferenceError: Property 'spacing' doesn't exist, js engine: hermes
```

## ✅ الحل

تم تغيير الاستيراد في `src/components/navigation/CustomTabBar.tsx`:

### قبل:
```typescript
import { colors, spacing, typography, borderRadius } from '../../theme';
```

### بعد:
```typescript
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
```

## 🔧 إذا استمرت المشكلة

1. **امسح الكاش:**
```bash
npx expo start --clear
```

2. **أعد تشغيل Metro:**
```bash
# أوقف Expo (Ctrl+C)
# ثم:
npx expo start --clear --reset-cache
```

3. **أعد تشغيل التطبيق على الموبايل**

---

**تم إصلاح المشكلة! ✅**

