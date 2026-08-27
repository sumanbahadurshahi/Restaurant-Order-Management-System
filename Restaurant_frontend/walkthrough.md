# Walkthrough: Restaurant Order Management System Frontend

I have successfully built the complete, premium, and fully responsive **Restaurant Order Management frontend** using React.js, React Router, Axios, and Tailwind CSS. The app features a client site and a secure admin panel, with all figures displayed in **Nepali numerals** and currency prefixed with **Rs.**.

---

## What was Built

### 1. State Management & Contexts
- **[AuthContext.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/Context/AuthContext.jsx)**: Governs session token storage, credential matching, registration hooks, role authorizations, and user profiles.
- **[CartContext.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/Context/CartContext.jsx)**: Powers add-to-cart operations, portion quantity limits, subtotal math, flat delivery fee bounds, sales tax computations, and persistent `localStorage` serialization.

### 2. Dual-Mode Axios Client
- **[api.js](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/services/api.js)**: Configures a regular Axios engine. Features an adapter intercepting requests to simulate a fully-functioning Django REST backend. All registrations, login tokens, category/food edits, orders, and customer management changes are persisted locally, making the app runnable and editable directly in the browser out-of-the-box.

### 3. Navigation & Routing Guards
- **[ProtectedRoute.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/components/ProtectedRoute.jsx)**: Securely blocks standard users and guests from entering the administration dashboard, and prompts login redirections for carts and checkout sheets.
- **[Nav.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/components/Nav.jsx)**: Sticky responsive header with drop-down menus, profile highlights, and real-time food search integration.
- **[AdminSidebar.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/components/AdminSidebar.jsx)**: Slate-900 navigation drawer styling for managers, linking stat summaries and CRUD lists.

### 4. Client Web Pages
- **[Home.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/Home.jsx)**: Dynamic food board showing categories pills, search keywords, and an interactive **Food Details Modal** outlining ingredients.
- **[Card.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/components/Card.jsx)**: Styled food cards with zoom effects and Veg/Non-Veg indicators.
- **[Cart.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/Cart.jsx)**: Quantity adjustments and totals calculator.
- **[Checkout.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/Checkout.jsx)**: Pre-populates contact/address details and handles orders placement.
- **My Orders ([MyOrders.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/MyOrders.jsx))**: Tracks order stages (Pending, Preparing, Out for Delivery, Delivered, Cancelled) and permits cancellations.
- **[Profile.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/Profile.jsx)**: User profile editing form and member statistics.

### 5. Admin SaaS Panels
- **[AdminDashboard.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/admin/AdminDashboard.jsx)**: Grid stats displaying sales values, order logs count, customer size, and recent orders.
- **[ManageCategories.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/admin/ManageCategories.jsx)**: Full Category CRUD.
- **[ManageFoods.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/admin/ManageFoods.jsx)**: Full Food items CRUD.
- **[ManageCustomers.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/admin/ManageCustomers.jsx)**: Customer details administration.
- **[ManageOrders.jsx](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/pages/admin/ManageOrders.jsx)**: Status pipelines dropdown and details popup.

### 6. Nepali Formatting
- **[nepaliNumber.js](file:///c:/Users/Acer/Downloads/Restaurant_Order_sytem/Restaurant_frontend/src/utils/nepaliNumber.js)**: Translates any integer/float into Nepali numerals (e.g. `१२०` instead of `120`), and formats currency values with `Rs.` throughout the app.

---

## Verification Results

We verified the build by running Vite production compiler checks:
```bash
npm run build
```
- **Result**: Built successfully with zero errors. All assets and stylesheets (Vite + Tailwind v4) compiled into the production `dist/` directory.

### Quick Demo Credentials (Pre-seeded)
- **Customer Account**:
  - Email: `customer@restaurant.com`
  - Password: `customer123`
- **Manager Account**:
  - Email: `admin@restaurant.com`
  - Password: `admin123`
