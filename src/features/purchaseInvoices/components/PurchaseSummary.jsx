
const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const SummaryRow = ({ label, value, strong = false }) => (
  <div className="flex items-center justify-between gap-3">
    <span
      className={`text-sm ${
        strong
          ? "font-semibold text-primary"
          : "text-secondary"
      }`}
    >
      {label}
    </span>

    <span
      className={`text-sm tabular-nums ${
        strong
          ? "font-bold text-primary"
          : "font-medium text-primary"
      }`}
    >
      Rs. {formatAmount(value)}
    </span>
  </div>
);

const PurchaseSummary = ({
  subtotal,
  discount,
  fare,
  paidAmount,
  onDiscountChange,
  onFareChange,
}) => {
  const grandTotal = Math.max(
    0,
    Number(subtotal || 0) -
      Number(discount || 0) +
      Number(fare || 0)
  );

  const balance = Math.max(
    0,
    grandTotal - Number(paidAmount || 0)
  );

  return (
    <section className="shrink-0 rounded-xl border border-border bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold text-primary">
        Purchase Summary
      </h2>

      <div className="space-y-3">
        <SummaryRow
          label="Subtotal"
          value={subtotal}
        />

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="purchase-discount"
            className="text-sm text-secondary"
          >
            Discount
          </label>

          <input
            id="purchase-discount"
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(event) =>
              onDiscountChange(
                Math.max(0, Number(event.target.value) || 0)
              )
            }
            className="h-8 w-32 rounded-md border border-border bg-background px-2 text-right text-sm text-primary outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="purchase-fare"
            className="text-sm text-secondary"
          >
            Freight / Fare
          </label>

          <input
            id="purchase-fare"
            type="number"
            min="0"
            step="0.01"
            value={fare}
            onChange={(event) =>
              onFareChange(
                Math.max(0, Number(event.target.value) || 0)
              )
            }
            className="h-8 w-32 rounded-md border border-border bg-background px-2 text-right text-sm text-primary outline-none focus:border-accent"
          />
        </div>

        <div className="border-t border-border pt-3">
          <SummaryRow
            label="Grand Total"
            value={grandTotal}
            strong
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-secondary">
            Paid Amount
          </span>

          <span className="text-sm font-semibold tabular-nums text-primary">
            Rs. {formatAmount(paidAmount)}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-surface-secondary px-3 py-3">
          <span className="text-sm font-semibold text-primary">
            Remaining Balance
          </span>

          <span className="text-base font-bold tabular-nums text-accent">
            Rs. {formatAmount(balance)}
          </span>
        </div>
      </div>
    </section>
  );
};

export default PurchaseSummary;
