# Zeerostock - Professional Inventory Management System

A comprehensive inventory management system built with React, Express, and SQLite. This project implements both a search-based inventory system (Part A) and a database-driven inventory management system (Part B) with enterprise-level styling and professional UI/UX.

![Zeerostock Banner](https://via.placeholder.com/1200x400/1e40af/ffffff?text=Zeerostock+Inventory+Management)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Search Logic](#search-logic)
- [Database Schema](#database-schema)
- [Performance Optimizations](#performance-optimizations)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Contributing](#contributing)

## ✨ Features

### Part A: Inventory Search API + UI

- **Advanced Search Filters**
  - Product name search (case-insensitive partial match)
  - Category filtering
  - Price range filtering (min/max)
  - Combined filter support

- **User Interface**
  - Responsive design with enterprise-level styling
  - Real-time search results
  - Loading states and error handling
  - "No results found" state
  - Product card grid layout

### Part B: Inventory Database + APIs

- **Supplier Management**
  - Create, read, update, delete suppliers
  - Supplier information tracking (name, city)

- **Inventory Management**
  - Full CRUD operations for inventory items
  - Validation for quantity (≥ 0) and price (> 0)
  - Supplier relationship validation
  - Grouped inventory reports

- **Analytics Dashboard**
  - Total suppliers count
  - Total inventory items
  - Stock quantity summary
  - Total inventory value
  - Inventory grouped by supplier (sorted by value)

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **CSS3** - Custom styling with CSS variables

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Better-SQLite3** - SQLite database driver
- **CORS** - Cross-origin resource sharing

### Database
- **SQLite** - Lightweight relational database

## 📁 Project Structure

```
zeerostock-assignment/
├── backend/
│   ├── data/
│   │   ├── inventory.json          # Static inventory data for Part A
│   │   └── zeerostock.db           # SQLite database (auto-generated)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── supplierController.js
│   │   │   └── inventoryController.js
│   │   ├── routes/
│   │   │   ├── supplierRoutes.js
│   │   │   └── inventoryRoutes.js
│   │   ├── db/
│   │   │   ├── connection.js
│   │   │   └── schema.sql
│   │   └── server.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── README.md
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git (for cloning)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/zeerostock-assignment.git
   cd zeerostock-assignment
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

### Running the Application

#### Option 1: Run separately (recommended for development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Server will start on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend will open on `http://localhost:3000`

#### Option 2: Run with concurrent (from root)
```bash
npm run dev
```

### Testing the APIs

You can test the APIs using:
- Browser: Navigate to `http://localhost:5000/api`
- Postman/Insomnia
- curl commands

## 📖 API Documentation

### Part A: Search API

#### GET `/api/search`
Search inventory with optional filters.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Product name search (case-insensitive) |
| `category` | string | Filter by category |
| `minPrice` | number | Minimum price filter |
| `maxPrice` | number | Maximum price filter |

**Example:**
```
GET /api/search?q=chair&category=Furniture&minPrice=100&maxPrice=500
```

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "id": 1,
            "productName": "Executive Office Chair",
            "category": "Furniture",
            "price": 299.99,
            "supplier": "Premium Office Solutions"
        }
    ],
    "count": 1,
    "filters": {
        "q": "chair",
        "category": "Furniture",
        "minPrice": "100",
        "maxPrice": "500"
    }
}
```

#### GET `/api/categories`
Get list of available categories.

**Response:**
```json
{
    "success": true,
    "data": ["Electronics", "Furniture", "Stationery"]
}
```

### Part B: Database APIs

#### Suppliers

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/suppliers` | Create new supplier |
| GET | `/api/suppliers` | Get all suppliers |
| GET | `/api/suppliers/:id` | Get supplier by ID |
| PUT | `/api/suppliers/:id` | Update supplier |
| DELETE | `/api/suppliers/:id` | Delete supplier |

#### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/inventory` | Create inventory item |
| GET | `/api/inventory` | Get inventory with filters |
| GET | `/api/inventory/grouped` | Get inventory grouped by supplier |
| GET | `/api/inventory/:id` | Get inventory by ID |
| PUT | `/api/inventory/:id` | Update inventory item |
| DELETE | `/api/inventory/:id` | Delete inventory item |

## 🔍 Search Logic

### Case-Insensitive Search
The product name search is implemented using case-insensitive comparison:

```javascript
// Backend implementation
const matchesName = item.productName
    .toLowerCase()
    .includes(q.toLowerCase());
```

### Filter Combination
All filters are applied sequentially using AND logic:
1. Product name filter (if provided)
2. Category filter (if provided)
3. Minimum price filter (if provided)
4. Maximum price filter (if provided)

### Edge Case Handling

- **Empty search query**: Treated as "show all" for that filter
- **Invalid price range**: Returns 400 error with message
- **No matches**: Returns empty array (frontend shows "No results found")

## 🗄 Database Schema

### Suppliers Table
```sql
CREATE TABLE suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Inventory Table
```sql
CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
);
```

### Indexes
```sql
CREATE INDEX idx_inventory_supplier_id ON inventory(supplier_id);
CREATE INDEX idx_inventory_product_name ON inventory(product_name);
CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_suppliers_city ON suppliers(city);
```

### Grouped Query View
```sql
CREATE VIEW supplier_inventory_summary AS
SELECT 
    s.id,
    s.name,
    s.city,
    COUNT(i.id) as total_items,
    SUM(i.quantity) as total_quantity,
    SUM(i.quantity * i.price) as total_inventory_value
FROM suppliers s
LEFT JOIN inventory i ON s.id = i.supplier_id
GROUP BY s.id, s.name, s.city
ORDER BY total_inventory_value DESC;
```

## ⚡ Performance Optimizations

### Current Implementation
- **In-memory search** for static data (Part A)
- **Indexed database queries** for Part B
- **Prepared statements** to prevent SQL injection

### Recommended Improvements for Large Datasets

1. **Database Indexing**
   - Already implemented on `supplier_id`, `product_name`, `name`, and `city`
   - Consider composite indexes for common query patterns

2. **Pagination**
   ```javascript
   // Add limit and offset to search API
   const limit = parseInt(req.query.limit) || 20;
   const offset = parseInt(req.query.offset) || 0;
   ```

3. **Debounced Search**
   ```javascript
   // Frontend debounce implementation
   const debouncedSearch = useCallback(
       debounce((query) => {
           performSearch(query);
       }, 300),
       []
   );
   ```

4. **Full-Text Search Engine**
   - For large datasets, consider using Elasticsearch or Algolia
   - SQLite FTS5 extension for full-text search

5. **Caching**
   - Redis caching for frequently accessed data
   - HTTP caching headers for static responses

6. **Query Optimization**
   - Use EXPLAIN QUERY PLAN to analyze queries
   - Consider materialized views for complex aggregations

## 📸 Screenshots

### Inventory Search Interface
![Search Interface](https://via.placeholder.com/800x500/f3f4f6/1e40af?text=Inventory+Search+UI)

### Database Management Dashboard
![Database Dashboard](https://via.placeholder.com/800x500/f3f4f6/1e40af?text=Database+Management+Dashboard)

### Responsive Mobile View
![Mobile View](https://via.placeholder.com/400x800/f3f4f6/1e40af?text=Mobile+Responsive+View)

## 🚀 Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project to Vercel
3. Set build settings:
   - Build Command: `npm run build`
   - Output Directory: `frontend/build`
4. Deploy

### Backend (Render)

1. Create new Web Service on Render
2. Connect GitHub repository
3. Set environment:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Deploy

### Environment Variables

**Backend (.env):**
```
PORT=5000
NODE_ENV=production
CORS_ORIGIN=https://your-frontend.vercel.app
```

**Frontend (.env):**
```
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

## 📝 Submission Details

### GitHub Repository
👉 https://github.com/your-username/zeerostock-assignment

### Deployed Application
👉 Frontend: https://zeerostock.vercel.app
👉 Backend: https://zeerostock-api.onrender.com

### Screen Recording
👉 https://drive.google.com/file/d/your-recording-link/view

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Zeerostock Developer**

---

Built with ❤️ using React, Express, and SQLite