# Silverstone Internet Banking Application

A production-grade, full-stack internet banking platform built with **Spring Boot 3** (backend) and **React 19 + Vite** (frontend). Silverstone simulates a complete digital banking experience including account management, loans, cards, insurance, SIP investments, travel booking, scheduled payments, and an administrative control panel.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Project Structure](#2-project-structure)
3. [Prerequisites](#3-prerequisites)
4. [Step 1 — Database Setup](#4-step-1--database-setup)
5. [Step 2 — Backend Configuration](#5-step-2--backend-configuration)
6. [Step 3 — Run the Backend](#6-step-3--run-the-backend)
7. [Step 4 — Seed Demo Data](#7-step-4--seed-demo-data)
8. [Step 5 — Run the Frontend](#8-step-5--run-the-frontend)
9. [How to Log In (OTP Flow)](#9-how-to-log-in-otp-flow)
10. [Demo Credentials Reference](#10-demo-credentials-reference)
11. [API Documentation (Swagger)](#11-api-documentation-swagger)
12. [Creating an Admin Account](#12-creating-an-admin-account)
13. [Running Tests](#13-running-tests)
14. [Areas of Improvement](#14-areas-of-improvement)
15. [Troubleshooting](#15-troubleshooting)
16. [Project Summary](#16-project-summary)

---

## 1. Architecture Overview

```
InternetBankingApplication/
├── client/                         # React 19 + Vite SPA frontend
│   └── src/
│       ├── pages/                  # 50+ feature pages
│       ├── components/             # Shared UI components
│       └── services/               # Axios API client layer
└── server/
    └── Silverstone/                # Spring Boot 3 backend
        ├── src/main/java/          # Application source code
        │   ├── Controllers/        # 16 REST controllers
        │   ├── Services/           # Service interfaces + implementations
        │   ├── Entities/           # JPA entity models
        │   ├── DTOs/               # Request / response data objects
        │   ├── Repositories/       # Spring Data JPA repositories
        │   ├── Security/           # Spring Security configuration
        │   ├── Config/             # App config, data seeders
        │   └── Enums/              # Application enumerations
        └── src/test/java/          # 174 controller unit tests
```

**Technology Stack**

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, React Router v6, Axios, Recharts, Framer Motion, jsPDF |
| Backend | Spring Boot 3.2.5, Java 17, Maven |
| Database | MySQL 8.0 (production), H2 in-memory (tests) |
| Security | Spring Security (stateless, JWT-ready — currently `permitAll`) |
| API Docs | Springdoc OpenAPI 3 / Swagger UI |
| Email / OTP | Spring Mail (Gmail SMTP) |
| Market Data | Alpha Vantage REST API |

---

## 2. Project Structure

```
InternetBankingApplication/
│
├── .gitignore                          # Root gitignore (node_modules, dist, .env, *.bak, target)
├── README.md                           # This file
│
├── client/                             # ── FRONTEND ──────────────────────────────────────────
│   ├── index.html                      # Vite HTML entry point
│   ├── vite.config.js                  # Vite configuration
│   ├── package.json                    # npm dependencies and scripts
│   ├── eslint.config.js                # ESLint configuration
│   └── src/
│       ├── main.jsx                    # React app bootstrap
│       ├── App.jsx                     # Root component + router
│       ├── App.css / index.css         # Global styles
│       ├── assets/                     # Static images and icons
│       ├── components/                 # Reusable UI components
│       ├── context/                    # React context (auth state, user session)
│       ├── data/                       # Static reference data
│       ├── pages/                      # Page-level route components (50+ pages)
│       │   ├── Login.jsx               # OTP-based login
│       │   ├── Register.jsx            # Customer registration
│       │   ├── Dashboard.jsx           # Customer dashboard
│       │   ├── Accounts.jsx            # Account management
│       │   ├── Transfer.jsx            # Fund transfer
│       │   ├── Loans.jsx               # Loan application
│       │   ├── Cards.jsx               # Card management
│       │   ├── Insurance.jsx           # Insurance products
│       │   ├── SIP.jsx                 # Systematic investment plans
│       │   ├── Investments.jsx         # Stock/ETF/crypto portfolio
│       │   ├── Travel.jsx              # Travel packages
│       │   ├── Rewards.jsx             # Loyalty rewards
│       │   ├── Deposits.jsx            # Fixed deposits
│       │   ├── FixedDeposits.jsx       # Fixed deposit management
│       │   ├── Payees.jsx              # Beneficiary management
│       │   ├── Payments.jsx            # Bill payments / scheduled payments
│       │   ├── Profile.jsx             # Customer profile / KYC
│       │   ├── ForgotPassword.jsx      # Password reset
│       │   ├── AdminDashboard.jsx      # Admin overview
│       │   ├── AdminAccounts.jsx       # Account approval workflow
│       │   ├── AdminCustomers.jsx      # Customer overview
│       │   ├── AdminFraud.jsx          # Fraud alert management
│       │   ├── AdminAudit.jsx          # Audit log viewer
│       │   └── ...                     # Landing, About, Legal pages
│       ├── services/
│       │   └── api.js                  # Axios API client (base URL: http://localhost:8080)
│       └── utils/                      # Utility/helper functions
│
└── server/
    └── Silverstone/                    # ── BACKEND ───────────────────────────────────────────
        ├── mvnw / mvnw.cmd             # Maven wrapper scripts (no Maven install needed)
        ├── pom.xml                     # Maven project descriptor + dependencies
        ├── .mvn/wrapper/
        │   └── maven-wrapper.properties # Downloads Maven 3.9.14 automatically on first run
        └── src/
            ├── main/
            │   ├── java/com/InternetBankingApplication/Silverstone/
            │   │   ├── SilverstoneApplication.java     # Spring Boot entry point
            │   │   ├── Controllers/                    # 16 REST controllers
            │   │   │   ├── AuthController.java         # /api/auth
            │   │   │   ├── CustomerController.java     # /api/customers
            │   │   │   ├── AccountController.java      # /api/accounts
            │   │   │   ├── LoanController.java         # /api/loans
            │   │   │   ├── CardController.java         # /api/cards
            │   │   │   ├── InsuranceController.java    # /api/insurance
            │   │   │   ├── SipController.java          # /api/sip
            │   │   │   ├── TravelController.java       # /api/travel
            │   │   │   ├── RewardController.java       # /api/rewards
            │   │   │   ├── BeneficiaryController.java  # /api/beneficiaries
            │   │   │   ├── NomineeController.java      # /api/nominees
            │   │   │   ├── DepositController.java      # /api/deposits
            │   │   │   ├── InvestmentController.java   # /api/investments
            │   │   │   ├── ScheduledPaymentController.java # /api/payments
            │   │   │   ├── AdminController.java        # /api/admin
            │   │   │   └── DevController.java          # /api/dev (seed utilities)
            │   │   ├── Services/                       # Service interfaces
            │   │   ├── ServiceImplementation/          # Service implementations
            │   │   ├── Entities/                       # JPA entities (Customer, Account, Loan …)
            │   │   ├── DTOs/                           # ~70 request/response DTOs
            │   │   ├── Repositories/                   # Spring Data JPA repositories
            │   │   ├── Enums/                          # All application enums
            │   │   ├── Security/                       # Spring Security config
            │   │   ├── Config/
            │   │   │   └── DemoDataSeeder.java         # Seeds 6 demo users on first startup
            │   │   └── Util/                           # Helper utilities
            │   └── resources/
            │       └── application.properties          # DB, mail, and API key configuration
            └── test/
                ├── java/.../Controllers/               # 16 test classes (174 tests total)
                └── resources/
                    └── application.properties          # H2 in-memory DB config for tests
```

### Key Configuration Files

| File | Purpose | Must Edit Before Running? |
|---|---|---|
| `server/Silverstone/src/main/resources/application.properties` | DB URL, credentials, mail, Alpha Vantage key | **Yes — update MySQL username and password** |
| `client/package.json` | Frontend dependencies | No |
| `server/Silverstone/pom.xml` | Backend dependencies | No |
| `server/Silverstone/.mvn/wrapper/maven-wrapper.properties` | Specifies Maven version to auto-download | No |

---

## 3. Prerequisites

Ensure the following tools are installed before proceeding and cloning the repository:

| Tool | Minimum Version | Install Reference |
|---|---|---|
| Java (JDK) | 17 | https://adoptium.net |
| Maven | 3.8+ | Included via `mvnw` wrapper — no manual install needed |
| MySQL | 8.0 | https://dev.mysql.com/downloads |
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | Bundled with Node.js |
| Git | Any | https://git-scm.com |

> **Verify Java:** Run `java -version` — the output must show version `17` or higher.

---

## 4. Step 1 — Database Setup

### 4.1 Start MySQL

Start your MySQL server and connect as a user with `CREATE DATABASE` privileges.

### 4.2 Create the Application Database

```sql
CREATE DATABASE InternetBankingDB
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

> You can use any MySQL client: MySQL Workbench, DBeaver, HeidiSQL, or the CLI (`mysql -u root -p`).

---

## 5. Step 2 — Backend Configuration

Open the following file in a text editor:

```
server/Silverstone/src/main/resources/application.properties
```

The file is already committed with working demo credentials for email and market data. **The only value you must change is your local MySQL password.**

```properties
# ── Database — UPDATE THESE to match your local MySQL ─────────────────────────
spring.datasource.url=jdbc:mysql://localhost:3306/InternetBankingDB
spring.datasource.username=root                    # ← change if different
spring.datasource.password=YOUR_MYSQL_PASSWORD     # ← change to your MySQL password

# ── Mail (Gmail SMTP) — Pre-configured, works out of the box ──────────────────
# OTP emails will be sent from the project's demo Gmail account.
# You do NOT need to change these unless you want to use your own Gmail.
spring.mail.username=bank.silverstone@gmail.com    # ← pre-configured demo account
spring.mail.password=<app-password-in-file>        # ← pre-configured

# ── Alpha Vantage — Pre-configured, works out of the box ──────────────────────
# Live market data for SIP and Investment modules.
# You do NOT need to change this unless the key is rate-limited.
alphavantage.api.key=<key-in-file>                 # ← pre-configured
```

### What you MUST change

| Property | Why |
|---|---|
| `spring.datasource.password` | Your local MySQL has a different root password than the project default |
| `spring.datasource.username` | Only if your MySQL user is not `root` |

### What is already working (no changes needed)

| Feature | Status |
|---|---|
| OTP email delivery | ✅ Pre-configured Gmail account — OTPs sent automatically |
| Market data (Alpha Vantage) | ✅ Pre-configured API key — live quotes work on startup |
| Demo data seeding | ✅ Runs automatically on first startup |

> **OTP also appears in the terminal:** Even if email is unavailable, every OTP is printed in the server console (see [Section 9](#9-how-to-log-in-otp-flow)). You can always log in this way.

---

## 6. Step 3 — Run the Backend

```bash
# Navigate to the backend project directory
cd server/Silverstone

# Windows (PowerShell or CMD)
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

The server starts on **`http://localhost:8080`**.

### What Happens on First Startup

The application performs the following automatically on the **first run** (when the database is empty):

| Step | What is Created |
|---|---|
| Schema | All tables are created by Hibernate (`ddl-auto=update`) |
| Catalog data | Card products, insurance products, travel offers, reward rules, biller catalog |
| Demo users | 6 demo customers (3 domestic, 3 international) with pre-funded accounts |

> Subsequent restarts detect existing data and skip the seeding step safely.

---

## 7. Step 4 — Seed Demo Data

Demo data is created **automatically** on first startup via `DemoDataSeeder.java`. No manual action is required.

After the server starts, examine the console output for a log block similar to:

```
[DemoDataSeeder] ══════════════════════════════════════════════════════════════
[DemoDataSeeder]  DEMO ACCOUNTS READY — Use these credentials to login:
[DemoDataSeeder]  ─────────────────────────── DOMESTIC USERS ──────────────────
[DemoDataSeeder]  Arjun Mehta  (India)     → userId: 1  password: demo123
[DemoDataSeeder]  Priya Sharma (India)     → userId: 2  password: demo123
[DemoDataSeeder]  Vikram Patel (India)     → userId: 3  password: demo123
[DemoDataSeeder]  ─────────────────────── INTERNATIONAL / NRI USERS ───────────
[DemoDataSeeder]  Ethan Clarke (UK)        → userId: 4  password: demo123
[DemoDataSeeder]  Sofia Reyes  (USA)       → userId: 5  password: demo123
[DemoDataSeeder]  Liang Wei    (Singapore) → userId: 6  password: demo123
[DemoDataSeeder]  ───────────────────────────── NOTE ──────────────────────────
[DemoDataSeeder]  LOGIN uses OTP — the OTP will appear HERE in this terminal.
[DemoDataSeeder]  POST /api/auth/login  → receives OTP → POST /api/auth/verify-otp
[DemoDataSeeder] ══════════════════════════════════════════════════════════════
```

> **Important:** The exact `userId` numbers are assigned by the database auto-increment. They may differ from the example above. **Always refer to the console log after startup** to get the correct userIds.

---

## 8. Step 5 — Run the Frontend

Open a **separate terminal window** (keep the backend terminal running):

```bash
# Navigate to the frontend directory
cd client

# Install dependencies (first time only)
npm install

# Start the development server
npm run dev
```

The React SPA starts on **`http://localhost:5173`**.

> The frontend expects the backend at `http://localhost:8080`. If you change the backend port, update the Axios base URL in the frontend source accordingly.

---

## 9. How to Log In (OTP Flow)

### Important: OTP is Shown in the Server Terminal

Silverstone uses an **OTP (One-Time Password)** based login. When you submit your credentials, an OTP is:

1. **Generated** by the server
2. **Emailed** to the registered email address (if Gmail SMTP is configured)
3. **Printed directly to the server terminal** where the backend is running

```
⚠  If you have not configured Gmail SMTP, you MUST use the OTP from the terminal.
   Look for a log line like: "OTP for userId 1: 847263"
```

### Login Steps (via Frontend)

1. Open `http://localhost:5173`
2. Enter the `userId` (from the DemoDataSeeder log) and password `demo123`
3. Click **Login** — the server will generate an OTP
4. **Switch to the backend terminal** and look for the OTP log line
5. Enter the OTP in the verification screen
6. You are now logged in

### Login Steps (via API / Swagger)

**Step 1 — Submit credentials:**
```bash
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "userId": 1,
  "password": "demo123"
}
```

**Step 2 — Look at the server terminal for the OTP printed in the logs.**

**Step 3 — Verify OTP:**
```bash
POST http://localhost:8080/api/auth/verify-otp
Content-Type: application/json

{
  "userId": 1,
  "otp": "847263"
}
```

---

## 10. Demo Credentials Reference

All demo accounts are seeded on first startup. Passwords are universally `demo123`.

### Domestic Users (India)

| Customer | Login userId | Password | Accounts | Balance |
|---|---|---|---|---|
| Arjun Mehta | See server log | `demo123` | Savings + Current | ₹1,50,000 + ₹75,000 |
| Priya Sharma | See server log | `demo123` | Savings | ₹80,000 |
| Vikram Patel | See server log | `demo123` | Savings + Current | ₹5,00,000 + ₹2,00,000 |

### International / NRI Users

| Customer | Country | Login userId | Password | Accounts | Balance |
|---|---|---|---|---|---|
| Ethan Clarke | United Kingdom | See server log | `demo123` | Savings | ₹3,00,000 |
| Sofia Reyes | United States | See server log | `demo123` | Savings + Current | ₹4,50,000 + ₹1,20,000 |
| Liang Wei | Singapore | See server log | `demo123` | Savings | ₹7,50,000 |

> **Note:** Account numbers are prefixed with `SB-DEMO-XXX` (savings), `CA-DEMO-XXX` (current). Use these in transfer/deposit/withdrawal API calls.

---

## 11. API Documentation (Swagger)

Once the backend is running, access the interactive API explorer:

| URL | Description |
|---|---|
| `http://localhost:8080/swagger-ui` | Interactive Swagger UI |
| `http://localhost:8080/api-docs` | Raw OpenAPI 3.0 JSON spec |

### API Endpoint Groups

| Controller | Base URL | Endpoints | Description |
|---|---|---|---|
| AuthController | `/api/auth` | Login, verify-OTP, forgot-password, resend-OTP | Authentication and OTP flows |
| CustomerController | `/api/customers` | Register, profile, update KYC | Customer management |
| AccountController | `/api/accounts` | Open, deposit, withdraw, transfer, statement | Account operations |
| LoanController | `/api/loans` | Catalog, apply, repay, schedule | Loan lifecycle |
| CardController | `/api/cards` | Products, apply, activate, block | Card management |
| InsuranceController | `/api/insurance` | Products, purchase, policies, claims | Insurance lifecycle |
| SipController | `/api/sip` | Create, pause, resume, execute, contributions | Investment plans |
| TravelController | `/api/travel` | Offers, book, cancel | Travel packages |
| RewardController | `/api/rewards` | Balance, history, catalog, redeem, earn | Loyalty rewards |
| BeneficiaryController | `/api/beneficiaries` | Add, list, update, delete payees | Transfer payee management |
| NomineeController | `/api/nominees` | Add, list, update, delete nominees | Nominee management |
| DepositController | `/api/deposits` | Create FD, list, get, withdraw | Fixed deposits |
| InvestmentController | `/api/investments` | Quote, buy, sell, portfolio | Stock/ETF/crypto investments |
| ScheduledPaymentController | `/api/payments` | Billers, pay bill, schedule, pause, resume | Bill payments |
| AdminController | `/api/admin` | Overview, customers, accounts, fraud alerts, audit logs | Admin panel |
| DevController | `/api/dev` | create-admin, create-customer | Dev/seed utilities (non-production) |

---

## 12. Creating an Admin Account

To access admin-protected features, create an admin account using the dev endpoint:

```bash
# Using curl
curl -X POST http://localhost:8080/api/dev/create-admin

# Using PowerShell
Invoke-RestMethod -Method POST -Uri http://localhost:8080/api/dev/create-admin
```

The response includes the admin `userId`. Use it to log in (same OTP flow) with password `admin123`.

> **Security note:** The `/api/dev` endpoints are intended for development and demo use only. Remove or secure them before deploying to a production environment.

---

## 13. Running Tests

The project includes **174 controller unit tests** covering all 16 REST controllers with happy-path, validation, and edge-case scenarios.

### Run All Tests

```bash
cd server/Silverstone

# Windows
.\mvnw.cmd test --no-transfer-progress

# macOS / Linux
./mvnw test --no-transfer-progress
```

Expected output:
```
Tests run: 174, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### Test Architecture

All tests use `@WebMvcTest` with MockMvc and Mockito — **no database or external services are required** to run the tests. H2 in-memory database is configured for the test scope automatically.

### Test Coverage by Controller

| Test Class | Tests | Scenarios Covered |
|---|---|---|
| `AuthControllerTest` | 12 | Login, OTP verify, resend, forgot-password, invalid credentials, empty body |
| `AccountControllerTest` | 12 | Open account, deposit, withdraw, transfer, statement, validation |
| `CustomerControllerTest` | 10 | Register, get profile, update, duplicate email/phone |
| `LoanControllerTest` | 12 | Catalog, apply, repay with correct fields, repayment schedule |
| `TravelControllerTest` | 12 | List offers, book with travel date, cancel, invalid offer |
| `RewardControllerTest` | 11 | Balance, history, catalog, redeem, earn points |
| `CardControllerTest` | 10 | Products, apply, activate, block, already-blocked edge case |
| `InsuranceControllerTest` | 11 | Products, purchase with term months, claims, risk assessment |
| `SipControllerTest` | 10 | Create with symbol, pause, resume, execute, contribute |
| `BeneficiaryControllerTest` | 10 | Add, list (empty), get, update, delete, not-found cases |
| `DepositControllerTest` | 12 | Create FD, negative/null validation, list, get, withdraw, wrong credentials |
| `InvestmentControllerTest` | 12 | Quote, buy ETF/stocks, missing fields, sell, portfolio, empty portfolio |
| `NomineeControllerTest` | 9 | Add, empty body validation, list, update, delete, not-found |
| `AdminControllerTest` | 12 | Overview, customer list/detail, approve/reject/suspend, fraud alerts, resolve, audit logs, fraud scan |
| `ScheduledPaymentControllerTest` | 18 | Billers, pay bill with validation, schedule, pause, resume, cancel, history, due-soon |
| `SilverstoneApplicationTests` | 1 | Application context loads successfully |
| **Total** | **174** | |

### Run a Specific Test Class

```bash
# Windows
.\mvnw.cmd test -Dtest="BeneficiaryControllerTest" --no-transfer-progress

# macOS / Linux
./mvnw test -Dtest="BeneficiaryControllerTest" --no-transfer-progress
```

---

## 14. Areas of Improvement

### Security (High Priority)

- **Add JWT Authentication:** All endpoints currently use `permitAll()`. For production, implement JWT using the `jjwt` library. Issue a signed token after OTP verification and require `Authorization: Bearer <token>` on all protected routes.
- **OTP hardening:** Enforce strict expiry (e.g., 5 minutes), single-use OTPs, and maximum retry limits with account lockout.
- **Rate limiting:** Apply request rate limiting on `/api/auth/**` endpoints to prevent brute-force attacks. Consider Spring Cloud Gateway or Bucket4j.
- **Remove dev endpoints:** The `/api/dev` controller creates admin and customer records without authentication. It must be removed or role-guarded before any production deployment.
- **HTTPS:** Configure SSL/TLS for all production traffic. Spring Boot supports `server.ssl.*` properties.

### Architecture (Medium Priority)

- **Global exception handler:** Add a `@RestControllerAdvice` class to handle `MethodArgumentNotValidException`, `RuntimeException`, and `EntityNotFoundException`. This provides consistent JSON error responses (currently unhandled validation triggers a 500).
- **Transactional safety:** Wrap transfer, withdrawal, and loan repayment operations with `@Transactional(rollbackOn = Exception.class)` to prevent partial updates on failure.
- **Pagination:** Endpoints that return lists (transactions, ledger, fraud alerts) should accept `page` and `size` parameters to avoid loading unlimited rows.
- **Service layer separation:** Some services mix business logic with repository queries. Consider a stricter layered approach.

### Features (Low Priority)

- **Push notifications:** Real-time event notifications (WebSocket or SSE) for login alerts, large transactions, and payment status changes.
- **Two-factor step-up:** Require additional OTP confirmation for high-value operations (transfers above a threshold, loan applications).
- **Market price caching:** Cache Alpha Vantage API responses in Redis (or Caffeine) to avoid rate limiting and reduce latency.
- **Admin UI for audit logs:** The `AdminController` returns full audit log data but there is no frontend page to display or filter it.

### Testing (Low Priority)

- **Integration tests:** Add `@SpringBootTest` integration tests using Testcontainers (MySQL) to test service + repository interactions end-to-end.
- **Coverage reporting:** Add the JaCoCo Maven plugin and run `./mvnw test jacoco:report` to generate HTML coverage reports at `target/site/jacoco/index.html`.
- **Contract testing:** Use Spring Cloud Contract or Pact to verify API contracts between the frontend and backend.
- **Frontend tests:** Add Vitest + React Testing Library unit tests for frontend components and services.

---

## 15. Troubleshooting

### Backend fails to start: `Access denied for user`

Your MySQL credentials in `application.properties` are incorrect. Verify the username and password by logging into MySQL directly:
```sql
mysql -u YOUR_USERNAME -p
```

### Backend fails to start: `Communications link failure`

MySQL is not running. Start the MySQL service:
```bash
# macOS (Homebrew)
brew services start mysql

# Windows (Services panel or)
net start MySQL80
```

### OTP is not arriving by email

The OTP is **always logged to the server terminal**. Look for a log line such as:
```
OTP for userId 1: 384729
```
If you want email delivery, verify that your Gmail App Password is correct and that 2-Step Verification is enabled on the Gmail account.

### Frontend shows `Network Error` or `CORS error`

- Confirm the backend is running at `http://localhost:8080`
- Check that no firewall is blocking port `8080`
- Confirm the CORS configuration in `SecurityConfig.java` permits `http://localhost:5173`

### Tests fail to compile: `cannot find symbol`

Ensure you are using JDK 17 or higher:
```bash
java -version
mvn -version
```

### `BUILD SUCCESS` but tests still reported as failures

Run with verbose output to see the full stack trace:
```bash
.\mvnw.cmd test -e 2>&1 | Select-String "FAIL|ERROR|at com\."
```

---

## 16. Project Summary

Silverstone is a comprehensive internet banking simulation platform exposing **80+ REST API endpoints** across **16 controllers** with a fully functional React SPA frontend. The platform covers:

| Module | Key Capabilities |
|---|---|
| **Authentication** | Multi-step OTP login, forgot-password, OTP resend |
| **Account Management** | Savings / Current accounts, deposit, withdrawal (PIN-authenticated), inter-account transfer |
| **Loans** | Product catalog, credit-score-aware application, EMI schedule, repayment tracking |
| **Cards** | Visa/Mastercard catalog, application, activation, block/unblock |
| **Insurance** | Term, health, and vehicle insurance; policy purchase, claims, risk assessment |
| **SIP & Investments** | SIP plans, live market quotes (Alpha Vantage), stock/ETF/crypto portfolio tracking |
| **Travel** | Curated travel packages, booking with travel date, cancellation management |
| **Rewards** | Points-based loyalty, tiered membership (Silver/Gold/Platinum/Black), catalog redemption |
| **Beneficiaries & Nominees** | Saved payees and nominee assignment per account |
| **Fixed Deposits** | FD booking, auto-renewal, early withdrawal with penalty |
| **Scheduled Payments** | Autopay setup, biller catalog (utilities, telecom, taxes), pause/resume/cancel |
| **Admin Control Panel** | Customer and account oversight, approval workflows, fraud alert management, audit log |
| **Demo Data** | 6 pre-seeded customers (3 domestic Indian, 3 international NRI: UK, USA, Singapore) |

The backend is built for extensibility — services are interface-based, DTOs are cleanly separated from entity models, and the security layer is ready to accept JWT tokens with minimal configuration change.


---

## Table of Contents
- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Backend Setup (Spring Boot)](#backend-setup)
- [Frontend Setup (React)](#frontend-setup)
- [First Login with Demo Data](#first-login-with-demo-data)
- [API Documentation (Swagger)](#api-documentation)
- [Running Tests](#running-tests)
- [Areas of Improvement](#areas-of-improvement)
- [Project Summary](#project-summary)

---

## Architecture Overview

```
InternetBankingApplication/
├── client/                     # React + Vite frontend
│   └── src/                    # React pages, components, services
└── server/
    └── Silverstone/            # Spring Boot backend
        ├── src/main/           # Application source
        └── src/test/           # 101 controller tests
```

**Tech Stack:**

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Recharts, Framer Motion |
| Backend | Spring Boot 3.2.5, Java 17, Maven |
| Database | MySQL 8 (production), H2 in-memory (tests) |
| Security | Spring Security (stateless, all public endpoints) |
| API Docs | Springdoc OpenAPI / Swagger UI |
| Email | Spring Mail (Gmail SMTP) |
| Market Data | Alpha Vantage API |

---

## Prerequisites

Make sure the following are installed:

| Tool | Minimum Version |
|---|---|
| Java (JDK) | 17 |
| Maven | 3.8+ (or use included `mvnw`) |
| MySQL | 8.0 |
| Node.js | 18+ |
| npm | 9+ |

---

## Backend Setup

### 1. Create the Database

Log into MySQL and run:

```sql
CREATE DATABASE InternetBankingDB;
```

### 2. Configure `application.properties`

Open `server/Silverstone/src/main/resources/application.properties` and update the following:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/InternetBankingDB
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.mail.username=YOUR_GMAIL_ADDRESS
spring.mail.password=YOUR_GMAIL_APP_PASSWORD

alphavantage.api.key=YOUR_ALPHA_VANTAGE_KEY
```

> **Mail Setup:** Generate a Gmail App Password at https://myaccount.google.com/apppasswords (requires 2-Step Verification).  
> **Alpha Vantage:** Get a free key at https://www.alphavantage.co/support/#api-key (used for SIP market prices).

### 3. Build and Run

```bash
cd server/Silverstone

# Windows
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

The server will start on `http://localhost:8080`.

On first startup, the application automatically:
- Creates all database tables (`spring.jpa.hibernate.ddl-auto=update`)
- Seeds catalog data: card products, insurance products, travel offers, reward rules, biller catalog
- Seeds 3 demo customer users with pre-funded accounts (see [First Login](#first-login-with-demo-data))

---

## Frontend Setup

```bash
cd client
npm install
npm run dev
```

The React application will start on `http://localhost:5173`.

Make sure the backend is running first. The frontend connects to `http://localhost:8080` by default.

---

## First Login with Demo Data

On first startup, the `DemoDataSeeder` creates 3 demo customers. **Look at the backend console logs** for the exact `userId` values:

```
[DemoDataSeeder]  DEMO ACCOUNTS READY — Use these credentials to login:
[DemoDataSeeder]  Arjun Mehta  → userId: 1  password: demo123
[DemoDataSeeder]  Priya Sharma → userId: 2  password: demo123
[DemoDataSeeder]  Vikram Patel → userId: 3  password: demo123
```

### Demo Account Summary

| Customer | Password | Savings Balance | Other Accounts |
|---|---|---|---|
| Arjun Mehta (userId shown in logs) | `demo123` | ₹1,50,000 | Current: ₹75,000 |
| Priya Sharma (userId shown in logs) | `demo123` | ₹80,000 | — |
| Vikram Patel (userId shown in logs) | `demo123` | ₹5,00,000 | NRE: ₹2,50,000 |

### Login via Frontend

1. Open `http://localhost:5173`
2. Enter the `userId` from the logs and password `demo123`
3. Complete OTP verification (OTP is sent to the email configured — or check logs if mail is not set up)

### Login via API

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "password": "demo123"}'
```

### Create an Admin Account

```bash
curl -X POST http://localhost:8080/api/dev/create-admin
```

Note the returned `userId` and log in with password `admin123`.

---

## API Documentation

Swagger UI is available at:  
**`http://localhost:8080/swagger-ui`**

OpenAPI JSON spec:  
**`http://localhost:8080/api-docs`**

### Key Endpoint Groups

| Group | Base URL | Description |
|---|---|---|
| Authentication | `/api/auth` | Login, OTP, forgot password |
| Customers | `/api/customers` | Registration, profile |
| Accounts | `/api/accounts` | Open, deposit, withdraw, transfer, statements |
| Loans | `/api/loans` | Products, apply, repay, schedule |
| Cards | `/api/cards` | Products, apply, activate, block |
| Insurance | `/api/insurance` | Products, purchase, policies, claims |
| SIP | `/api/sip` | Create, pause, execute, contributions |
| Travel | `/api/travel` | Offers, book, cancel |
| Rewards | `/api/rewards` | Points, history, catalog, redeem |
| Beneficiaries | `/api/beneficiaries` | Manage payees |
| Nominees | `/api/nominees` | Manage nominees |
| Fixed Deposits | `/api/deposits` | FD booking |
| Investments | `/api/investments` | Portfolio tracking |
| Payments | `/api/payments` | Scheduled payments |
| Admin | `/api/admin` | Dashboard, approvals, fraud alerts |
| Dev | `/api/dev` | Quick seed endpoints (non-production) |

---

## Running Tests

```bash
cd server/Silverstone

# Windows
.\mvnw.cmd test --no-transfer-progress

# macOS / Linux
./mvnw test --no-transfer-progress
```

**101 tests** across 9 controller test classes:

| Test Class | Tests | Coverage |
|---|---|---|
| `AuthControllerTest` | 12 | Login, OTP, forgot password flows |
| `AccountControllerTest` | 12 | Open, deposit, withdraw, transfer, statement |
| `CustomerControllerTest` | 10 | Registration, profile, validation |
| `LoanControllerTest` | 12 | Catalog, apply, repay, schedule |
| `TravelControllerTest` | 12 | Offers, book, cancel |
| `RewardControllerTest` | 11 | Points, history, catalog, redeem |
| `CardControllerTest` | 10 | Products, apply, activate, block |
| `InsuranceControllerTest` | 11 | Products, purchase, claims |
| `SipControllerTest` | 10 | Create, pause, execute, contributions |

Tests use `@WebMvcTest` with MockMvc and Mockito — no database required. H2 in-memory is configured for the test scope.

---

## Areas of Improvement

### Security
- **Authentication is currently stateless with no JWT/session token.** All endpoints use `permitAll()`. For production, add JWT (e.g., `jjwt` library) and require `Authorization: Bearer <token>` on protected routes.
- **Password transmission:** Passwords are sent in the request body as plain text in production calls. Consider implementing asymmetric encryption for login requests.
- **OTP TTL enforcement:** Ensure OTPs expire appropriately and are single-use.
- **Rate limiting:** Add `spring-boot-starter-security` rate limiting or use a gateway (e.g., Spring Cloud Gateway) to protect login, OTP, and forgot-password endpoints from brute-force attacks.

### Architecture
- **Global Exception Handler:** Add a `@ControllerAdvice` / `@RestControllerAdvice` that maps exceptions to structured JSON error responses with consistent HTTP status codes.
- **Validation errors:** Currently missing requests return `500` internally. A `MethodArgumentNotValidException` handler would return `400` with field-level error messages.
- **Transactional boundaries:** Transfer, withdrawal, and repayment operations should use `@Transactional` with proper rollback to avoid partial updates.

### Features
- **Notifications:** Email and SMS notifications on key events (login, large transactions, account status changes).
- **2FA:** Step-up verification for high-value operations (large transfers, loan applications, reward redemptions over a threshold).
- **Audit log UI:** The admin dashboard stores ledger events but there is no frontend UI for the audit log.
- **Market price caching:** Alpha Vantage API calls for SIP prices should be cached (e.g., Redis) to avoid rate limit issues.

### Testing
- **Integration tests:** Add `@SpringBootTest` integration tests with TestContainers (MySQL) for service + repository layer testing.
- **Coverage reports:** Run `./mvnw test jacoco:report` after adding JaCoCo plugin for coverage visualization.

---

## Project Summary

Silverstone is a comprehensive internet banking simulation platform with the following modules:

- **Authentication:** Multi-step login with OTP verification and forgot-password flow
- **Account Management:** Savings, Current, NRE accounts; deposits, withdrawals, and transfers with password confirmation
- **Loans:** Product catalog with credit scoring, EMI calculation, and repayment scheduling
- **Cards:** Debit and credit card catalog (Visa/Mastercard), applications, activation, and blocking
- **Insurance:** Term life, health, and vehicle insurance with claim filing and risk scoring
- **SIP (Investments):** Systematic investment plans for mutual funds, stocks, ETFs, and crypto
- **Travel:** Curated travel packages with booking, protection opt-in, and cancellation management
- **Rewards:** Points-based loyalty system with tiered membership, catalog redemption, and rules engine
- **Beneficiaries & Nominees:** Payee management and nominee assignment
- **Fixed Deposits:** FD booking and maturity tracking
- **Scheduled Payments:** Autopay management
- **Admin Dashboard:** Customer and account oversight, fraud alerts, and ledger event review

The frontend is a fully responsive React SPA with 50+ pages, routing, charts (Recharts), and PDF statement export (jsPDF).
