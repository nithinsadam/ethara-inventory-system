# Inventory & Order Management System

A simplified, modern, responsive Inventory & Order Management System built with **React (Frontend)**, **FastAPI (Backend)**, and **PostgreSQL (Database)**. 

This application fully containerizes all services using **Docker** and **Docker Compose** and implements business rules to handle automatic stock management, SKU/email uniqueness, and transactional integrity.

---

## 🚀 Key Features & Business Rules Enforced

1. **Product Catalog**:
   - Automated check for **unique product SKUs** (raises a `400 Bad Request` if duplicate SKU is submitted).
   - Validations for positive price and non-negative stock.
   - Dynamic real-time search and filter.
   
2. **Customer Directory**:
   - Automated check for **unique customer emails** (raises a `400 Bad Request` if email is already registered).
   
3. **Order Management & Stock Safety**:
   - Form supports adding **multiple products** in a single order dynamically.
   - **Real-Time Stock Checks**: Frontend alerts you immediately if you request a quantity greater than available stock and blocks placement.
   - **Transaction Protection**: Stock deduction is wrapped in a database transaction. If any validation fails, the entire order rolls back to prevent half-filled orders or negative stock.
   - **Automatic Restocking**: Cancelling an order (via status updates) automatically returns the stock to the product catalog in real time! Re-opening/activating a cancelled order validates stock levels again.

4. **Modern UI Design System**:
   - Styled using custom CSS variables (no Tailwind dependency, allowing complete design control).
   - Responsive sidebar/header menu.
   - Rich dark mode, card-based glassmorphism, indicators for stock statuses (Out of stock, Low stock, Good stock), and micro-animations.

---

## 🛠️ Project Structure

```text
ETHARA AI/
│
├── backend/                  # Python FastAPI application
│   ├── .venv/                # Local virtual environment
│   ├── database.py           # SQLAlchemy database setup & session
│   ├── models.py             # Database schemas (Product, Customer, Order, OrderItem)
│   ├── schemas.py            # Pydantic validation schemas
│   ├── crud.py               # Database transaction queries & rules
│   ├── main.py               # API endpoints, middleware & CORS
│   ├── test_backend.py       # Integration test suite for validation rules
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile            # Container build specification
│
├── frontend/                 # Vite + React web application
│   ├── src/
│   │   ├── components/       # Dashboard, Products, Customers, Orders components
│   │   ├── utils/api.js      # Backend API fetch helper
│   │   ├── App.jsx           # Main tab-navigation page router
│   │   ├── index.css         # Styling system (variables, glassmorphic layout)
│   │   └── main.jsx          # DOM rendering entry point
│   ├── package.json          # Node dependencies (React, Lucide Icons)
│   └── Dockerfile            # Production Nginx multi-stage build spec
│
├── docker-compose.yml        # Multi-container orchestration config
├── submission_links.txt      # Required assignment links template
└── README.md                 # Project documentation
```

---

## ⚙️ Running Locally (Without Docker)

### 1. Start the Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate virtual environment (if not already done):
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run backend server:
   ```bash
   uvicorn main:app --reload
   ```
   *The Swagger API documentation will be available at `http://localhost:8000/docs`.*
   *Note: Backend will automatically create an `inventory.db` SQLite file locally if no PostgreSQL `DATABASE_URL` is set.*

### 2. Start the Frontend Dev Server
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will run at `http://localhost:5173/`.*

---

## 🐳 Running with Docker & Docker Compose (Recommended)

To run the full stack (PostgreSQL database, FastAPI API, and React frontend) inside Docker, run the following command in the root folder:

```bash
docker-compose up --build
```

### Accessing services:
- **Frontend App**: `http://localhost/` (Port 80)
- **Backend Swagger API Docs**: `http://localhost:8000/docs` (Port 8000)
- **PostgreSQL Database**: `localhost:5432` (Port 5432)

---

## 🧪 Running Verification Tests
The project includes automated integration tests that verify database constraint validations (SKU uniqueness, Email uniqueness, and stock decrement checks).

To run these tests locally:
```bash
cd backend
python -m unittest test_backend.py
```
