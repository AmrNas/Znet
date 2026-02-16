1- In Each Update API you have to Implement this:
=> EX: user can update these data: { name, phone, age }
=> If he update just `name` (Just `name` he input) the body sent to server must be { name }
not { name, phone [last data], age: [last data] } and not { name, phone: null, age: null }

2- In 'الوكلاء غير المخصصين' page you must use this api: api/v1/admin/agents/poor

3- Must have page or modal to update the plan (Update plan not exist in the last version)

4- In `Get Plan Details OR Update Plan` must show the subscribers (name - phone)

5- In the `Search` Page, the placeholder in input search show in wrong way

6- Any Select Input in forms dont respect the bottom section in mobile phone

7- In `Agent Role Pages` must have tower sections to see the tower details but just the agents has `canViewTowers = true`

8- The demo values in phone and password inputs it takes admin details and this is a huge security mistake

9- Agent can not change the exhange rate so `save exchange rate button` must hidden

10- Show Profile Dont Clicked in `Agent Role Page`

11- Convert `مشتركي` to `مشتركيني`

12- Get Subscriber Details Click Must Hidden

13- Get All Settlements Page on (admin & accountant) dont show any thing, you must use this api: /api/v1/admin/settlements

14- Get All Payments Page on (accountant) dont show any thing, you must use the correct api

15- Get All Payments must hidden on the admin

16- `Too Many Requests from this IP` must have the same style in each page, because it show in deffrint way in each page

17- Reports to admin and accountant must does not work

18- There just to apis to export data to excel (payments, subscribers) so rest things must be hidden

19- Dashbord of agent does not get all data

20- Show List of items must be more clear:
EX: get subscribers detials: Box [Tower 2 - 099999999] but must be show: [Tower: Tower 2, Phone: 09999999]