
export type BudgetPeriod = "daily" | "weekly";

export type ExpenseCategory =
  | "Commute"
  | "Meals"
  | "Printing"
  | "Stationery"
  | "Other";

export type CampusBudget = {
  id: number;
  period_type: BudgetPeriod;
  cap_pkr: number;
  effective_date: string;
  created_at: string;
};

export type DailyExpense = {
  id: number;
  budget_id: number | null;
  category: ExpenseCategory;
  amount_pkr: number;
  note: string | null;
  expense_date: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      campus_budgets: {
        Row: CampusBudget;
        Insert: {
          id?: number;
          period_type: BudgetPeriod;
          cap_pkr: number;
          effective_date?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          period_type?: BudgetPeriod;
          cap_pkr?: number;
          effective_date?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      daily_expenses: {
        Row: DailyExpense;
        Insert: {
          id?: number;
          budget_id?: number | null;
          category: ExpenseCategory;
          amount_pkr: number;
          note?: string | null;
          expense_date?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          budget_id?: number | null;
          category?: ExpenseCategory;
          amount_pkr?: number;
          note?: string | null;
          expense_date?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "daily_expenses_budget_id_fkey";
            columns: ["budget_id"];
            isOneToOne: false;
            referencedRelation: "campus_budgets";
            referencedColumns: ["id"];
          }
        ];
      };
    };

    Views: {
      [_ in never]: never;
    };

    Functions: {
      [_ in never]: never;
    };

    Enums: {
      [_ in never]: never;
    };

    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
