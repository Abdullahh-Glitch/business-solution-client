
import { Save, History, FileText, Plus } from 'lucide-react';

const PurchaseHeader = ({
  onAddProducts,
  onHistory,
  onSaveDraft,
}) => {
  return (
    <div className="flex shrink-0 flex-col gap-3 border-b border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">

      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <FileText size={20} />
        </div>

        <div>
          <h1 className="text-lg font-semibold text-primary">
            Purchase Invoice
          </h1>

          <p className="text-xs text-secondary">
            Record purchases and manage supplier payments
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">

        <button
          type="button"
          onClick={onHistory}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-secondary transition hover:bg-surface-secondary"
        >
          <History size={16} />
          History
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-accent/40 bg-accent/5 px-3 text-sm font-semibold text-accent transition hover:bg-accent/10"
        >
          <Save size={16} />
          Save Draft
        </button>

        <button
          type="button"
          onClick={onAddProducts}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          <Plus size={17} />
          Add Products
        </button>

      </div>
    </div>
  );
};

export default PurchaseHeader;
