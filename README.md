# HydroMax Shop (ST0525 DBS CA1)

An online shopping app built with Node.js, Express and PostgreSQL, with:

## Features
 
**Reviews**
- Create a review (1 to 5 stars and text) for a product from a completed order.
- View all your own reviews, and update or delete them.
 
**Comments**
- Read the reviews of a product, with comments and nested replies.
- Add comments and replies, and delete your own.
 
**Admin dashboard**
- Filter by order date, date of birth, gender, category and order status.
- View all orders, or group them by product, category, member or age group.
- Sort results, see summary cards and panels, and export the table to CSV.
 

## Before you start

You need these installed:

- Node.js and npm
- PostgreSQL and pgAdmin 4
- Git

## How to run it

### 1. Clone and install

```bash
git clone [<repository-url>](https://github.com/ym-4/DBS-CA1-ay2627s2.git)
cd DBS-CA1-ay2627s2/ecommerce
npm install
```

### 2. Set up the database

In pgAdmin, create a database named `ecommerce`. Open its Query Tool and run these files **in order**:

1. `CreateDbTable.sql`: the 5 original tables + 2 new tables 
2. `SeedData.sql`: starter data
3. Run `functions_&_stored_procedures.sql` to create all the database functions.

### 3. Check the `.env` file

In the `ecommerce` folder, edit `.env` to match your PostgreSQL login:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=<your-postgres-username>
DB_PASSWORD=<your-postgres-password>
DB_NAME=ecommerce

JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h

PORT=3000
```

### 4. Start the app

```bash
npm run dev
```

Then open http://localhost:3000.

## Stored procedures and functions
 
Validation is done in the database. Errors are raised with a message for the app to display.
 
### Reviews
 
| Name | Type | Parameters | What it does |
|---|---|---|---|
| `create_review` | Procedure | member ID, product ID, rating, text | Adds a review. Needs a completed order, and allows one review per product. |
| `update_review` | Procedure | member ID, review ID, rating, text | Updates your own review and its last-updated time. |
| `delete_review` | Procedure | member ID, review ID | Deletes your own review and all its comments. |
| `get_reviews` | Function | member ID | Returns all of a member's reviews, newest first. |
 
### Comments
 
| Name | Type | Parameters | What it does |
|---|---|---|---|
| `create_comment` | Procedure | member ID, review ID, parent comment ID, text | Adds a comment, or a reply if a parent ID is given. |
| `get_comments` | Function | review ID | Returns all comments and replies for a review, oldest first. |
| `delete_comment` | Procedure | member ID, comment ID | Deletes your own comment and its replies. |
 
### Admin
 
| Name | Type | Parameters | What it does |
|---|---|---|---|
| `get_sale_order_summary` | Function | start date, end date, gender, category, status, sort by, group by, born from, born to | Returns order lines or grouped sales totals. Pass `NULL` to skip a filter. |

## Test accounts

| Role  | Username  | Password   | Lands on                      |
|-------|-----------|------------|-------------------------------|
| Admin | admin     | Password1! | Sales Order Summary dashboard |
| User  | johnsmith | Password1! | Product list                  |

## Project structure

```
ecommerce/
├── app.js              # starts the server, mounts routes, serves pages
├── .env                # local settings
├── config/database.js  # PostgreSQL connection
├── middleware/auth.js  # JWT and admin checks
├── routes/             # auth, products, reviews, comments, admin
├── controllers/        # one controller per route file
├── models/             # one model per route file
└── public/             # front-end pages (index.html, style.css, script.js each)
    ├── auth/           # login, register
    ├── product/        # product list and details
    ├── review/         # create, retrieve/all, update, delete
    └── admin/          # dashboard/salesOrderSummary
```

## Design notes

- A member can write one review per product, only after a completed order.
- Review authors cannot post top-level comments on their own review, but can reply.
- Deleting a comment also deletes its replies. Deleting a review deletes its comments.
- Cancelled orders are not counted in sales summaries.
