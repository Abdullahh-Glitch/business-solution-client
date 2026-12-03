import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Landmark,
  Plus,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';

import useAccounts from '../../accounts/hooks/useAccounts';

const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getAccountsFromPages = (query) =>
  query.data?.pages.flatMap((page) => page.data || []) || [];

const CheckoutModal = ({
  grandTotal,
  initialPayments = [],
  onClose,
  onApply,
}) => {
  const [payments, setPayments] = useState(initialPayments);
  const [selectedBankId, setSelectedBankId] = useState('');

  const cashQuery = useAccounts({ categoryId: 8 });
  const bankQuery = useAccounts({ categoryId: 9 });

  const cashAccounts = useMemo(
    () => getAccountsFromPages(cashQuery).filter((account) => !account.inactive),
    [cashQuery.data]
  );

  const bankAccounts = useMemo(
    () => getAccountsFromPages(bankQuery).filter((account) => !account.inactive),
    [bankQuery.data]
  );

  // Add the default Cash in Hand account when the accounts are loaded.
  useEffect(() => {
    if (cashQuery.isLoading || payments.length > 0) return;

    if (cashAccounts.length > 0) {
      const cashAccount = cashAccounts[0];

      setPayments([
        {
          accountId: cashAccount.id,
          accountName: cashAccount.name,
          categoryId: 8,
          amount: '0',
        },
      ]);
    }
  }, [cashAccounts, cashQuery.isLoading, payments.length]);

  const totalPaid = payments.reduce(
    (total, payment) => total + Math.max(0, Number(payment.amount) || 0),
    0
  );

  const remainingAmount = Math.max(0, Number(grandTotal || 0) - totalPaid);
  const overpaidAmount = Math.max(0, totalPaid - Number(grandTotal || 0));

  const handleAddBankAccount = (accountId) => {
    if (!accountId) return;

    const account = bankAccounts.find(
      (item) => String(item.id) === String(accountId)
    );

    if (!account) return;

    const alreadyAdded = payments.some(
      (payment) => String(payment.accountId) === String(account.id)
    );

    if (alreadyAdded) {
      setSelectedBankId('');
      return;
    }

    setPayments((previous) => [
      ...previous,
      {
        accountId: account.id,
        accountName: account.name,
        categoryId: 9,
        amount: '0',
      },
    ]);

    setSelectedBankId('');
  };

  const handleAmountChange = (accountId, value) => {
    setPayments((previous) =>
      previous.map((payment) =>
        payment.accountId === accountId
          ? { ...payment, amount: value }
          : payment
      )
    );
  };

  const handlePayFull = (accountId) => {
    const otherPayments = payments.reduce((total, payment) => {
      if (payment.accountId === accountId) return total;
      return total + Math.max(0, Number(payment.amount) || 0);
    }, 0);

    const amountToPay = Math.max(
      0,
      Number(grandTotal || 0) - otherPayments
    );

    setPayments((previous) =>
      previous.map((payment) =>
        payment.accountId === accountId
          ? { ...payment, amount: amountToPay.toFixed(2) }
          : payment
      )
    );
  };

  const handleRemovePayment = (accountId) => {
    setPayments((previous) =>
      previous.filter((payment) => payment.accountId !== accountId)
    );
  };

  const handleApply = () => {
    const cleanedPayments = payments.map((payment) => ({
      ...payment,
      amount: Math.max(0, Number(payment.amount) || 0),
    }));

    onApply(cleanedPayments);
  };

  const availableBankAccounts = bankAccounts.filter(
    (account) =>
      !payments.some(
        (payment) => String(payment.accountId) === String(account.id)
      )
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-primary">
              Checkout Payment
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Select the accounts used to pay this supplier.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-secondary transition hover:bg-surface-secondary hover:text-primary"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          {/* Invoice total */}
          <div className="rounded-xl border border-border bg-surface-secondary p-4">
            <p className="text-xs font-medium text-secondary">
              Invoice Grand Total
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums text-primary">
              Rs. {formatAmount(grandTotal)}
            </p>
          </div>

          {/* Cash accounts */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Wallet size={17} className="text-accent" />
              <h3 className="text-sm font-semibold text-primary">
                Cash Payment
              </h3>
              <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                Default
              </span>
            </div>

            {cashQuery.isLoading ? (
              <div className="rounded-lg border border-border p-4 text-sm text-secondary">
                Loading cash accounts...
              </div>
            ) : cashQuery.isError ? (
              <div className="rounded-lg border border-danger/30 p-4 text-sm text-danger">
                Could not load cash accounts. Please try again.
              </div>
            ) : cashAccounts.length === 0 ? (
              <div className="rounded-lg border border-warning/30 p-4 text-sm text-secondary">
                No active Cash in Hand account was found.
              </div>
            ) : null}
          </div>

          {/* Payment rows */}
          <div className="space-y-3">
            {payments.map((payment) => {
              const isCash = Number(payment.categoryId) === 8;

              return (
                <div
                  key={payment.accountId}
                  className="rounded-xl border border-border p-3 sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      {isCash ? (
                        <Wallet size={16} className="shrink-0 text-accent" />
                      ) : (
                        <Landmark size={16} className="shrink-0 text-accent" />
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-primary">
                          {payment.accountName}
                        </p>
                        <p className="text-[11px] text-secondary">
                          {isCash ? 'Cash in Hand' : 'Bank Account'}
                        </p>
                      </div>
                    </div>

                    {!isCash && (
                      <button
                        type="button"
                        onClick={() => handleRemovePayment(payment.accountId)}
                        title="Remove payment account"
                        className="rounded-md p-2 text-secondary transition hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                      <label className="mb-1.5 block text-xs font-medium text-secondary">
                        Payment Amount (Rs.)
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={payment.amount}
                        onChange={(event) =>
                          handleAmountChange(
                            payment.accountId,
                            event.target.value
                          )
                        }
                        placeholder="0.00"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-right text-sm font-semibold tabular-nums text-primary outline-none focus:border-accent"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePayFull(payment.accountId)}
                      className="h-10 shrink-0 rounded-lg border border-accent/40 px-4 text-xs font-semibold text-accent transition hover:bg-accent/10"
                    >
                      Pay Full
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add bank account */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-secondary">
              Add Bank Payment
            </label>

            <select
              value={selectedBankId}
              onChange={(event) => handleAddBankAccount(event.target.value)}
              disabled={bankQuery.isLoading || availableBankAccounts.length === 0}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none focus:border-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {bankQuery.isLoading
                  ? 'Loading bank accounts...'
                  : bankQuery.isError
                    ? 'Could not load bank accounts'
                    : availableBankAccounts.length === 0
                      ? 'No more bank accounts available'
                      : 'Select a bank account'}
              </option>

              {availableBankAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                  {account.accountNo ? ` — ${account.accountNo}` : ''}
                </option>
              ))}
            </select>

            {bankQuery.hasNextPage && (
              <button
                type="button"
                onClick={() => bankQuery.fetchNextPage()}
                disabled={bankQuery.isFetchingNextPage}
                className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
              >
                {bankQuery.isFetchingNextPage
                  ? 'Loading more accounts...'
                  : 'Load more bank accounts'}
              </button>
            )}
          </div>

          {/* Payment summary */}
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-secondary">Invoice Total</span>
              <span className="font-medium tabular-nums text-primary">
                Rs. {formatAmount(grandTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-secondary">Total Paid</span>
              <span className="font-semibold tabular-nums text-primary">
                Rs. {formatAmount(totalPaid)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm font-semibold text-primary">
                Remaining Balance
              </span>
              <span className="text-lg font-bold tabular-nums text-primary">
                Rs. {formatAmount(remainingAmount)}
              </span>
            </div>

            {overpaidAmount > 0 && (
              <p className="text-xs font-medium text-danger">
                Payment exceeds the invoice total by Rs.{' '}
                {formatAmount(overpaidAmount)}. Please adjust the amounts.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-surface px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-border px-4 text-sm font-medium text-secondary transition hover:bg-surface-secondary"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApply}
            disabled={overpaidAmount > 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={16} />
            Apply Payments
          </button>
        </div>
      </section>
    </div>
  );
};

export default CheckoutModal;