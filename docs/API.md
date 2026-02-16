# API Documentation

## Overview
This document describes the RESTful API for the subscription management system. The API follows a consistent response format and includes features like field selection, pagination, and role-based access control.

## Response Format
All API responses follow this standard format:

```json
{
    "success": Boolean,
    "code": String,
    "message": String,
    "data": Object | Array
}
```

## Response Codes
| Code | Description | HTTP Status |
|------|-------------|-------------|
| `SUCCESS` | Any successful response | 200, 201 |
| `FAILED` | General failure | 400, 500 |
| `NOT_ALLOWED` | Authorization error | 401, 403 |
| `VALIDATION_FAILED` | Validation error | 422 |
| `TOKEN_EXPIRED` | JWT token expired | 401 |
| `SERVER_ERROR` | Internal server error | 500 |
| `TOO_MANY_REQUESTS` | Rate limit exceeded | 429 |
| `NOT_FOUND` | Resource not found | 404 |
| `EMPTY_QUERY` | No search parameters provided | 400 |
| `DUPLICATE_PAYMENT` | Duplicate payment detected | 400 |
| `TRANSACTION_FAILED` | Payment transaction failed | 500 |

## Field Selector
You can select specific fields from the response data using the `X-Field` header. This header accepts a single string with comma-separated field names, supporting dot notation for nested fields.

**Header Example:**
```
X-Field: name,email,profile.avatar
```

**Benefits:**
1. **Reduced Payload Size**: Clients receive only needed data
2. **Flexible Nested Selection**: Supports dot notation for nested fields
3. **Backward Compatible**: Full responses for clients without field selection
4. **Database Optimization**: Can be combined with Mongoose `select()` for performance
5. **Secure**: Controlled field exposure

**Note:** This feature only applies to the `data` field in responses.

## Roles & Permissions
The system supports three roles with different permissions:

### Admin
- Full system access
- Manage all entities (users, agents, accountants, areas, towers, plans, subscribers)
- View all statistics and reports
- Configure system settings

### Accountant
- View financial data and settlements
- Manage exchange rates (if `canHandleExchangeRate = true`)
- Mark settlements as received (if `canMakeReset = true`)
- Export financial reports

### Agent
- View assigned areas and subscribers
- Collect payments from assigned subscribers
- View towers (if `canViewTowers = true`)
- Access basic plan information

## Pagination
All list endpoints support pagination with a default limit of 15 items per page. The paginated response structure:

```json
{
  "total": 100,        // Total count of items
  "page": 1,           // Current page number
  "pages": 7,          // Total number of pages
  "isNext": true,      // Whether there's a next page
  "isPrevious": false, // Whether there's a previous page
  "data": []           // Array of items for current page
}
```

## Query Parameters for Search APIs
Search APIs support advanced filtering using special query parameter suffixes:

| Suffix | Description | Example |
|--------|-------------|---------|
| `[]` | Exact match | `name=moones` |
| `[]__regex` | Regex match | `name__regex=mo` |
| `[]__lte` | Less than or equal | `age__lte=20` |
| `[]__gte` | Greater than or equal | `age__gte=20` |
| `[]__in` | Includes in array | `section__in=arabic` |

**Note:** You will receive `EMPTY_QUERY` error code if no query parameters are provided.

---

# API Endpoints

## Authentication

### Health Check
**ROLE:** Anyone (without auth)
```
GET /api/health
```
- **Description**: System health check (for testing only)
- **Response**: Basic system status

### Login
**ROLE:** Anyone (without auth)
```
POST /api/v1/auth/login
```
- **Description**: Login for Agent, Admin, Accountant using phone + password
- **Request Body**: `{ phone: string, password: string }`

### Logout
**ROLE:** Anyone (admin, accountant, agent)
```
POST /api/v1/auth/logout
```
- **Description**: Logout from app (client-side operation)

### Get My Details
**ROLE:** Anyone (admin, accountant, agent)
```
GET /api/v1/auth/me
```
- **Description**: Get user details based on role
- **Response Fields by Role:**
  - **Admin**: `name, phone, role, status`
  - **Agent**: `name, phone, role, status, commissionRate, currentBalance, totalCollected, assignedAreas, canViewTowers`
  - **Accountant**: `name, phone, role, status, canMakeReset, canHandleExchangeRate`

---

## Admin Management

### User Management
**ROLE:** Admin

#### Get User Details
```
GET /api/v1/admin/user/:id
```
- **Description**: Get user details by ID (agent, accountant)

#### Update User Status
```
PUT /api/v1/admin/user/:id/status
```
- **Description**: Toggle user status (active/inactive)

#### Update User Details
```
PUT /api/v1/admin/user/:id
```
- **Description**: Update user details (name, phone, password)

### Agent Management
**ROLE:** Admin

#### Create Agent
```
POST /api/v1/admin/agents
```
- **Description**: Create agent with `{ name, phone, password, commissionRate }`

#### Get All Agents
```
GET /api/v1/admin/agents
```
- **Description**: Get all agents with assigned areas (paginated)

#### Get Unassigned Agents
```
GET /api/v1/admin/agents/poor
```
- **Description**: Get agents not assigned to any area (paginated)

#### Toggle Tower View Permission
```
PUT /api/v1/admin/agents/canViewTowers/:id
```
- **Description**: Toggle `canViewTowers` field for agent

### Settlement Management
**ROLE:** Admin

#### Get All Settlements
```
GET /api/v1/admin/settlements
```
- **Query Parameters:**
  - `filter`: `["all", "marked", "notMarked"]`
  - `paymentReceived`: `["all", "received", "notReceived"]`

#### Get Settlement by Area
```
GET /api/v1/admin/settlement/area/:id
```
- **Description**: Get settlement for specific area with `paymentReceived = false`

#### Mark Payment Received
```
PUT /api/v1/admin/settlements/:id/received
```
- **Description**: Mark agent payments received and reset balance
- **Note**: `:id` refers to agent ID

### Area Management
**ROLE:** Admin

#### Create Area
```
POST /api/v1/admin/areas
```
- **Description**: Create area with `{ name, assignedAgent, day }`

#### Get All Areas
```
GET /api/v1/admin/areas
```
- **Description**: Get all areas (paginated)

#### Update Area
```
PUT /api/v1/admin/areas/:id
```
- **Description**: Update area details `{ name, assignedAgent, day }`

### Tower Management
**ROLE:** Admin

#### Create Tower
```
POST /api/v1/admin/towers
```
- **Description**: Create tower with `{ name, area, capacity }`

#### Get All Towers
```
GET /api/v1/admin/towers
```
- **Description**: Get all towers (paginated)

#### Get Tower Details
```
GET /api/v1/admin/towers/:id
```
- **Description**: Get tower details by ID

#### Add Section to Tower
```
PUT /api/v1/admin/towers/:id/section
```
- **Description**: Add section to tower with `{ name, capacity }`

#### Update Tower
```
PUT /api/v1/admin/towers/:id
```
- **Description**: Update tower `{ name, capacity }`

#### Delete Tower
```
DELETE /api/v1/admin/towers/:id
```
- **Description**: Delete tower and all related sections/subscribers

#### Get All Sections
```
GET /api/v1/admin/sections
```
- **Description**: Get all sections

#### Update Section
```
PUT /api/v1/admin/sections/:id
```
- **Description**: Update section `{ name, capacity }`

### Accountant Management
**ROLE:** Admin

#### Get All Accountants
```
GET /api/v1/admin/accountants
```
- **Description**: Get all accountants

#### Create Accountant
```
POST /api/v1/admin/accountants
```
- **Description**: Create accountant with `{ name, phone, password }`

#### Toggle Reset Permission
```
PUT /api/v1/admin/accountants/makeReset/:id
```
- **Description**: Toggle `canMakeReset` field for accountant

#### Toggle Exchange Rate Permission
```
PUT /api/v1/admin/accountants/handleExchangeRate/:id
```
- **Description**: Toggle `canHandleExchangeRate` field for accountant

### Plan Management
**ROLE:** Admin

#### Create Plan
```
POST /api/v1/admin/plans
```
- **Description**: Create plan with `{ name, price, description }`

#### Get All Plans
```
GET /api/v1/admin/plans
```
- **Description**: Get all plans (active & inactive)

#### Get Plan Details
```
GET /api/v1/admin/plans/:id
```
- **Description**: Get plan details with all subscribers

#### Update Plan
```
PUT /api/v1/admin/plans/:id
```
- **Description**: Update plan `{ name, price, description }`

#### Deactivate Plan
```
PUT /api/v1/admin/plans/:id/unactive
```
- **Description**: Set plan status to inactive

#### Activate Plan
```
PUT /api/v1/admin/plans/:id/active
```
- **Description**: Set plan status to active

#### Delete Plan
```
DELETE /api/v1/admin/plans/:id
```
- **Description**: Delete plan and all related subscribers

### Message Management
**ROLE:** Admin

#### Get All Messages
```
GET /api/v1/admin/messages
```
- **Description**: Get all sent messages (paginated)

#### Send Message
```
POST /api/v1/admin/messages
```
- **Description**: Create and send message
- **Request Body**: `{ message: string, type: string }`
- **Note**: If `type = "area"`, include `area` ID in body

### Payment Management
**ROLE:** Admin

#### Get All Payments
```
GET /api/v1/admin/payments
```
- **Query Parameters:**
  - `area`: string
  - `settled`: "0" or "1"
  - `updatedPlan`: "0" or "1"

### Statistics
**ROLE:** Admin

#### Get System Statistics
```
GET /api/v1/admin/statistics
```
- **Description**: Get comprehensive system statistics
- **Response Example:**
```json
{
  "areas": 10,
  "towers": 25,
  "agents": {
    "all": 15,
    "activeAgents": 12,
    "notActiveAgents": 3
  },
  "subscribers": {
    "all": 500,
    "activeSubscribers": 450,
    "suspendedSubscribers": 50
  },
  "accountants": {
    "all": 5,
    "activeAccountants": 4,
    "notActiveAccountants": 1
  },
  "plans": {
    "all": 8,
    "activePlans": 6,
    "notActivePlans": 2
  },
  "financialStats": { /* financial data */ },
  "exchangeRate": 1000
}
```

---

## System Settings

### Get Settings
**ROLE:** Anyone (with auth)
```
GET /api/v1/settings
```
- **Description**: Get system settings (exchangeRate, message text)

### Update Exchange Rate
**ROLE:** Admin
```
PUT /api/v1/settings
```
- **Description**: Update exchange rate only

### Update Message
**ROLE:** Admin
```
PUT /api/v1/settings/message
```
- **Description**: Update message text (can contain `X` for subscriber name)

---

## Subscriber Management

### Subscribers
**ROLE:** Admin

#### Get All Subscribers
```
GET /api/v1/subscribers
```
- **Description**: Get all subscribers (paginated)

#### Get Unpaid Subscribers
```
GET /api/v1/subscribers/not-paid
```
- **Description**: Get unpaid subscribers (paginated)
- **Query Parameter:** `area` (optional)

#### Get Subscribers by Area
```
GET /api/v1/subscribers/area/:id
```
- **Description**: Get subscribers by area (paginated)

#### Get Subscriber Details
```
GET /api/v1/subscribers/:id
```
- **Description**: Get subscriber details by ID

#### Update Subscriber
```
PUT /api/v1/subscribers/:id
```
- **Description**: Update subscriber `{ name, phone, plan }`

#### Create Subscriber
```
POST /api/v1/subscribers
```
- **Description**: Create subscriber
- **Request Body:** `{ name, phone, section, plan, freeMonthUsed, ipAddress, router }`

#### Toggle WhatsApp Reminders
```
PUT /api/v1/subscribers/whatsapp/:id
```
- **Description**: Toggle `whatsappReminders` field

#### Delete Subscriber
```
DELETE /api/v1/subscribers/:id
```
- **Description**: Delete subscriber and related reminder schedules

### Free Subscribers
**ROLE:** Admin

#### Get All Free Subscribers
```
GET /api/v1/freesubscribers
```
- **Description**: Get all free subscribers (paginated)

#### Get Free Subscriber Details
```
GET /api/v1/freesubscribers/:id
```
- **Description**: Get free subscriber details by ID

#### Create Free Subscriber
```
POST /api/v1/freesubscribers
```
- **Description**: Create free subscriber
- **Request Body:** `{ name, router, ipAddress, section, plan, phone }`

#### Update Free Subscriber
```
PUT /api/v1/freesubscribers/:id
```
- **Description**: Update free subscriber `{ name, phone, plan }`

#### Upgrade to Paid Subscriber
```
PUT /api/v1/freesubscribers/upgrade/:id
```
- **Description**: Upgrade free subscriber to paid subscriber

#### Delete Free Subscriber
```
DELETE /api/v1/freesubscribers/:id
```
- **Description**: Delete free subscriber

---

## Search APIs

### Search Subscribers
**ROLE:** Admin, Accountant
```
GET /api/v1/search/subscribers
```
- **Query Parameters:** `name, phone, section, plan, status`

### Search Agents
**ROLE:** Admin, Accountant
```
GET /api/v1/search/agents
```
- **Query Parameters:** `name, phone, commissionRate, status`

### Search Areas
**ROLE:** Admin, Accountant
```
GET /api/v1/search/areas
```
- **Query Parameters:** `name, assignedAgent`

### Search Towers
**ROLE:** Admin, Accountant
```
GET /api/v1/search/towers
```
- **Query Parameters:** `name, area, sections`

### Search Plans
**ROLE:** Admin, Accountant
```
GET /api/v1/search/plans
```
- **Query Parameters:** `name, priceUSD, isActive`

---

## Agent Operations

### Get My Subscribers
**ROLE:** Agent
```
GET /api/v1/agents/subscribers
```
- **Description**: Get all subscribers assigned to agent (paginated)

### Get My Payments
**ROLE:** Agent
```
GET /api/v1/agents/payments
```
- **Description**: Get all unpaid payments for agent

### Get My Unpaid Subscribers
**ROLE:** Agent
```
GET /api/v1/agents/subscribers/not-paid
```
- **Description**: Get unpaid subscribers for agent (paginated)

### Add Payment
**ROLE:** Agent
```
POST /api/v1/agents/payments/:subscriber
```
- **Description**: Create payment for subscriber
- **Request Body:** `{ subscriber, paidMonths }`
- **Query Parameter:** `plan` (if updating plan)

### View Towers
**ROLE:** Agent (with `canViewTowers = true`)
```
GET /api/v1/agents/towers
```
- **Description**: Get all towers in system

### Get Plans
**ROLE:** Agent
```
GET /api/v1/agents/plans
```
- **Description**: Get all active plans

---

## Accountant Operations

### Get Settlements
**ROLE:** Accountant
```
GET /api/v1/accountants/agents
```
- **Description**: Get all settlements (paginated)
- **Query Parameters:**
  - `filter`: `["all", "marked", "notMarked"]`
  - `paymentReceived`: `["all", "received", "notReceived"]`

### Get System Summary
**ROLE:** Accountant
```
GET /api/v1/accountants/summary
```
- **Description**: Get system statistics (same as admin statistics)

### Mark Settlement
**ROLE:** Accountant
```
PUT /api/v1/accountants/settlements/:id/marked
```
- **Description**: Mark settlement by agent ID

### Receive Payment
**ROLE:** Accountant (with `canMakeReset = true`)
```
PUT /api/v1/accountants/payments/received/:id
```
- **Description**: Mark agent payments received and reset balance

### Update Exchange Rate
**ROLE:** Accountant (with `canHandleExchangeRate = true`)
```
PUT /api/v1/accountants/exchangeRate
```
- **Description**: Update exchange rate

### Get Areas
**ROLE:** Accountant
```
GET /api/v1/accountants/areas
```
- **Description**: Get all areas (paginated)

### Get Unpaid Subscribers
**ROLE:** Accountant
```
GET /api/v1/accountants/subscribers/not-paid
```
- **Description**: Get unpaid subscribers (paginated)
- **Query Parameter:** `area` (optional)

### Get Settlement by Area
**ROLE:** Accountant
```
GET /api/v1/accountants/settlement/area/:id
```
- **Description**: Get settlement by area

### Filter Payments
**ROLE:** Accountant
```
GET /api/v1/accountants/payments/filter
```
- **Query Parameters:**
  - `area`: string
  - `settled`: "0" or "1"
  - `updatedPlan`: "0" or "1"

---

## Export APIs

### Export Payments
**ROLE:** Admin, Accountant
```
GET /api/v1/exports/payments
```
- **Description**: Export payments as Excel file
- **Query Parameters:** `startDate, endDate`

### Export Payments by Area
**ROLE:** Admin, Accountant
```
GET /api/v1/exports/payments/area/:id
```
- **Description**: Export payments by area as Excel file
- **Query Parameters:** `startDate, endDate`

### Export Subscribers
**ROLE:** Admin, Accountant
```
GET /api/v1/exports/subscribers
```
- **Description**: Export all subscribers as Excel file

### Export Subscribers by Area
**ROLE:** Admin, Accountant
```
GET /api/v1/exports/subscribers/area/:id
```
- **Description**: Export subscribers by area as Excel file

**Excel Export Example:**
```javascript
const ExcelJS = require('exceljs');
const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('Subscribers');
worksheet.columns = [
    { header: "Number", key: "index" },
    { header: 'Subscriber Name', key: 'name' },
    { header: 'Subscriber Phone', key: 'phone' },
    { header: 'Date', key: 'createdAt' }
];

// Add data
subscribers.forEach(p => worksheet.addRow(p));

// Set headers for download
res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`);
await workbook.xlsx.write(res);
res.end();
```

---

# Query Management System

## Overview
The query management system provides advanced search, sort, and combined query capabilities for all entities. These endpoints are accessible to Admin and Accountant roles.

## Base Route
```
POST /api/v1/query
```

## Available Endpoints

### Search Entities
```
POST /api/v1/query/search/:entity
```
- **Description**: Search entities with filters
- **Supported Entities:** `subscribers`, `free-subscribers`, `unpaid-subscribers`, `sections`, `towers`, `areas`, `users`, `agent-settlements`, `payments`, `agents`
- **Request Body:**
```json
{
  "filters": {
    "name": "John",
    "status": "active"
  },
  "options": {
    "page": 1,
    "limit": 20
  }
}
```

### Sort Entities
```
POST /api/v1/query/sort/:entity
```
- **Description**: Sort entities by specific field
- **Request Body:**
```json
{
  "sortBy": "name",
  "order": "asc",
  "options": {
    "page": 1,
    "limit": 20
  }
}
```

### Combined Query
```
POST /api/v1/query/query/:entity
```
- **Description**: Combined search and sort
- **Request Body:**
```json
{
  "filters": {
    "status": "active"
  },
  "sort": {
    "field": "createdAt",
    "order": "desc"
  },
  "options": {
    "page": 1,
    "limit": 20
  }
}
```

### System Summary
```
GET /api/v1/query/summary
```
- **Description**: Get comprehensive system statistics with financial breakdowns

## Response Examples

### Search Response
```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Get Items Successfully",
  "data": {
    "entity": "subscribers",
    "data": [ /* array of subscribers */ ],
    "total": 100,
    "page": 1,
    "limit": 20,
    "pages": 5
  }
}
```

### Summary Response
```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Get Items Successfully",
  "data": {
    "areas": { "total": 10 },
    "towers": { "total": 25 },
    "agents": {
      "total": 15,
      "active": 12,
      "inactive": 3
    },
    "subscribers": {
      "total": 500,
      "active": 450,
      "inactive": 50,
      "unpaid": 25
    },
    "accountants": {
      "total": 5,
      "active": 4,
      "inactive": 1
    },
    "plans": {
      "total": 8,
      "active": 6,
      "inactive": 2
    },
    "exchangeRate": {
      "new": 1000,
      "old": 100000
    },
    "financialStats": {
      "today": { /* stats */ },
      "thisWeek": { /* stats */ },
      "thisMonth": { /* stats */ },
      "thisYear": { /* stats */ },
      "all": { /* stats */ },
      "paymentStats": {
        "all": { "amountUSD": 5000, "amountLocal": 5000000 },
        "settled": { "amountUSD": 4000, "amountLocal": 4000000 },
        "unsettled": { "amountUSD": 1000, "amountLocal": 1000000 }
      }
    }
  }
}
```

## Filterable Fields by Entity

### Subscribers
- `name` (regex)
- `phone` (regex)
- `status`
- `ipAddress` (regex)
- `router` (regex)
- `plan` (ObjectId)
- `section` (ObjectId)
- `area` (ObjectId - via section/tower)

### Free Subscribers
Same as subscribers

### Unpaid Subscribers
- `area` (ObjectId)
- `section` (ObjectId)
- `agent` (ObjectId)
- `tower` (ObjectId)

### Sections
- `area` (ObjectId)
- `tower` (ObjectId)
- `agent` (ObjectId)

### Towers
- `area` (ObjectId)
- `agent` (ObjectId)

### Areas
- `assignedAgent` (ObjectId)

### Users
- `name` (regex)
- `phone` (regex)
- `role`

### Agent Settlements
- `agent` (ObjectId)
- `paymentReceived` (boolean)

### Payments
- `subscriber` (ObjectId)
- `agent` (ObjectId)
- `settled` (boolean)
- `updatedPlan` (boolean)

### Agents
- `name` (regex)
- `phone` (regex)
- `status`

## Sortable Fields

### Subscribers
- `name`

### Free Subscribers
- `name`

### Sections
- `capacity`
- `name`

### Towers
- `capacity`
- `name`

### Users
- `name`
- `createdAt`

### Areas
- `day`
- `name`

### Agent Settlements
- `totalCollected`
- `netToCompany`
- `commissionAmount`
- `createdAt`

### Agents
- `currentBalance`
- `commissionRate`
- `totalCollected`
- `name`

### Payments
- `amountUSD`
- `paidMonths`
- `createdAt`

---

# Development APIs

## Reminder System APIs
These endpoints are accessible via:
```
app.use("/api/v1/query", require("./routes/query.routes"));
```

### Available Development Endpoints:
1. **Reminder Schedule Statistics** - Show statistics about reminder schedules
2. **Handle Subscribers without Reminders** - Process subscribers lacking reminder schedules

These endpoints require Admin or Accountant authentication.

---

# Security & Best Practices

## Authentication
- Use JWT tokens for authentication
- Tokens expire and require refresh
- Role-based access control enforced on all endpoints

## Rate Limiting
- Implement rate limiting to prevent abuse
- `TOO_MANY_REQUESTS` response code for exceeded limits

## Data Validation
- Input validation on all endpoints
- `VALIDATION_FAILED` for invalid requests
- MongoDB ObjectId validation for references

## Error Handling
- Consistent error response format
- Detailed error messages in development
- Generic error messages in production

## Performance
- Pagination on all list endpoints
- Field selection for optimized payloads
- Database indexing on frequently queried fields
- Caching for static data

---

# Changelog

## Version 1.0
- Initial API release
- Complete CRUD operations for all entities
- Role-based access control
- Pagination and field selection
- Search and export functionality
- Comprehensive query system