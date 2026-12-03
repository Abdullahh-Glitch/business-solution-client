import { useMemo, useState, useCallback } from "react";
import { CalendarDays, Save, X, ShoppingCart } from "lucide-react";

import PurchaseHeader from "../components/PurchaseHeader";
import SupplierSection from "../components/SupplierSection";
import PurchaseItemsTable from "../components/PurchaseItemsTable";
import PurchaseSummary from "../components/PurchaseSummary";
import ProductDrawer from "../components/ProductDrawer";
import CheckoutModal from "../components/CheckoutModal";

const getToday = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 10);
};

const PurchaseInvoicesPage = () => {
  const [invoiceDate, setInvoiceDate] = useState(getToday());

  const [supplier, setSupplier] = useState({
    id: null,
    search: "",
    name: "",
    phone: "",
  });

  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [fare, setFare] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentEntries, setPaymentEntries] = useState([]);
  const [remarks, setRemarks] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [productDrawerOpen, setProductDrawerOpen] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + Number(item.total || 0), 0),
    [items],
  );

  // Invoice grand total
  const grandTotal = Math.max(
    0,
    subtotal - Number(discount || 0) + Number(fare || 0),
  );

 const updateSupplier = (field, value) => {
  setSupplier((previous) => {
    if (field === 'search') {
      return {
        ...previous,
        search: value,
        id: null,
        name: '',
        phone: '',
      };
    }

    return {
      ...previous,
      [field]: value,
    };
  });
};

  const calculatePurchaseItem = useCallback((item) => {
    const boxes = Math.max(0, Number(item.boxes) || 0);
    const pieces = Math.max(0, Number(item.pieces) || 0);

    const piecesPerBox = Math.max(1, Number(item.totalPieces) || 1);

    const rate = Math.max(0, Number(item.rate) || 0);

    const quantity = boxes * piecesPerBox + pieces;

    const total = boxes * rate + (rate / piecesPerBox) * pieces;

    return {
      ...item,
      quantity,
      total,
    };
  }, []);

  const handleAddProduct = (product) => {
    setItems((previous) => {
      const alreadyAdded = previous.some(
        (item) => item.productId === product.id,
      );

      if (alreadyAdded) return previous;

      const rate = Number(product.lastPurchasePrice || 0);

      return [
        ...previous,
        {
          id: product.id,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          unit: product.unit,
          boxes: 0,
          pieces: 1,
          totalPieces: 1,
          quantity: 1,
          rate,
          total: rate,
        },
      ];
    });
  };

  const handleUpdateItem = (productId, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.productId === productId
          ? calculatePurchaseItem({
              ...item,
              [field]: value,
            })
          : item,
      ),
    );
  };

  const handleRemoveItem = (productId) => {
    setItems((previous) =>
      previous.filter((item) => item.productId !== productId),
    );
  };

  const handleApplyPayments = (nextPayments) => {
    setPaymentEntries(nextPayments);

    const total = nextPayments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0,
    );

    setPaidAmount(total);
    setCheckoutOpen(false);
  };

  const handleNewInvoice = () => {
    setInvoiceDate(getToday());

    setSupplier({
      id: null,
      search: "",
      name: "",
      phone: "",
    });

    setItems([]);
    setDiscount(0);
    setFare(0);
    setPaidAmount(0);
    setPaymentEntries([]);
    setRemarks("");

    setCheckoutOpen(false);
    setProductDrawerOpen(false);
  };

  const handleSaveDraft = () => {
    if (items.length === 0) {
      alert("Please add at least one product before saving the draft.");
      return;
    }

    // TODO: Connect the draft-saving API.
    // Draft status will be assigned when the backend is implemented.
  };

  const handleSave = () => {
    // Connect invoice creation after the purchase backend is designed.
  };

  return (
    <div className="-mx-4 -my-4 flex h-[calc(100dvh-96px)] min-h-[500px] flex-col overflow-hidden bg-background sm:-mx-6 sm:-my-6 sm:h-[calc(100dvh-112px)] lg:-mx-7 lg:-my-7 lg:h-[calc(100dvh-120px)]">
      <PurchaseHeader
        onAddProducts={() => setProductDrawerOpen(true)}
        onHistory={() => {}}
        onSaveDraft={handleSaveDraft}
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
        <div className="mx-auto flex min-h-full max-w-[1600px] flex-col gap-3 sm:gap-4">
          <div className="flex shrink-0 flex-col justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-secondary">Invoice Reference</p>

              <p className="mt-0.5 text-sm font-semibold text-primary">
                New Invoice
              </p>
            </div>

            <div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-muted" />

              <label htmlFor="purchase-date" className="text-xs text-secondary">
                Invoice Date
              </label>

              <input
                id="purchase-date"
                type="date"
                value={invoiceDate}
                onChange={(event) => setInvoiceDate(event.target.value)}
                className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <SupplierSection
            supplier={supplier}
            onSupplierChange={updateSupplier}
          />

          <div className="flex min-h-[350px] shrink-0 flex-col gap-3">
            <PurchaseItemsTable
              items={items}
              onAddProducts={() => setProductDrawerOpen(true)}
              onUpdateItem={handleUpdateItem}
              onRemoveItem={handleRemoveItem}
            />
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
            <div className="hidden rounded-xl border border-border bg-surface p-4 lg:block">
              <label
                htmlFor="purchase-remarks"
                className="mb-2 block text-sm font-semibold text-primary"
              >
                Remarks
              </label>

              <textarea
                id="purchase-remarks"
                rows={3}
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Add any notes about this purchase..."
                className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm text-primary outline-none placeholder:text-muted focus:border-accent"
              />
            </div>

            <PurchaseSummary
              subtotal={subtotal}
              discount={discount}
              fare={fare}
              paidAmount={paidAmount}
              onDiscountChange={setDiscount}
              onFareChange={setFare}
            />
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 pb-1">
            <button
              type="button"
              onClick={handleNewInvoice}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-secondary transition hover:bg-surface-secondary"
            >
              <X size={16} />
              Clear
            </button>

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              disabled={grandTotal <= 0}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-accent/40 px-4 text-sm font-semibold text-accent transition hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={16} />
              Checkout
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <Save size={16} />
              Save Purchase
            </button>
          </div>
        </div>
      </div>

      <ProductDrawer
        open={productDrawerOpen}
        onClose={() => setProductDrawerOpen(false)}
        onAdd={handleAddProduct}
        selectedItems={items.map((item) => item.productId)}
      />

      {checkoutOpen && (
        <CheckoutModal
          grandTotal={grandTotal}
          initialPayments={paymentEntries}
          onClose={() => setCheckoutOpen(false)}
          onApply={handleApplyPayments}
        />
      )}
    </div>
  );
};

export default PurchaseInvoicesPage;
