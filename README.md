# Axiora — AI-Native Business Operating System

Axiora is an AI-native Business Operating System designed to unify customers, finances, HR, projects, inventory, support, and automation in one workspace. It replaces fragmented business software by unifying core operations—CRM, Invoicing, HR, Projects, Inventory, Support, and Automation—into a single intelligent platform.

Unlike standard chatbots or isolated dashboards, Axiora embeds intelligence directly into daily workflows. The platform operates on live organizational data to provide executive insights, automate routine processes, and execute verified operational actions.

---

## Key Pillars

### 1. Unified Intelligence Layer
Axiora features a single, business-aware AI engine rather than separate isolated chatbots. The AI dynamically adapts its focus across nine operating modes:
- **General Mode**: Cross-functional visibility across all business data.
- **Executive Mode**: Strategic oversight, COO-level synthesis, and growth metrics.
- **Sales Mode**: CRM pipeline velocity, lead scoring, and proposal drafting.
- **Finance Mode**: Invoicing, receivables, cash flow analysis, and payment reminders.
- **Operations Mode**: Project milestones, Kanban task tracking, and delivery bottleneck detection.
- **Support Mode**: Customer success communications and inquiry resolution.
- **Analytics Mode**: Data trends, KPI forecasting, and anomaly detection.
- **HR Mode**: Employee directory, onboarding workflows, and team allocation.
- **Reception Mode**: Calendar availability and meeting coordination.

### 2. Governed Action Execution
Tool execution is strictly partitioned to guarantee data safety:
- **Read Tools**: Query live database records (revenue, CRM, tasks, calendar, inventory) automatically to ground AI answers in fact.
- **Write Tools**: Prepare structured proposals for high-consequence operations (email dispatches, lead creations, task assignments, calendar events, invoice status updates) that require explicit human verification and approval before execution.

### 3. Workflow Automation Engine
An event-driven execution system connected to an internal EventBus. Business events trigger automated rules without manual intervention:
- Automated payment reminders via Resend when invoices pass due dates.
- Automatic task creation in active project boards upon lead onboarding.
- Real-time platform notifications and security audit logs for all executed rules.

---

## Functional Modules

- **CRM & Pipeline**: Account management, lifetime value tracking, contact history, and lead scoring.
- **Invoicing & Billing**: Invoice creation, payment tracking, automated digital receipts, and overdue management.
- **Projects & Kanban**: Milestone tracking, task assignment, priority management, and status boards.
- **HR & Staff Management**: Team directory, role allocation, department organization, and onboarding status.
- **Calendar & Scheduling**: Meeting scheduling, agenda summary, and event coordination.
- **Inventory & Supply Chain**: Stock tracking, low-stock warnings, reorder thresholds, and SKU management.
- **Support Inbox**: Centralized message threads and customer communication channels.
- **Analytics & BI**: Metric dashboards, financial aggregations, and operational logs.
- **Audit & Security**: Comprehensive audit trails recording user and system actions for compliance.

---

## Technical Stack

- **Framework**: Next.js (App Router), React, TypeScript
- **Database**: PostgreSQL (Neon Serverless), Prisma ORM
- **AI Integration**: Google Gemini Flash via Vercel AI SDK
- **Email Engine**: Nodemailer with Resend API fallback
- **Authentication**: NextAuth.js
- **Styling**: Vanilla CSS design system with custom HSL tokens

---

## Getting Started

### Prerequisites
- Node.js 18.x or higher
- PostgreSQL database URL

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/axiora-app/axiora.git
   cd Axiora
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in a `.env` file:
   ```env
   DATABASE_URL="postgresql://user:password@host/neondb?sslmode=require"
   AUTH_SECRET="your-32-character-auth-secret"
   NEXTAUTH_SECRET="your-32-character-auth-secret"
   NEXTAUTH_URL="axiora io"
   GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key"
   RESEND_API_KEY="your-resend-api-key"
   ```

4. Push the database schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## License

Copyright Axiora. All rights reserved.
