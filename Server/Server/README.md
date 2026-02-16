┌─────────────────────────────────────────────────────────────────────────┐
│                         SCREENS FOR ALL USERS                           │
├─────────────────────────────────────────────────────────────────────────┤
│ • Splash Screen                                                         │
│ • Login Screen                                                          │
│ • Global Search Screen                                                  │
│ • User Profile & Settings Screen                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
      ┌──────────────────────┬──────┴──────┬──────────────────────┐
      │                      │             │                      │
      ▼                      ▼             ▼                      ▼
┌─────────────┐      ┌─────────────┐ ┌─────────────┐      ┌─────────────┐
│    ADMIN    │      │ ACCOUNTANT  │ │    AGENT    │      │   COMMON    │
│  DASHBOARD  │      │  DASHBOARD  │ │  DASHBOARD  │      │  FEATURES   │
└─────────────┘      └─────────────┘ └─────────────┘      └─────────────┘
      │                      │             │                      │
      ├──────────────────────┼─────────────┼──────────────────────┤
      │                      │             │                      │
┌─────┴─────┐          ┌─────┴─────┐ ┌─────┴─────┐          ┌─────┴─────┐
▼           ▼          ▼           ▼ ▼           ▼          ▼           ▼

Admin Dashboard (/admin)
├── 👥 User Management
│   ├── Agent List (/admin/agents) → +Add, → Edit
│   └── Accountant List (/admin/accountants) → +Add, → Edit
├── 🏗️ Infrastructure
│   ├── Tower List (/admin/towers) → +Add, → Edit
│   ├── Section List (/admin/sections) → +Add, → Edit
│   └── Area List (/admin/areas) → +Add, → Edit
├── 💳 Subscriptions
│   ├── Subscriber List (/admin/subscribers) → +Add, → Edit
│   └── Plan List (/admin/plans) → +Add, → Edit
├── 💰 Financials
│   ├── All Payments (/admin/payments)
│   └── All Settlements (/admin/settlements)
├── 💳 Messages
│   └── Messages List (/admin/messages) → +Add
├── 📤 Export Reports
└── ⚙️ System Settings

Accountant Dashboard (/accountant)
├── 💵 Payment Management
│   └── Payment List (/accountant/payments)
├── 🧾 Settlement Processing
│   └── Settlement List (/accountant/settlements)
└── 📊 Financial Reports

Agent Dashboard (/agent)
├── 👤 My Subscribers
│   └── My Subscriber List (/agent/subscribers) → +Add, → Edit
├── 💵 My Payments
│   └── My Payment List (/agent/payments) → +Add
└── 🧾 My Settlements & Balance