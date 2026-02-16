## Response Collection
```js
{
    success: Boolean, 
    code: String, 
    message: String, 
    data: Object | Array
}
```

## Responses Codes
```js
"SUCCESS" => `Any Success Response (200, 201)`

"FAILED" => `A lot of failed status`

"NOT_ALLOWED" => `Authorization`

"VALIDATION_FAILED" => `VALIDATION`

"TOKEN_EXPIRED" => "Authorization"

"SERVER_ERROR" => "Server Error"

"TOO_MANY_REQUESTS" => 

"NOT_FOUND" => "Any Not Found Item"

"EMPTY_QUERY" =>

"DUPLICATE_PAYMENT" =>

"TRANSACTION_FAILED" =>
```

## Field Selector

You can select which fields you want from the response data using `X-Field`, 
you can enter it in the headers of request, and it is a single string

- Response Comparison:

1) Without field selection:
```js
{
  "success": true,
  "code": "SUCCESS",
  "message": "Users retrieved successfully",
  "data": [
    {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "John Doe",
      "email": "john@example.com",
      "password": "$2b$10$...",
      "profile": {
        "age": 30,
        "avatar": "url",
        "bio": "Long bio text...",
        "location": {
          "city": "NYC",
          "country": "USA",
          "zip": "10001"
        }
      },
      "orders": [...],
      "settings": {...},
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-02T00:00:00.000Z",
      "__v": 0
    }
  ]
}
```
2) With field selection (X-Fields: name,email,profile.avatar)
```js
{
  "success": true,
  "code": "SUCCESS",
  "message": "Users retrieved successfully",
  "data": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "profile": {
        "avatar": "url"
      }
    }
  ]
}
```

- Key Benefits of This Approach:
1) Reduced Payload Size: Clients get only what they need
2) Flexible Nested Selection: Supports dot notation for nested fields
3) Backward Compatible: Old clients without field selection get full responses
4) Database Optimization: Can be combined with Mongoose select() for performance
5) Secure: You control what can be exposed

NOTE: this feature it implement just on `data` field in the response

## Roles
- Admin
- Accountant
- Agent

## Pagination
Each apis has pagination it returns this object in data: 
{
  total, # all count of items
  page, # current page
  pages, # all pages
  isNext, # is there are next page after current page
  isPrevious, # there are previous page before current page
  data # all data in current page
}
- NOTE: the limit of each page is 15 item

## APIS

ROLE: Anyone (without auth)
- GET      /api/health                                 # System health check
!DESC: Just for Testing (not using in app)

ROLE: Anyone (without auth)
- POST     /api/v1/auth/login                          # Login
!DESC: Login (Agent, Admin, Accountant) using phone + password

ROLE: Anyone (admin, accountant, agent)
- POST     /api/v1/auth/logout                         # Logout
!DESC: Logout from app dont make anything in server (all things in client)

ROLE: Anyone (admin, accountant, agent)
- GET      /api/v1/auth/me                             # Get my details
!DESC: Get my details depend on my role (if accountant or agent or admin i have deffrint fields)
EX: 
- Admin => name, phone, role, status
- Agent => name, phone, role, status, commissionRate, currentBalance, totalCollected, assignedAreas, canViewTowers
- Accountant => name, phone, role, status, canMakeReset, canHandleExchangeRate

ROLE: Admin
- GET      /api/v1/admin/user/:id                      # Get user details by ID (agent, accountant)
!DESC: Get user details by user id as (agent, accountant)

- PUT      /api/v1/admin/user/:id/status               # Update user status
!DESC: Toggle user status by user id as (agent, accountant)

- PUT      /api/v1/admin/user/:id                      # Update user (name, phone, password)
!DESC: Update user details just (name or password or phone or all) 

ROLE: Admin
- POST     /api/v1/admin/agents                        # Create Agent
!DESC: Create agent by insert ({ name, phone, password, commissionRate })

- GET      /api/v1/admin/agents                        # Get all agents with pagination (?page=)
!DESC: Get all agents his assignedAreas with pagination

- GET      /api/v1/admin/agents/poor                   # Get all poor (dont assigned to an area) agents with pagination (?page=)
!DESC: Get all agents that does not assigend to area with pagination

- PUT      /api/v1/admin/agents/canViewTowers/:id      # Update (Toggle) canViewTowers filed to an agent
!DESC: toggle canViewTowers field to agent (agent can not view data on his tower without canViewTowers = true)

ROLE: Admin
- GET      /api/v1/admin/settlements                   # Get all settlements with pagination (?page=) and filter on state (?filter= [all, marked, notMarked])
!DESC: get all settlements with pagination and with query filter (req.query?.filter: ["all", "marked", "notMarked"]) (req.query?.paymentReceived: ["all", "received", "notReceived"])

- GET      /api/v1/admin/settlement/area/:id           # Get settlement by area
!DESC: get settlement by area and has (paymentReceived = false) without pagination

- PUT       /api/v1/admin/settlements/:id/received     # Make the agent payments received (reset agent balance) #NOTE: :id is to agent
!DESC: make agent settlemnt recived by agent id

ROLE: Admin
- POST     /api/v1/admin/areas                         # Create Area
!DESC: create area by insert ({ name, assignedAgent, day })

- GET      /api/v1/admin/areas                         # Get all areas with pagination (?page=)
!DESC: get all areas with pagination

- PUT      /api/v1/admin/areas/:id                     # Update area (name, assignedAgent, day)
!DESC: update area by { name, assignedAgent, day }

ROLE: Admin
- POST     /api/v1/admin/towers                        # Create Tower
!DESC: create tower by insert { name, area, capacity }

- GET      /api/v1/admin/towres                        # Get All Towers with pagination (?page=)
!DESC: get all towers by pagination

- GET      /api/v1/admin/towres/:id                    # Get Tower by ID
!DESC: get tower details by id

- PUT      /api/v1/admin/towers/:id/section            # Add Section To Tower
!DESC: assign section to tower by insert ({ name, capacity })

- PUT      /api/v1/admin/towers/:id                    # Update Tower Just (name or capacity or both)
!DESC: update tower by ({ name, capacity })

- DELETE   /api/v1/admin/towers/:id                    # Delete tower with all related (sections, subscribers)
!DESC: delete tower by id and remove all realted sections and realted subscribers

- GET      /api/v1/admin/sections                      # Get All Sections
!DESC: get all sections 

- PUT      /api/v1/admin/sections/:id                  # Update Section (name, capacity)
!DESC: update section by ({ name, capacity })

ROLE: Admin
- GET      /api/v1/admin/accountants                   # Get all Accountants
!DESC: get all accountants

- POST     /api/v1/admin/accountants                   # Create Accountant
!DESC: create accountant by insert ({ name, phone, password })

- PUT      /api/v1/admin/accountants/makeReset/:id   # Update Accountant (can see make reset) toggle
!DESC: toggle accountant filed: canMakeReset because if (canMakeReset = true) the accountant can make settlement recived (reset) if not he can not

- PUT      /api/v1/admin/accountants/handleExchangeRate/:id  # Update Accountant (can see exchange rate) toggle
!DESC: toggle accountant field: canHandleExchangeRate because if (canHandleExchangeRate = true) the accountant can update excange rate if not he can not

ROLE: Admin
- POST     /api/v1/admin/plans                         # Create Plan            
!DESC: create plan by insert ({ name, price, description })

- GET      /api/v1/admin/plans                         # Get All Plans
!DESC: get all plans (active & not active)

- GET      /api/v1/admin/plans/:id                     # Get Plan Details with all subscribers got this plan
!DESC: get single plan by id

- PUT      /api/v1/admin/plans/:id                     # Update plan (name, price, description)
!DESC: update plan by (name, price, description)

- PUT      /api/v1/admin/plans/:id/unactive            # Unactive a plan
!DESC: Unactive plan status

- PUT      /api/v1/admin/plans/:id/active              # Activate a plan
!DESC: Activate plan status

- DELETE   /api/v1/admin/plans/:id                     # Delete plan with all subscribers are get this plan
!DESC: Delete plan with all realted subscribers

ROLE: Admin
- GET      /api/v1/admin/messages                      # List all messages sent with pagination
!DESC: Get all messages with pagination

- POST     /api/v1/admin/messages                      # Send new message
!DESC: Create and send message by ({ message, type }) and if type = area => you can add area id as type on body

ROLE: Admin
- GET      /api/v1/admin/payments                      # Get all payment by filter (area, settled, updatedPlan)
#NOTE: settled & updatedPlan area boolean values so must inserted ("0" || "1")
!DESC: Get all payments with pagination and filter by request query (req?.query?.updatedPlan, req?.query?.settled, req?.query?.area)

ROLE: Admin
- GET      /api/v1/admin/statistics                    # Get full system statistics
!DESC: Get all system statistics
EX: basic: 
{
  areas,
  towers,
  agents: {
      all: agents + notActiveAgents,
      activeAgents: agents,
      notActiveAgents
  },
  subscribers: {
      all: subscribers + suspendedSubscribers,
      activeSubscribers: subscribers,
      suspendedSubscribers
  },
  accountants: {
      all: accountants + notActiveAccountants,
      activeAccountants: accountants,
      notActiveAccountants
  },
  plans: {
      all: plans + notActiveplans,
      activePlans: plans,
      notActiveplans
  }
  },
  financialStats,
  exchangeRate: system?.exchangeRate
}

ROLE: Anyone (with auth)
- GET      /api/v1/settings                            # Get system settings
!DESC: get system settings (exchangeRate, message text) => message just showen to admin and excange rate to all users

ROLE: Admin
- PUT      /api/v1/settings                            # Update exchange rate only
!DESC: update exchange rate

- PUT      /api/v1/settings/message                    # Update message only
!DESC: update message text (it can container X letter that refer tp subscriber name)

ROLE: Admin
- GET      /api/v1/subscribers                         # Get all subscribers with pagination (?page=)
!DESC: get all subscribers with pagination

- GET      /api/v1/subscribers/not-paid                # Get all unpaid subscribers with pagination (?page=) and filter by (?area)
!DESC: get all subscribers npt paid with pagination and can be by area (req.query.area)

- GET      /api/v1/subscribers/area/:id                # Get all subscribers by area with pagination (?page=)
!DESC: get all subscribers with pagination and can be by area (req.params.id)

- GET      /api/v1/subscribers/:id                     # Get subscriber by ID
!DESC: get subscriber details by id

- PUT      /api/v1/subscribers/:id                     # Update subscriber (name, phone, plan)
!DESC: update subscriber by (name, phone, plan)

- POST     /api/v1/subscribers                         # Create Subscriber
!DESC: create subscriber by insert ({ name, phone, section, plan, freeMonthUsed, ipAddress, router })
NOTE: You can get sections of tower by get tower by id

- PUT      /api/v1/subscribers/whatsapp/:id            # Update (Toggle) Whatsapp Reminder Feild
!DESC: Toggle whatsappReminders filed to subscriber

- DELETE   /api/v1/subscribers/:id                     # Delete subscriber by ID with all related documents (schedule)
!DESC: Delete subscriber by id and delete related ReminderSchedule

ROLE: Admin
- GET      /api/v1/freesubscribers                     # Get all free subscriber with pagination (?page=)
!DESC: Get all free subscribers with pagination

- GET      /api/v1/freesubscribers/:id                 # Get free subscriber by ID
!DESC: Get free subscribers by id

- POST     /api/v1/freesubscribers                     # Create new free subscriber
!DESC: Create free subscribers by insert ({ name, router, ipAddress, section, plan, phone })

- PUT      /api/v1/freesubscribers/:id                 # Update free subscriber by { name, phone, plan }
!DESC: Update free subscribers by ({ name, plan, phone })

- PUT      /api/v1/freesubscribers/upgrade/:id         # Upgrade free subscriber to be subscriber and remove the free document
!DESC: Upgrade free subscribers by id to actual subscriber

- DELETE   /api/v1/freesubscribers/:id                 # Delete free subscriber by ID
!DESC: Delete free subscriber by id

ROLE: Admin, Accountant
- GET      /api/v1/search/subscribers                  # Get all filtered subscribers by query (name, phone, section, plan, status)
!DESC: Search in subscribers by request query on (name, phone, section, plan, status)

- GET      /api/v1/search/agents                       # Get all filtered agents by query (name, phone, commissionRate, status)
!DESC: Search in agents by request query on (name, phone, commissionRate, status)

- GET      /api/v1/search/areas                        # Get all filtered areas by query (name, assignedAgent)
!DESC: Search in areas by request query on (name, assignedAgent)

- GET      /api/v1/search/towers                       # Get all filtered towers by query (name, area, sections)
!DESC: Search in towers by request query on (name, area, sections)

- GET      /api/v1/search/plans                        # Get all filtered plans by query (name, priceUSD, isActive)
!DESC: Search in plans by request query on (name, priceUSD, isActive)

ROLE: Agent
- GET      /api/v1/agents/subscribers                  # Get all my subscribers as agent with pagination (?page=) 
!DESC: get all my subscribers with pagination

- GET      /api/v1/agents/payments                     # Get all my payments 
!DESC: get all my payments that has (paymentReceived = false) and it get as array inside object

- GET      /api/v1/agents/subscribers/not-paid         # Get all my not paid subscribers as agent with pagination (?page=) 
!DESC: get all my subscribers that has not paid yet with pagination

- POST     /api/v1/agents/payments/:subscriber # Add payment from a subscriber (just from my subscribers)
!DESC: create payemnt for my subscribers that has not paid yet by insert (subscriber, paidMonths) and plan as req.query.plan if he updated the plan to new plan when he will pay to his agent

- GET      /api/v1/agents/towers                       # Get all towers with pagination (?page=) (Only to agents has canViewTowers: true)
!DESC: get all towers in system and i want show just my tower (Only to agents has canViewTowers: true)

- GET      /api/v1/agents/plans                        # Get all plans
!DESC: get all plans (just show the active plans)

ROLE: Accountant
- GET      /api/v1/accountants/agents                  # Get all settlements with pagination (?page=) and filter on state (?filter= [all, marked, notMarked])
!DESC: get all settlements with pagination and with query filter (req.query?.filter: ["all", "marked", "notMarked"]) (req.query?.paymentReceived: ["all", "received", "notReceived"])

- GET      /api/v1/accountants/summary                 # Get full system statistics
!DESC: Get all system statistics
EX: basic: 
{
  areas,
  towers,
  agents: {
      all: agents + notActiveAgents,
      activeAgents: agents,
      notActiveAgents
  },
  subscribers: {
      all: subscribers + suspendedSubscribers,
      activeSubscribers: subscribers,
      suspendedSubscribers
  },
  accountants: {
      all: accountants + notActiveAccountants,
      activeAccountants: accountants,
      notActiveAccountants
  },
  plans: {
      all: plans + notActiveplans,
      activePlans: plans,
      notActiveplans
  }
  },
  financialStats,
  exchangeRate: system?.exchangeRate
}

- PUT      /api/v1/accountants/settlements/:id/marked  # Marked all agent settlement by agent id
!DESC: mark settlement by agent id

@- PUT      /api/v1/accountants/payments/received/:id  # Make the agent payments received (reset agent balance) #NOTE: :id is to agent
!DESC: recived settlement by agent id by accountant has canMakeReset = true

- PUT      /api/v1/accountants/exchangeRate            # Update Exchange Rate (Just the accountant has canHandleExchangeRate = true)
!DESC: Update Exchange Rate (Just the accountant has canHandleExchangeRate = true)

- GET      /api/v1/accountants/areas                   # Get all areas with pagination
!DESC: Get all areas with pagination

- GET      /api/v1/accountants/subscribers/not-paid    # Get all unpaid subscribers with pagination (?page=) and filter by (?area)
!DESC: Get all unpaid subscribers with pagination (?page=) and filter by (?area)

- GET      /api/v1/accountants/settlement/area/:id     # Get settlement by area
!DESC: Get settlement by area

- GET      /api/v1/accountants/payments/filter         # Get all payments by filter (area, settled, updatedPlan) 
#NOTE: settled & updatedPlan area boolean values so must inserted ("0" || "1")
!DESC: Get all payments by filter req.query (area, settled, updatedPlan) 

ROLE: Admin, Accountant
- GET      /api/v1/exports/payments                    # Get payments data by filter as excel file (date range)
!DESC: export payments as excel file => all payments or depend on req.query?.startDate & req.query?.endDate

- GET      /api/v1/exports/payments/area/:id           # Get payments by area data by filter as excel file (date range)
!DESC: export payments as excel file => depend on area and on req.query?.startDate & req.query?.endDate

- GET      /api/v1/exports/subscribers                 # Get all subscribers data as excel file
!DESC: export all subscribers as excel file

- GET      /api/v1/exports/subscribers/area/:id        # Get all subscribers by area data as excel file
!DESC: export subscribers as excel file => depend on area

NOTE: i use ("exceljs": "^4.4.0") to export js files 
EX:
const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('Subscribers');
worksheet.columns = [
    { header: "Number", key: "index" }, 
    { header: 'Subscriber Name', key: 'name' },
    { header: 'Subscriber Phone', key: 'phone' },
    { header: 'Date', key: 'createdAt' } 
];
let subscribers = await Subscriber.find({ section: { $in: targetSections } }).sort({ createdAt: -1 });// Your database query        
subscribers = subscribers.map((e, i) => ({ 
    index: (i+1), 
    name: e.name, 
    phone: e.phone, 
    createdAt: `${e.createdAt.getDate()}-${e.createdAt.getMonth() + 1}-${e.createdAt.getFullYear()}`, 
})) 
const name = `subscribers-${new Date().getTime()}-${Math.random()}`
subscribers.forEach(p => worksheet.addRow(p));
res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
res.setHeader('Content-Disposition', `attachment; filename=${name}.xlsx`);
await workbook.xlsx.write(res);
res.end();

## Dealing with Search APIs

- [] => equal => EX: name=moones
- []__regex => regex => EX: name__regex=mo
_ []__lte => <= => EX: age__lte=20
_ []__gte => >= => EX: age__get=20
_ []__in => includes => section__in=arabic

@NOTE: you will get EMPTY_QUERY code when you dont add any query

## Dev APIS
- Show Statistics about Reminder Schedules
- Handle Subscribers dont have reminder
