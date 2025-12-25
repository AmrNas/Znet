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
"SUCCESS" =>

"FAILED" =>

"NOT_ALLOWED" =>

"VALIDATION_FAILED" =>

"TOKEN_EXPIRED" =>

"SERVER_ERROR" =>

"TOO_MANY_REQUESTS" =>

"NOT_FOUND" => 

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

## APIS

- GET      /api/health                                 # System health check

- POST     /api/v1/auth/login                          # Login
- POST     /api/v1/auth/logout                         # Logout
- GET      /api/v1/auth/me                             # Get my details

- GET      /api/v1/admin/user/:id                      # Get user details by ID (agent, accountant)
- PUT      /api/v1/admin/user/:id/status               # Update user status
- PUT      /api/v1/admin/user/:id                      # Update user (name, phone)

- POST     /api/v1/admin/agents                        # Create Agent
- GET      /api/v1/admin/agents                        # Get all agents with pagination (?page=)
- GET      /api/v1/admin/agents/poor                   # Get all poor (dont assigned to an area) agents with pagination (?page=)
- PUT      /api/v1/admin/agents/canViewTowers/:id      # Update (Toggle) canViewTowers filed to an agent

- GET      /api/v1/admin/settlements                   # Get all settlements with pagination (?page=) and filter on state (?filter= [all, marked, notMarked])
@- PUT       /api/v1/admin/settlements/:id/received      # Make the agent payments received (reset agent balance)

- POST     /api/v1/admin/areas                         # Create Area
- GET      /api/v1/admin/areas                         # Get all areas with pagination (?page=)
- PUT      /api/v1/admin/areas/:id                     # Update area (name, assignedAgent, day)

- POST     /api/v1/admin/towers                        # Create Tower
- GET      /api/v1/admin/towres                        # Get All Towers with pagination (?page=)
- GET      /api/v1/admin/towres/:id                    # Get Tower by ID
- PUT      /api/v1/admin/towers/:id/section            # Add Section To Tower
- PUT      /api/v1/admin/towers/:id                    # Update Tower Just (name or capacity or both)
- DELETE   /api/v1/admin/towers/:id                    # Delete tower with all related (sections, subscribers)
- GET      /api/v1/admin/sections                      # Get All Sections
- PUT      /api/v1/admin/sections/:id                  # Update Section (name, capacity)

- POST     /api/v1/admin/accountants                   # Create Accountant

- POST     /api/v1/admin/plans                         # Create Plan            
- GET      /api/v1/admin/plans                         # Get All Plans
- GET      /api/v1/admin/plans/:id                     # Get Plan Details with all subscribers got this plan
- PUT      /api/v1/admin/plans/:id                     # Update plan (name, price, description)
- PUT      /api/v1/admin/plans/:id/unactive            # Unactive a plan
- DELETE   /api/v1/admin/plans/:id                     # Delete plan with all subscribers are get this plan

- GET      /api/v1/admin/messages                      # List all messages sent
- POST     /api/v1/admin/messages                      # Send new message

- GET      /api/v1/admin/statistics                    # Get full system statistics

- GET      /api/v1/settings                            # Get system settings
- PUT      /api/v1/settings                            # Update exchange rate only

- GET      /api/v1/subscribers                         # Get all subscribers with pagination (?page=)
- GET      /api/v1/subscribers/:id                     # Get subscriber by ID
- PUT      /api/v1/subscribers/:id                     # Update subscriber (name, phone, plan)
- POST     /api/v1/subscribers                         # Create Subscriber
- PUT      /api/v1/subscribers/whatsapp/:id            # Update (Toggle) Whatsapp Reminder Feild
- DELETE   /api/v1/subscribers/:id                     # Delete subscriber by ID with all related documents (schedule)

- GET      /api/v1/search/subscribers                  # Get all filtered subscribers by query (name, phone, section, plan, status)
- GET      /api/v1/search/agents                       # Get all filtered agents by query (name, phone, commissionRate, status)
- GET      /api/v1/search/areas                        # Get all filtered areas by query (name, assignedAgent)
- GET      /api/v1/search/towers                       # Get all filtered towers by query (name, area, sections)
- GET      /api/v1/search/plans                        # Get all filtered plans by query (name, priceUSD, isActive)

- GET      /api/v1/agents/subscribers                  # Get all my subscribers as agent with pagination (?page=) 
- POST     /api/v1/agents/payments/:subscriber         # Add payment from a subscriber (just from my subscribers)
- GET      /api/v1/agents/towers                       # Get all towers with pagination (?page=) (Only to agents has canViewTowers: true)

- GET      /api/v1/accountants/agents                  # Get all agents with payments with query filter
- GET      /api/v1/accountants/summary                 # Get full statistics on the system
- PUT      /api/v1/accountants/settlements/:id/marked  # Marked all the agent settlements by agent id

- GET      /api/v1/exports/payments                    # Get payments data by filter as excel file
- GET      /api/v1/exports/subscribers                 # Get all subscribers data as excel file

## Dealing with Search APIs

- [] => equal => EX: name=moones
- []__regex => regex => EX: name__regex=mo
_ []__lte => <= => EX: age__lte=20
_ []__gte => >= => EX: age__get=20
_ []__in => includes => section__in=arabic

@NOTE: you will get EMPTY_QUERY code when you dont add any query
