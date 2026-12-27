
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  BudgetPeriod,
  CampusBudget,
  DailyExpense,
  Database,
  ExpenseCategory,
} from "@/types/database";

let supabase: SupabaseClient<Database> | null = null;

function getSupabase(): SupabaseClient<Database> {
  if (supabase) return supabase;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase environment variables are missing. Check your .env.local file."
    );
  }

  supabase = createClient<Database>(url, anonKey);
  return supabase;
}

function normalizeExpense(expense: DailyExpense): DailyExpense {
  return {
    ...expense,
    amount_pkr: Number(expense.amount_pkr),
  };
}

function normalizeBudget(budget: CampusBudget): CampusBudget {
  return {
    ...budget,
    cap_pkr: Number(budget.cap_pkr),
  };
}

export async function getExpenses(): Promise<DailyExpense[]> {
  const { data, error } = await getSupabase()
    .from("daily_expenses")
    .select("*")
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map(normalizeExpense);
}

export async function getActiveBudget(
  period: BudgetPeriod,
  date: string
): Promise<CampusBudget | null> {
  const { data, error } = await getSupabase()
    .from("campus_budgets")
    .select("*")
    .eq("period_type", period)
    .lte("effective_date", date)
    .order("effective_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  return data ? normalizeBudget(data) : null;
}

export async function saveBudget(
  period: BudgetPeriod,
  cap: number,
  effectiveDate: string
): Promise<CampusBudget> {
  if (!Number.isFinite(cap) || cap <= 0) {
    throw new Error("Budget cap must be greater than zero.");
  }

  const { data, error } = await getSupabase()
    .from("campus_budgets")
    .insert({
      period_type: period,
      cap_pkr: cap,
      effective_date: effectiveDate,
    })
    .select("*")
    .single();

  if (error) throw error;

  return normalizeBudget(data);
}

export async function addExpense(input: {
  category: ExpenseCategory;
  amount_pkr: number;
  note?: string;
  expense_date: string;
  period_type: BudgetPeriod;
}): Promise<DailyExpense> {
  if (
    !Number.isFinite(input.amount_pkr) ||
    input.amount_pkr <= 0
  ) {
    throw new Error("Expense amount must be greater than zero.");
  }

  const { data: budget, error: budgetError } = await getSupabase()
    .from("campus_budgets")
    .select("id")
    .eq("period_type", input.period_type)
    .lte("effective_date", input.expense_date)
    .order("effective_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (budgetError) throw budgetError;

  const { data, error } = await getSupabase()
    .from("daily_expenses")
    .insert({
      budget_id: budget?.id ?? null,
      category: input.category,
      amount_pkr: input.amount_pkr,
      note: input.note?.trim() || null,
      expense_date: input.expense_date,
    })
    .select("*")
    .single();

  if (error) throw error;

  return normalizeExpense(data);
}

export async function deleteExpense(id: number): Promise<void> {
  const { error } = await getSupabase()
    .from("daily_expenses")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
