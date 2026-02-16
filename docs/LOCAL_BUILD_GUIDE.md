# دليل البناء المحلي للـ APK (بدون EAS)

## 🎯 الطريقة 1: البناء المحلي باستخدام Gradle (الأسرع)

### المتطلبات:
1. **Java JDK 17** أو أحدث
2. **Android Studio** (أو Android SDK فقط)
3. **Android SDK** مع Build Tools

### الخطوات:

#### 1. إنشاء مجلد Android:
```bash
npx expo prebuild --platform android
```

#### 2. بناء APK:
```bash
cd android
./gradlew assembleRelease
```

**للـ Windows:**
```powershell
cd android
.\gradlew.bat assembleRelease
```

#### 3. موقع الـ APK:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## 🎯 الطريقة 2: البناء باستخدام Expo Development Build

### الخطوات:

#### 1. إعادة إضافة expo-dev-client:
```bash
# تأكد من وجود expo-dev-client في package.json
npm install expo-dev-client
```

#### 2. تحديث app.json:
أعد إضافة `expo-dev-client` في plugins:
```json
"plugins": [
  "expo-font",
  "expo-dev-client"
]
```

#### 3. بناء Development Build:
```bash
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

**موقع الـ APK:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🎯 الطريقة 3: البناء باستخدام Android Studio

### الخطوات:

#### 1. إنشاء مجلد Android:
```bash
npx expo prebuild --platform android
```

#### 2. فتح المشروع في Android Studio:
- افتح Android Studio
- File > Open > اختر مجلد `android`

#### 3. بناء APK:
- Build > Build Bundle(s) / APK(s) > Build APK(s)
- أو Build > Generate Signed Bundle / APK

#### 4. موقع الـ APK:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔧 إعدادات مهمة قبل البناء:

### 1. تحديث app.json:
تأكد من:
```json
{
  "expo": {
    "android": {
      "package": "com.znet.mobile",
      "usesCleartextTraffic": true,
      "permissions": [
        "INTERNET",
        "ACCESS_NETWORK_STATE"
      ]
    }
  }
}
```

### 2. إنشاء Keystore (لـ Release):
```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

### 3. إعداد gradle.properties:
أنشئ ملف `android/gradle.properties`:
```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=your-password
MYAPP_RELEASE_KEY_PASSWORD=your-password
```

---

## 📝 Scripts جاهزة:

أضف هذه الـ scripts في `package.json`:

```json
{
  "scripts": {
    "prebuild:android": "expo prebuild --platform android",
    "build:android:local": "cd android && ./gradlew assembleRelease",
    "build:android:debug": "cd android && ./gradlew assembleDebug",
    "build:android:clean": "cd android && ./gradlew clean"
  }
}
```

**للـ Windows:**
```json
{
  "scripts": {
    "prebuild:android": "expo prebuild --platform android",
    "build:android:local": "cd android && gradlew.bat assembleRelease",
    "build:android:debug": "cd android && gradlew.bat assembleDebug",
    "build:android:clean": "cd android && gradlew.bat clean"
  }
}
```

---

## 🚀 الاستخدام السريع:

### بناء Debug APK (للاختبار):
```bash
# 1. إنشاء مجلد Android
npx expo prebuild --platform android

# 2. بناء Debug APK
cd android
./gradlew assembleDebug  # Windows: gradlew.bat assembleDebug

# 3. موقع APK
# android/app/build/outputs/apk/debug/app-debug.apk
```

### بناء Release APK (للإنتاج):
```bash
# 1. إنشاء مجلد Android
npx expo prebuild --platform android

# 2. إنشاء Keystore (مرة واحدة فقط)
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000

# 3. إعداد gradle.properties (انظر أعلاه)

# 4. بناء Release APK
cd ../..
cd android
./gradlew assembleRelease  # Windows: gradlew.bat assembleRelease

# 5. موقع APK
# android/app/build/outputs/apk/release/app-release.apk
```

---

## ⚠️ ملاحظات مهمة:

### 1. حجم APK:
- **Debug APK:** أكبر حجماً (~50-100 MB)
- **Release APK:** أصغر حجماً (~20-40 MB) بعد التوقيع

### 2. التوقيع:
- **Debug APK:** موقّع تلقائياً (للتطوير فقط)
- **Release APK:** يحتاج Keystore للتوقيع

### 3. التثبيت:
```bash
# تثبيت مباشر على الموبايل (مع USB debugging)
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔍 حل المشاكل:

### مشكلة: "SDK location not found"
**الحل:**
```bash
# أنشئ ملف android/local.properties
echo "sdk.dir=C:\\Users\\YourUsername\\AppData\\Local\\Android\\Sdk" > android/local.properties
```

### مشكلة: "Gradle build failed"
**الحل:**
```bash
cd android
./gradlew clean
./gradlew assembleDebug
```

### مشكلة: "Java version error"
**الحل:**
- تأكد من تثبيت Java JDK 17 أو أحدث
- تحقق من `JAVA_HOME` environment variable

---

## 📱 بعد البناء:

1. **انقل APK للموبايل:**
   ```bash
   adb install android/app/build/outputs/apk/debug/app-debug.apk
   ```

2. **أو انسخ APK يدوياً:**
   - انسخ APK من `android/app/build/outputs/apk/debug/`
   - انقله للموبايل
   - ثبّته يدوياً

---

## ✅ المميزات:

- ✅ **سريع:** لا يحتاج انتظار EAS
- ✅ **مجاني:** بدون حدود
- ✅ **مرن:** تحكم كامل في البناء
- ✅ **محلي:** كل شيء على جهازك

---

## 🎯 الخطوات السريعة (ملخص):

```bash
# 1. إنشاء مجلد Android
npx expo prebuild --platform android

# 2. بناء Debug APK
cd android
./gradlew assembleDebug  # Windows: gradlew.bat assembleDebug

# 3. تثبيت على الموبايل
adb install app/build/outputs/apk/debug/app-debug.apk
```

**جاهز!** 🚀

