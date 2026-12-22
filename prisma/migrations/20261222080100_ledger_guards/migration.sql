-- Rules Prisma's schema language cannot express.

ALTER TABLE "CreditWallet"
  ADD CONSTRAINT "CreditWallet_balance_nonnegative" CHECK ("balance" >= 0),
  ADD CONSTRAINT "CreditWallet_reserved_nonnegative" CHECK ("reserved" >= 0);

ALTER TABLE "CreditReservation"
  ADD CONSTRAINT "CreditReservation_amount_positive" CHECK ("amount" > 0),
  ADD CONSTRAINT "CreditReservation_settled_within_amount"
    CHECK ("settled" IS NULL OR ("settled" >= 0 AND "settled" <= "amount"));

ALTER TABLE "PlanPrice"
  ADD CONSTRAINT "PlanPrice_amount_nonnegative" CHECK ("amountMinor" >= 0);

-- Ledger and audit rows are written once and never changed.
CREATE FUNCTION "reject_row_change"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "CreditTransaction_append_only"
  BEFORE UPDATE OR DELETE ON "CreditTransaction"
  FOR EACH ROW EXECUTE FUNCTION "reject_row_change"();

CREATE TRIGGER "AdminAuditLog_append_only"
  BEFORE UPDATE OR DELETE ON "AdminAuditLog"
  FOR EACH ROW EXECUTE FUNCTION "reject_row_change"();
