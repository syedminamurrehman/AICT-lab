
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Download,
  LayoutDashboard,
  Plus,
  ReceiptText,
  Settings2,
  Trash2,
  Wallet,
  BookOpen,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";

import {
  addExpense,
  deleteExpense,
  getActiveBudget,
  getExpenses,
  saveBudget,
} from "@/lib/supabase";

import type {
  BudgetPeriod,
  DailyExpense,
  ExpenseCategory,
} from "@/types/database";

const categories: ExpenseCategory[] = [
  "Commute",
  "Meals",
  "Printing",
  "Stationery",
  "Other",
];

const categoryColors: Record<ExpenseCategory, string> = {
  Commute: "bg-blue-500",
  Meals: "bg-emerald-500",
  Printing: "bg-amber-500",
  Stationery: "bg-violet-500",
  Other: "bg-slate-400",
};

function getKarachiDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getWeekStart(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1, day));
  const weekday = result.getUTCDay();

  result.setUTCDate(
    result.getUTCDate() - (weekday === 0 ? 6 : weekday - 1)
  );

  return result.toISOString().slice(0, 10);
}

function formatPKR(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 2,
  }).format(amount);
}

function escapeCSV(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export default function Dashboard() {
  const [expenses, setExpenses] = useState<DailyExpense[]>([]);
  const [budgetCap, setBudgetCap] = useState(0);
  const [budgetInput, setBudgetInput] = useState("");
  const [period, setPeriod] = useState<BudgetPeriod>("daily");

  const [category, setCategory] = useState<ExpenseCategory>("Commute");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [today, setToday] = useState("");
const [expenseDate, setExpenseDate] = useState("");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingExpense, setSavingExpense] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
const weekStart = today ? getWeekStart(today) : "";

  // Load expenses from Supabase.
  useEffect(() => {
    let active = true;

    async function loadExpenses() {
      try {
        setLoading(true);
        setError("");

        const data = await getExpenses();

        if (active) {
          setExpenses(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load expenses."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadExpenses();

    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
  const currentDate = getKarachiDate();

  setToday(currentDate);
  setExpenseDate(currentDate);
}, []);

  // Load the applicable budget whenever the period changes.
  useEffect(() => {
    let active = true;
    if (!today) {
  return () => {
    active = false;
  };
}

    async function loadBudget() {
      try {
        setError("");

        const budget = await getActiveBudget(period, today);

        if (active) {
          setBudgetCap(budget?.cap_pkr ?? 0);
          setBudgetInput(
            budget ? String(budget.cap_pkr) : ""
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load budget."
          );
        }
      }
    }

    loadBudget();

    return () => {
      active = false;
    };
  }, [period, today]);

  // Calculate expenses for the selected budget period.
  const periodExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      if (period === "daily") {
        return expense.expense_date === today;
      }

      return (
        expense.expense_date >= weekStart &&
        expense.expense_date <= today
      );
    });
  }, [expenses, period, today, weekStart]);

  const totalSpent = useMemo(
    () =>
      periodExpenses.reduce(
        (total, expense) => total + expense.amount_pkr,
        0
      ),
    [periodExpenses]
  );

  const remaining = budgetCap - totalSpent;
  const isOverBudget = remaining < 0;

  const progress =
    budgetCap > 0
      ? Math.min((totalSpent / budgetCap) * 100, 100)
      : 0;

  const categoryBreakdown = useMemo(() => {
    return categories.map((item) => {
      const matchingExpenses = periodExpenses.filter(
        (expense) => expense.category === item
      );

      return {
        category: item,
        total: matchingExpenses.reduce(
          (sum, expense) => sum + expense.amount_pkr,
          0
        ),
        count: matchingExpenses.length,
      };
    });
  }, [periodExpenses]);

  async function handleAddExpense(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid expense amount greater than zero.");
      return;
    }

    try {
      setSavingExpense(true);
      setError("");
      setSuccess("");

      const newExpense = await addExpense({
        category,
        amount_pkr: parsedAmount,
        note,
        expense_date: expenseDate,
        period_type: period,
      });

      setExpenses((current) => [newExpense, ...current]);

      setAmount("");
      setNote("");

      setSuccess("Expense saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save expense."
      );
    } finally {
      setSavingExpense(false);
    }
  }

  async function handleBudgetUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const parsedBudget = Number(budgetInput);

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setError("Enter a valid budget greater than zero.");
      return;
    }

    try {
      setSavingBudget(true);
      setError("");
      setSuccess("");

      const budget = await saveBudget(
        period,
        parsedBudget,
        today
      );

      setBudgetCap(budget.cap_pkr);
      setBudgetInput(String(budget.cap_pkr));

      setSuccess("Budget updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update budget."
      );
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleDeleteExpense(id: number) {
    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteExpense(id);

      setExpenses((current) =>
        current.filter((expense) => expense.id !== id)
      );

      setSuccess("Expense deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete expense."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function handleExportCSV() {
    if (expenses.length === 0) {
      setError("There are no expenses to export.");
      return;
    }

    const headers = [
      "ID",
      "Budget ID",
      "Category",
      "Amount (PKR)",
      "Note",
      "Expense Date",
      "Created At",
    ];

    const rows = expenses.map((expense) => [
      expense.id,
      expense.budget_id ?? "",
      expense.category,
      expense.amount_pkr,
      expense.note ?? "",
      expense.expense_date,
      expense.created_at,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `campus-expenses-${today}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    setSuccess("CSV exported successfully.");
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:hidden">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Campus<span className="text-blue-600">Track</span>
        </Link>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 hover:bg-slate-100"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center border-b border-slate-100 px-7">
            <Link href="/" className="text-xl font-bold tracking-tight">
              Campus<span className="text-blue-600">Track</span>
            </Link>
          </div>

          <div className="px-5 py-7">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Workspace
            </p>

            <nav className="space-y-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-3 text-sm font-semibold text-blue-700"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>

              <Link
                href="/guide"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <BookOpen size={18} />
                Budgeting guide
              </Link>
            </nav>
          </div>

          <div className="mt-auto border-t border-slate-100 p-5">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-500">
                <Settings2 size={15} />
                <span className="text-xs font-medium">Project</span>
              </div>
              <p className="text-sm font-semibold">AICT Lab Project</p>
              <p className="mt-1 text-xs text-slate-500">CSIT-3101</p>
            </div>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          />
        )}

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <header className="hidden h-20 items-center justify-between border-b border-slate-200 bg-white px-8 lg:flex xl:px-12">
            <div>
              <p className="text-sm font-semibold">
                Campus expense tracker
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Manage your university spending
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                S
              </div>
              <div>
                <p className="text-sm font-semibold">Student</p>
                <p className="text-xs text-slate-500">
                  Personal account
                </p>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
            {/* Page heading */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-medium text-blue-600">
                  Overview
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Your campus finances
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Keep track of your university expenses.
                </p>
              </div>

              <button
                onClick={handleExportCSV}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={16} />
                Export CSV
              </button>
            </section>

            {/* Notifications */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
                <button
                  onClick={() => setError("")}
                  className="ml-3 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                {success}
                <button
                  onClick={() => setSuccess("")}
                  className="ml-3 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {loading && (
              <p className="text-sm text-slate-500">
                Loading your expenses from the database...
              </p>
            )}

            {/* Summary cards */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                title={period === "daily" ? "Total spent today" : "Total spent this week"}
                amount={totalSpent}
                icon={<ReceiptText size={19} />}
                description="Recorded expenses"
                accent="blue"
              />

              <SummaryCard
                title="Budget cap"
                amount={budgetCap}
                icon={<Wallet size={19} />}
                description={`${period === "daily" ? "Daily" : "Weekly"} budget`}
                accent="violet"
              />

              <SummaryCard
                title="Remaining balance"
                amount={Math.abs(remaining)}
                icon={
                  remaining >= 0 ? (
                    <ArrowDownRight size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )
                }
                description={
                  remaining >= 0 ? "Available to spend" : "Amount exceeded"
                }
                accent={remaining >= 0 ? "emerald" : "red"}
                prefix={remaining < 0 ? "-" : ""}
              />

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Budget status
                </p>
                <div className="mt-5 flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isOverBudget ? "bg-red-500" : "bg-emerald-500"
                    }`}
                  />
                  <span
                    className={`text-lg font-bold ${
                      isOverBudget ? "text-red-600" : "text-emerald-600"
                    }`}
                  >
                    {isOverBudget ? "Over Budget" : "On Track"}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  {budgetCap > 0 ? `${(totalSpent / budgetCap * 100).toFixed(0)}% of budget utilized` : "No budget configured"}
                </p>
              </div>
            </section>

            {/* Budget progress and updater */}
            <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold tracking-tight">
                      Budget overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your spending against your budget cap
                    </p>
                  </div>

                  <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-600">
                    {period}
                  </span>
                </div>

                <div className="mt-8 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-3xl font-bold tracking-tight">
                      Rs. {formatPKR(totalSpent)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {period === "daily" ? "Total spent today" : "Total spent this week"}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-slate-500">
                    of Rs. {formatPKR(budgetCap)}
                  </p>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOverBudget ? "bg-red-500" : "bg-blue-600"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-xs text-slate-500">
                  <span>0%</span>
                  <span>{progress.toFixed(1)}% used</span>
                  <span>100%</span>
                </div>

                <div className="mt-7 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">
                      {remaining >= 0 ? "Available balance" : "Exceeded by"}
                    </span>
                    <span
                      className={`font-bold ${
                        isOverBudget ? "text-red-600" : "text-emerald-600"
                      }`}
                    >
                      Rs. {formatPKR(Math.abs(remaining))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Settings2 size={18} className="text-slate-500" />
                  <h2 className="font-semibold tracking-tight">
                    Update budget
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Set a spending limit for your campus expenses.
                </p>

                <form onSubmit={handleBudgetUpdate} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Budget period
                    </label>
                    <div className="relative">
                      <select
                        value={period}
                        onChange={(event) =>
                          setPeriod(event.target.value as BudgetPeriod)
                        }
                        className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-10 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Budget cap (PKR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-sm text-slate-400">
                        Rs.
                      </span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        value={budgetInput}
                        onChange={(event) => setBudgetInput(event.target.value)}
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingBudget}
                    className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingBudget ? "Saving..." : "Save budget"}
                  </button>
                </form>
              </div>
            </section>

            {/* Expense entry and category breakdown */}
            <section className="grid gap-5 xl:grid-cols-[1fr_1.15fr]">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Plus size={18} className="text-blue-600" />
                  <h2 className="font-semibold tracking-tight">
                    Add an expense
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Record a new university expense.
                </p>

                <form onSubmit={handleAddExpense} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(event) =>
                        setCategory(event.target.value as ExpenseCategory)
                      }
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Amount (PKR)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="Enter amount"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={expenseDate}
                        onChange={(event) => setExpenseDate(event.target.value)}
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                      <CalendarDays
                        size={16}
                        className="pointer-events-none absolute right-3 top-3 text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Note <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="e.g. Lunch at campus"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingExpense}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus size={17} />
                    {savingExpense ? "Saving..." : "Add expense"}
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-semibold tracking-tight">
                  Category breakdown
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Spending distribution for {period === "daily" ? "today" : "this week"}.
                </p>

                <div className="mt-6 space-y-5">
                  {categoryBreakdown.map((item) => {
                    const percentage =
                      totalSpent > 0
                        ? (item.total / totalSpent) * 100
                        : 0;

                    return (
                      <div key={item.category}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${categoryColors[item.category]}`} />
                            <span className="text-sm font-medium">
                              {item.category}
                            </span>
                            <span className="text-xs text-slate-400">
                              {item.count} {item.count === 1 ? "entry" : "entries"}
                            </span>
                          </div>
                          <span className="text-sm font-semibold">
                            Rs. {formatPKR(item.total)}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${categoryColors[item.category]}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Recent expenses */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold tracking-tight">
                    Recent expenses
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your recorded expense history.
                  </p>
                </div>

                <span className="w-fit rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {expenses.length} records
                </span>
              </div>

              {expenses.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold text-slate-500">
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Amount</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.slice(0, 8).map((expense) => (
                        <tr key={expense.id} className="transition hover:bg-slate-50/70">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${categoryColors[expense.category]}`} />
                              <span className="text-sm font-medium">
                                {expense.category}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {expense.note || "—"}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {expense.expense_date}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-semibold">
                            Rs. {formatPKR(expense.amount_pkr)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDeleteExpense(expense.id)}
                              disabled={deletingId === expense.id}
                              aria-label={`Delete ${expense.category} expense`}
                              className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    {loading ? "Loading expenses..." : "No expenses recorded."}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add your first expense using the form above.
                  </p>
                </div>
              )}

              <div className="border-t border-slate-100 px-6 py-4">
                <p className="text-xs text-slate-400">
                  Showing the latest 8 expenses. Data is stored in Supabase PostgreSQL.
                </p>
              </div>
            </section>

            <footer className="pb-4 text-center text-xs text-slate-400">
              CampusTrack · AICT Lab Project · CSIT-3101
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  amount,
  icon,
  description,
  accent,
  prefix = "",
}: {
  title: string;
  amount: number;
  icon: React.ReactNode;
  description: string;
  accent: "blue" | "violet" | "emerald" | "red";
  prefix?: string;
}) {
  const accents = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2 ${accents[accent]}`}>
          {icon}
        </div>
      </div>
      <p className="mt-5 text-2xl font-bold tracking-tight">
        Rs. {prefix}{formatPKR(amount)}
      </p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}
