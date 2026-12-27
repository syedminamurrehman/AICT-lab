
ALTER TABLE campus_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public budget access"
ON campus_budgets
FOR ALL
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow public expense access"
ON daily_expenses
FOR ALL
TO anon
USING (true)
WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE
ON campus_budgets TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE
ON daily_expenses TO anon;

GRANT USAGE, SELECT
ON SEQUENCE campus_budgets_id_seq TO anon;

GRANT USAGE, SELECT
ON SEQUENCE daily_expenses_id_seq TO anon;
