# Restaurant Management System - Specification

## Project Overview
- **Project Name:** APS (Advanced restaurant POS & Booking System)
- **Type:** Full-stack Web + Mobile (PWA)
- **Core Functionality:** QR-based dine-in ordering, table management, employee management, and payment processing for a single restaurant
- **Target Users:** Restaurant customers (dine-in/takeaway), staff (servers, managers, kitchen), administrators

---

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database ORM:** Prisma
- **Database:** PostgreSQL (or SQLite for dev)
- **API:** tRPC
- **Styling:** Tailwind CSS
- **Auth:** NextAuth.js with Phone OTP + Credentials
- **State:** React Query (via tRPC)
- **PWA:** next-pwa

---

## Database Schema

### Users (Customers)
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| phone | String | Phone number (unique) |
| name | String? | Optional name |
| email | String? | Optional email |
| createdAt | DateTime | Creation timestamp |

### Employees
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| email | String | Unique email |
| password | String | Hashed password |
| name | String | Full name |
| role | Enum | MANAGER, SERVER, KITCHEN, ADMIN |
| active | Boolean | Employment status |

### Tables
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| number | Int | Table number |
| qrCode | String | Unique QR code identifier |
| capacity | Int | Seating capacity |
| status | Enum | AVAILABLE, OCCUPIED, RESERVED |
| section | String? | Floor section |

### Menu Categories
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| name | String | Category name |
| displayOrder | Int | Sort order |
| active | Boolean | Visibility |

### Menu Items
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| name | String | Item name |
| description | String? | Description |
| price | Decimal | Price |
| categoryId | String | FK to MenuCategory |
| image | String? | Image URL |
| available | Boolean | In stock |
| preparationTime | Int | Minutes |

### Orders
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| tableId | String? | FK to Table (dine-in) |
| userId | String? | FK to User (takeaway) |
| type | Enum | DINE_IN, TAKAWAY, PRE_BOOKING |
| status | Enum | PENDING, CONFIRMED, PREPARING, READY, COMPLETED, CANCELLED |
| totalAmount | Decimal | Total |
| paymentMethod | Enum | CASH, ONLINE |
| paymentStatus | Enum | PENDING, PAID, REFUNDED |
| createdAt | DateTime | Order time |
| completedAt | DateTime? | Completion time |

### Order Items
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| orderId | String | FK to Order |
| menuItemId | String | FK to MenuItem |
| quantity | Int | Count |
| unitPrice | Decimal | Price at order time |
| notes | String? | Special instructions |
| status | Enum | PENDING, PREPARING, READY, SERVED |

### Reservations (Pre-booking)
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| userId | String | FK to User |
| tableId | String? | FK to Table |
| date | DateTime | Reservation date |
| partySize | Int | Number of guests |
| status | Enum | PENDING, CONFIRMED, COMPLETED, CANCELLED |
| notes | String? | Special requests |

---

## Core Features

### 1. Table Management
- Create/edit/delete tables with number and capacity
- Generate unique QR code per table
- Status tracking: Available, Occupied, Reserved
- Visual floor plan (drag-and-drop)
- Section grouping

### 2. QR Dine-in Ordering
- Customer scans QR code on table
- Opens mobile-friendly menu
- Browse categories and items
- Add items to cart with notes
- Place order (no login required)
- Real-time order status updates
- Bill request functionality

### 3. Takeaway System
- Browse menu without QR
- Place order for pickup
- Select time slot
- Payment online or at pickup

### 4. Pre-booking (Reservations)
- Select date and time
- Choose party size
- Select preferred table (optional)
- Confirmation status

### 5. Employee Management
- Staff login with credentials
- Role-based access:
  - **ADMIN:** Full access
  - **MANAGER:** Reports, menu management, table config
  - **SERVER:** View/manage orders, take payments
  - **KITCHEN:** View kitchen orders, update status
- Dashboard with live orders
- Table status overview
- Order history

### 6. Payment Processing
- **Cash:** Mark as paid, record collection
- **Online:** Payment gateway integration (placeholder for Strip/Razorpay)
- Receipt generation

### 7. Menu Management (Admin)
- Create/edit categories
- Add/edit menu items
- Set prices, images, availability
- Preparation time estimates

---

## API Endpoints (tRPC Routers)

### Auth
- `auth.sendOTP` - Send OTP to phone
- `auth.verifyOTP` - Verify OTP and issue token
- `auth.login` - Staff login with credentials
- `auth.logout` - Logout

### Tables
- `tables.getAll` - List all tables
- `tables.create` - Create table
- `tables.update` - Update table
- `tables.delete` - Delete table
- `tables.getByQR` - Get table by QR code

### Menu
- `menu.getCategories` - List categories
- `menu.getItems` - List items (with category filter)
- `menu.createCategory` - Create category
- `menu.createItem` - Create menu item
- `menu.updateItem` - Update item
- `menu.deleteItem` - Delete item

### Orders
- `orders.create` - Create new order
- `orders.getByTable` - Get active order for table
- `orders.getActive` - Get all active orders
- `orders.updateStatus` - Update order status
- `orders.addItem` - Add item to order
- `orders.removeItem` - Remove item
- `orders.requestBill` - Request bill
- `orders.markPaid` - Mark as paid

### Reservations
- `reservations.create` - Create reservation
- `reservations.getForDate` - Get reservations for date
- `reservations.updateStatus` - Confirm/update

### Employees
- `employees.getAll` - List staff
- `employees.create` - Add employee
- `employees.update` - Edit employee
- `employees.toggleActive` - Enable/disable

---

## UI/UX Specification

### Customer Flow (Mobile-first)
1. **Landing:** Restaurant name, "Scan to Order" button (camera), "Order Takeaway" button
2. **Menu:** Category tabs, item cards with image, price, add button
3. **Cart:** Item list, quantities, notes, total, "Place Order" button
4. **Order Status:** Progress bar, order details, "Call Server" button
5. **Bill:** Itemized receipt, payment option, "Pay" button

### Staff Dashboard (Desktop/Tablet)
1. **Login:** Email/password form
2. **Dashboard:** Live orders tile, tables grid, today's stats
3. **Orders:** Kanban view (Pending → Preparing → Ready → Served)
4. **Tables:** Floor plan with status colors
5. **Menu:** CRUD forms with image upload
6. **Staff:** Employee management

### Color Scheme
- **Primary:** #FF6B35 (Orange - appetite stimulating)
- **Secondary:** #2D3436 (Dark gray)
- **Accent:** #00B894 (Green - success/ready)
- **Background:** #FAFAFA (Light gray)
- **Surface:** #FFFFFF (White)
- **Error:** #E74C3C (Red)
- **Warning:** #F39C12 (Amber)

### Typography
- **Headings:** Inter/System UI (bold)
- **Body:** Inter/System UI (regular)
- **Sizes:** H1: 32px, H2: 24px, H3: 20px, Body: 16px, Small: 14px

---

## Acceptance Criteria

### Must Have (MVP)
- [ ] Generate unique QR codes for tables
- [ ] Scan QR → view menu → place order flow
- [ ] Table status management
- [ ] Staff login and role-based dashboard
- [ ] Order lifecycle (pending → served)
- [ ] Cash payment recording

### Should Have
- [ ] Takeaway ordering
- [ ] Pre-booking/reservations
- [ ] Menu CRUD for admin
- [ ] Order history

### Could Have
- [ ] Online payment integration
- [ ] SMS notifications
- [ ] Analytics dashboard

---

## Project Structure
```
/src
  /app                # Next.js App Router pages
    /api              # API routes (tRPC)
    /(customer)        # Customer-facing routes
    /(admin)          # Admin dashboard routes
    /auth             # Auth pages
  /components         # Reusable UI components
  /server             # Server-side code
    /api              # tRPC routers
    /db               # Prisma client
  /styles             # Global styles
  /utils              # Helper functions
  /types              # TypeScript types
```