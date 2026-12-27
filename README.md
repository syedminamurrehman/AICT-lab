<div align="center">

# CampusTrack

**Campus Commute & Meal Expense Tracker**

Track your spending. Manage your campus life.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)
![C](https://img.shields.io/badge/C-GCC-A8B9CC?logo=c&logoColor=black)

*AICT Lab Project · CSIT-3101*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Using the App](#using-the-app)
- [C Companion: Budget Helper](#c-companion-budget-helper)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Limitations and Roadmap](#limitations-and-roadmap)
- [Academic Information](#academic-information)

## Overview

Small daily costs such as rides, lunches and printouts add up quickly. **CampusTrack** helps university students record these expenses, set daily and weekly budgets, and see where their money goes.

The project has two parts:

1. **A web app** built with Next.js and Supabase.
2. **A standalone C program** for quick budget calculations from the command line.

## Features

| Feature | What it does |
|---|---|
| **Dashboard** | Shows total spending, budget limits, remaining balance and budget status |
| **Daily and weekly budgets** | Set and update spending limits |
| **Expense management** | Add, view and delete expenses |
| **Category breakdown** | Compare spending across Commute, Meals, Printing, Stationery and Other |
| **CSV export** | Download recorded expenses for offline use |
| **Budgeting guide** | Practical advice on managing campus expenses |
| **C companion** | Calculates totals, remaining balance and budget status offline |

## Architecture

```mermaid
flowchart LR
    U([Student]) --> W[Next.js web app]
    W <-->|Supabase JS SDK| D[(Supabase PostgreSQL)]
    W --> E[/CSV export/]
    U --> C[C budget helper<br/>command line]
```

The C program runs independently and does not connect to the database.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 |
| UI library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Supabase PostgreSQL |
| Database client | Supabase JavaScript SDK |
| Companion program | C (compiled with GCC) |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.9 or later, with npm
- [Git](https://git-scm.com/)
- [GCC](https://gcc.gnu.org/) (for the C companion)
- A [Supabase](https://supabase.com/) account

### 1. Clone the repository

```bash
git clone https://github.com/syedminamurrehman/AICT-lab
cd aictlab
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

1. Create a Supabase project.
2. Open the **SQL Editor**.
3. Run the statements in `sql/schema.sql`.
4. Confirm that the `campus_budgets` and `daily_expenses` tables exist.
5. Make sure the app has permission to access them. Newer Supabase projects may not expose new tables to the API automatically. If `schema.sql` does not already grant access, run:

```sql
grant select, insert, update on public.campus_budgets to anon;
grant select, insert, delete on public.daily_expenses to anon;
grant usage, select on sequence
  public.campus_budgets_id_seq,
  public.daily_expenses_id_seq
to anon;
```

If Row Level Security (RLS) is enabled on the tables, you also need policies that allow these actions.

> [!WARNING]
> The app has no sign-in. These permissions let anyone with access to your deployment read and change its records, so do not store sensitive information.

### 4. Configure environment variables

Copy the example file:

```bash
cp .env.local.example .env.local
```

Then add your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

> [!IMPORTANT]
> Never commit `.env.local`. Variables beginning with `NEXT_PUBLIC_` are visible in the browser, so never put a `service_role` or other secret key in them.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To test a production build locally:

```bash
npm run build
npm run start
```

## Using the App

1. **Set your budget:** enter a daily or weekly spending limit.
2. **Log expenses:** choose a category, enter the amount in PKR and add an optional note.
3. **Check your status:** review your spending and remaining balance on the dashboard.
4. **Export your records:** download them as a CSV file.

| Route | Page |
|---|---|
| `/` | Expense dashboard |
| `/guide` | Campus budgeting guide |

## C Companion: Budget Helper

A command-line program located at `c-companion/budget_helper.c`.

It:

- accepts a numeric student ID and a daily budget;
- takes expenses one by one, or a total amount directly;
- calculates total spending and the remaining balance;
- reports whether you are within or over budget;
- converts the student ID and the integer part of the total spending to binary and octal;
- prints a formatted budget summary.

### Compile and run

```bash
cd c-companion
gcc budget_helper.c -o budget_helper
```

**Windows (PowerShell):**

```powershell
.\budget_helper.exe
```

**Linux / macOS:**

```bash
./budget_helper
```

## Database Design

Each expense can optionally be linked to a budget through `budget_id`.

### `campus_budgets`

| Column | Type | Description |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `period_type` | `TEXT` | Daily or weekly |
| `cap_pkr` | `NUMERIC(10,2)` | Budget limit in PKR |
| `effective_date` | `DATE` | Date from which the budget applies |
| `created_at` | `TIMESTAMPTZ` | Record creation time |

### `daily_expenses`

| Column | Type | Description |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `budget_id` | `BIGINT` | Optional reference to `campus_budgets` |
| `category` | `TEXT` | Expense category |
| `amount_pkr` | `NUMERIC(10,2)` | Amount in PKR |
| `note` | `TEXT` | Optional description |
| `expense_date` | `DATE` | Date of expenditure |
| `created_at` | `TIMESTAMPTZ` | Record creation time |

## Project Structure

```text
aictlab/
├── app/
│   ├── guide/
│   │   └── page.tsx          # Budgeting guide page
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/
│   └── dashboard/
│       └── dashboard.tsx     # Dashboard component
├── lib/
│   └── supabase.ts           # Supabase client
├── types/
│   └── database.ts           # Database types
├── sql/
│   └── schema.sql            # Table definitions
├── c-companion/
│   ├── budget_helper.c       # C budget calculator
│   └── README.md
├── public/                   # Static assets
├── .env.local.example        # Environment variable template
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Deployment

CampusTrack can be deployed with [Vercel](https://vercel.com/):

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables.
4. Deploy the application.
5. Open the deployed URL and add a test expense to check the database connection.

If you change these variables later, redeploy so the new values take effect.

## Troubleshooting

| Problem | What to try |
|---|---|
| Supabase URL or key is missing | Check `.env.local`, then restart the development server |
| `permission denied for table` or `sequence` | Run the grant statements in [Set up the database](#3-set-up-the-database) |
| Records are empty or inserts are blocked | Check your Row Level Security policies |
| A table cannot be found | Run `sql/schema.sql` in the correct Supabase project |
| `gcc` is not recognised | Install GCC (for example, through MinGW-w64 on Windows) and add it to your `PATH` |

## Limitations and Roadmap

**Current limitation:** there are no user accounts, so everyone using the same deployment shares the same data.

**Planned improvements:**

- [ ] Authentication and individual student accounts
- [ ] Monthly spending analytics
- [ ] Filtering by date and category
- [ ] Visual spending trends
- [ ] Downloadable PDF reports

## Academic Information

| Field | Details |
|---|---|
| Project | Campus Commute & Meal Expense Tracker |
| Course | AICT Lab |
| CMS-ID | 1818-2026 |
| Name | Syed Minam Ur Rehman|
| Course code | CSIT-3101 |
| Project type | Web application + C programming |
| Database | Supabase PostgreSQL |
| Currency | Pakistani Rupee (PKR) |

## License

This project was developed for academic purposes as part of the AICT Lab coursework.
