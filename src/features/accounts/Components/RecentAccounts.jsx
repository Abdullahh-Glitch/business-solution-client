
import { ChevronRight } from 'lucide-react';
import useRecentAccounts from '../hooks/useRecentAccounts';

const categoryLabels = {
  1: 'Customer Name',
  2: 'Supplier Name',
  3: 'Employee Name',
  4: 'Expense Name',
  5: 'Investor Name',
  6: 'Account Name',
  7: 'Asset Name',
  8: 'Cash Account',
  9: 'Bank Account',
  10: 'Account Name',
  11: 'Warehouse Name',
  12: 'Purchase Account',
  13: 'Sales Account',
  14: 'Transporter Name',
};

const RecentAccounts = ({ categoryId, onSelect }) => {
  const {
    data,
    isLoading,
    isError,
  } = useRecentAccounts(categoryId);

  const recentAccounts = data?.data || [];

  const hasMobile = recentAccounts.some(
    (account) => account.mobileNo || account.phoneNo
  );

  const nameLabel = categoryLabels[categoryId] || 'Account Name';

  if (isLoading) {
    return (
      <div className="py-8 text-center text-sm text-secondary">
        Loading recent accounts...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8 text-center text-sm text-danger">
        Unable to load recent accounts.
      </div>
    );
  }

  if (!recentAccounts.length) {
    return (
      <div className="py-8 text-center text-sm text-secondary">
        No recently added accounts.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[280px]">
        <div
          className={`grid ${
            hasMobile
              ? 'grid-cols-[44px_minmax(0,1fr)_110px]'
              : 'grid-cols-[44px_minmax(0,1fr)]'
          } gap-2 border-b border-border px-3 py-3`}
        >
          <span className="text-xs font-semibold text-secondary">
            Sr.
          </span>

          <span className="text-xs font-semibold text-secondary">
            {nameLabel}
          </span>

          {hasMobile && (
            <span className="text-xs font-semibold text-secondary">
              Mobile No.
            </span>
          )}
        </div>

        {recentAccounts.map((account, index) => (
          <button
            key={Number(categoryId) === 3 ? account.employeeId : account.id}
            type="button"
            onClick={() => onSelect?.(account)}
            className={`
              grid w-full items-center gap-2 text-left
              ${
                hasMobile
                  ? 'grid-cols-[44px_minmax(0,1fr)_110px]'
                  : 'grid-cols-[44px_minmax(0,1fr)]'
              }
              border-b border-border px-3 py-3
              transition-colors duration-150
              hover:bg-accent/10
              focus-visible:bg-accent/10
              focus-visible:outline-none
              focus-visible:ring-1 focus-visible:ring-accent
              cursor-pointer
            `}
          >
            <span className="text-xs text-secondary">
              {index + 1}
            </span>

            <span className="truncate text-sm font-medium text-primary">
              {account.name}
            </span>

            {hasMobile && (
              <span className="truncate text-xs text-secondary">
                {account.mobileNo || account.phoneNo || '—'}
              </span>
            )}

            <ChevronRight
              size={14}
              className="hidden text-secondary"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default RecentAccounts;
