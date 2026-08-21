# 🌾 RURAL ENTREPRENEURSHIP MARKETPLACE
### *Empowering Rural Entrepreneurs. Connecting Communities.*
#### Software Engineering Academic Project — Alignment with **UN SDG 8 (Decent Work and Economic Growth)**

---

## 🎯 1. Project Purpose & Academic Alignment

The **Rural Entrepreneurship Marketplace** is a full-stack, cooperative-owned e-commerce platform designed to directly connect rural producers (farmers, weavers, handicraft artisans, and organic cultivators) with urban consumers.

### 🌍 Key Sustainable Development Goals (SDG 8 Focus)
- **Elimination of Intermediaries**: Middlemen typically absorb 40% to 70% of produce profits in traditional rural supply chains. This cooperative platform charges only a transparent **5% platform fee**, channeling **95% of proceeds directly to the producer**.
- **Fair Visibility Algorithm**: Equalizes discovery for first-time and small-scale village producers, preventing monopolization by large agro-industrial firms.
- **7-Stage Supply Chain Transparency**: Full real-time auditability from village harvest/crafting to urban doorstep delivery.
- **Multilingual Inclusivity**: Real-time interface switching for English, Tamil (தமிழ்), and Hindi (हिन्दी).

---

## 🏗️ 2. System Architecture & Tech Stack

```mermaid
graph TD
    A[React 18 + Tailwind CSS + Vite Frontend] -->|REST API / JWT Auth| B[Node.js + Express REST API Server]
    B -->|Parameterized SQL Queries| C[(SQLite Relational Database)]
    B -->|7-Stage Logistics State Engine| D[Logistics & Settlement Service]
    B -->|Simulated Gateway| E[Payment Modal & Receipt Ledger]
```

### Technology Highlights
- **Frontend**: React 18, Vite 5, Tailwind CSS, Lucide Icons, Recharts, Context API (`Auth`, `Cart`, `Language`, `Notification`), React Router v6.
- **Backend**: Node.js, Express.js, JWT Authentication, bcryptjs, Morgan logging, CORS.
- **Database**: SQLite3 with 14 normalized relational entities and foreign key constraints.

---

## 🗄️ 3. Relational Database Schema (14 Entities)

1. `users` — Unified authentication credentials with role-based routing (`buyer`, `producer`, `admin`).
2. `buyers` — Shipping addresses, contact details, and location data.
3. `producers` — Cooperative Member IDs, village/district location, craft story, verification status (`pending`, `approved`, `suspended`), rating score.
4. `categories` — 6 core rural product verticals.
5. `products` — Pricing, available stock, unit metrics, image URLs, artisan origin location, availability flags.
6. `orders` — Financial totals, 5% fee calculation, flat ₹50 rural delivery, recipient details, and tracking codes.
7. `order_items` — Line item mapping connecting orders with individual rural producers.
8. `payments` — Transaction IDs, payment mode, simulated gateway response payloads.
9. `deliveries` — 7-stage tracking milestones, courier waybill number, estimated delivery, and live dispatch notes.
10. `reviews` — Verified purchase customer ratings (1-5 stars), text feedback, and automatic rating recalculation.
11. `notifications` — In-app notification center for orders, inventory warnings, dispute updates, and verification approvals.
12. `commissions` — Cooperative rate policy history (default 5.0%).
13. `settlements` — Financial ledger of 95% net bank payouts.
14. `disputes` — Quality grievance desk tracking complaints, evidence, and cooperative administrative resolutions.

---

## 🔑 4. Demo Login Credentials

| Role | Email | Password | Access Details |
| :--- | :--- | :--- | :--- |
| 🛡️ **Cooperative Admin** | `admin@ruralcoop.org` | `Admin@123` | Cooperative Administration Command Center, Producer Verifications, User Moderation, Dispute Desk, 5% Fee Config, Reports & Analytics |
| 🌾 **Verified Producer** | `lakshmi@ruralcoop.org` | `Producer@123` | **Lakshmi Organic Farms (Madurai)** — Rural Dashboard, Stock Manager, Listing Creator, Order Fulfillment, Settlement Ledger |
| 🌾 **Verified Producer** | `murugan@ruralcoop.org` | `Producer@123` | **Murugan Terracotta & Clay Crafts (Manamadurai)** |
| 🌾 **Verified Producer** | `meena@ruralcoop.org` | `Producer@123` | **Chettinad Cotton Weavers Collective (Karaikudi)** |
| 🌾 **Verified Producer** | `selvam@ruralcoop.org` | `Producer@123` | **Selvam Wild Honey & Forest Essentials (Kolli Hills)** |
| ⏳ **Pending Producer** | `anitha@ruralcoop.org` | `Producer@123` | **Anitha Palm Leaf Crafts** — Demonstrates "Awaiting Verification" state |
| 🛒 **Active Buyer** | `buyer@gmail.com` | `Buyer@123` | **Priya Sundaram (Chennai)** — Catalog browsing, Checkout, 7-Stage Tracking, 5-Star Reviews |
| 🛒 **Active Buyer** | `arun@gmail.com` | `Buyer@123` | **Arun Kumar (Bengaluru)** |

---

## 🚀 5. How to Run Locally

### Quick One-Click Startup (Windows)
Double-click `start-dev.bat` in the root folder.

### Manual Command Line Startup

1. **Start Backend Server**:
   ```bash
   cd backend
   node src/server.js
   ```
   *Runs at `http://localhost:5000`*

2. **Start Frontend Client**:
   ```bash
   cd frontend
   npm run dev
   ```
   *Runs at `http://localhost:5173`*

3. **Run Automated Integration Tests**:
   ```bash
   cd backend
   node test_integration.js
   ```

---

## 🚚 6. The 7-Stage Rural Delivery Process

```
[Stage 1: Order Placed]
       ↓
[Stage 2: Payment Confirmed (Simulated Gateway)]
       ↓
[Stage 3: Producer Notified in Village]
       ↓
[Stage 4: Product Packed (Eco-Packaging)]
       ↓
[Stage 5: Picked Up by Rural Coop Express]
       ↓
[Stage 6: Out for Delivery in Destination City]
       ↓
[Stage 7: Delivered to Doorstep] → Unlocks 5-Star Review & Releases 95% Bank Wire Payout
```

---

## 📜 7. Academic Verification & Standards
- Clean Separation of Concerns (MVC backend architecture, Component/Page frontend hierarchy).
- Relational schema enforcing referential integrity with foreign key cascades.
- In-memory SQLite promise wrapper handling multi-user concurrency and parameterized queries.
- Defensive validation preventing middleman rate tampering and unverified reviews.
