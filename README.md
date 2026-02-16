# ZNet - Starlink Agents Management System
[![Expo](https://img.shields.io/badge/Expo-54.0-blue.svg)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB.svg)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6.svg)](https://www.typescriptlang.org)

[**باللغة العربية (Arabic Version)**](#تطبيق-z-net---نظام-إدارة-وكلاء-starlink)

ZNet is a comprehensive mobile application built with React Native and Expo, designed to manage Starlink service agents and subscribers in distributed regions. It provides a robust platform for real-time financial tracking, subscriber management, and automated communication.

## 🚀 Key Features

- 👥 **User Roles**: Specialized dashboards for Admins, Agents, and Accountants.
- 💰 **Financial Management**: Track payments, settlements, and balances with multi-currency support (Exchange Rate management).
- 📱 **WhatsApp Integration**: Automated payment reminders sent 2 days before due dates.
- 📡 **Infrastructure Management**: Manage towers, sections, and geographic areas.
- 📊 **Reporting**: Detailed analytics and Excel exports for financial data.
- 🔍 **Advanced Search**: Global search functionality across subscribers and agents.

---

## 🛠️ Technical Stack

- **Core**: React Native (Expo SDK 54)
- **Language**: TypeScript
- **State Management**: 
  - [Zustand](https://github.com/pmndrs/zustand) (Global state)
  - [React Query](https://tanstack.com/query) (Server state & caching)
- **Navigation**: React Navigation (Stacks & Tabs)
- **UI Components**: React Native Paper, Vector Icons
- **HTTP Client**: Axios
- **Forms**: React Hook Form

---

## 🏃 Getting Started

### Prerequisites
- Node.js (v18+)
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npx expo start
   ```

---

# تطبيق Z Net - نظام إدارة وكلاء Starlink

تطبيق React Native متكامل لإدارة وكلاء خدمة Starlink في مختلف المناطق. يتيح النظام إدارة الوكلاء والمشتركين، تحديد أسعار الصرف، وإرسال تذكيرات تلقائية عبر واتساب.

## ✨ الميزات الرئيسية

- 👥 **إدارة المستخدمين**: إدارة الوكلاء والمحاسبين والمشتركين.
- 📊 **لوحات تحكم متخصصة**: لوحة تحكم منفصلة لكل دور (مدير، وكيل، محاسب).
- 💰 **إدارة مالية**: تتبع المدفوعات والتسويات والأرصدة مع دعم أسعار الصرف.
- 📱 **تذكيرات واتساب**: إرسال تذكيرات تلقائية قبل موعد الاستحقاق.
- 🔍 **بحث وفلترة**: بحث شامل في جميع البيانات مع فلترة متقدمة.
- 📈 **تقارير**: تصدير البيانات والتقارير المالية بصيغة Excel.

## 🎯 الأدوار في النظام

- **Admin (المدير)**: التحكم الكامل في البنية التحتية، إعدادات النظام، وإدارة الطاقم.
- **Agent (الوكيل)**: إدارة المشتركين في منطقته وتسجيل عمليات الدفع.
- **Accountant (المحاسب)**: مراجعة العمليات المالية وإجراء التسويات.

---

## 📁 Project Structure / هيكلية المشروع

```text
src/
├── api/          # API services & configurations
├── components/   # Reusable UI components
├── hooks/        # Custom React hooks
├── navigation/   # Navigation logic (Admin/Agent/Accountant stacks)
├── screens/      # All application screens grouped by role
├── store/        # Zustand state Management
├── types/        # TypeScript interfaces
└── utils/        # Helper functions & formatting
```

---

## 📄 License / الترخيص
This project is private and confidential. Created for ZNet Management.

**Developed by**: Amr Vibe Coder
**Version**: 1.0.0 (2024-2025)
