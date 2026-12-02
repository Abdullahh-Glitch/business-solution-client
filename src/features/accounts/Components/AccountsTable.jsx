
import { useEffect, useMemo, useState } from "react";
import { Search, Pencil, LoaderCircle, ChevronDown } from "lucide-react";

import DataTable from "../../../components/ui/DataTable";
import useAccounts from "../hooks/useAccounts";
import useEmployees from "../hooks/useEmployees";

const categoryColumns = {
  1: [
    { key: "name", header: "Customer Name" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "cnicNo", header: "CNIC No." },
    { key: "countryId", header: "Country ID" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  2: [
    { key: "name", header: "Supplier Name" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "ntnNo", header: "NTN No." },
    { key: "countryId", header: "Country ID" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  3: [
    { key: "name", header: "Employee Name" },
    { key: "employeeCategoryName", header: "Employee Category" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "cnicNo", header: "CNIC No." },
    { key: "basicSalary", header: "Basic Salary" },
    {
      key: "joinDate",
      header: "Joining Date",
      render: (row) =>
        row.joinDate ? new Date(row.joinDate).toLocaleDateString() : "-",
    },
    {
      key: "employeeInactive",
      header: "Status",
      render: (row) => (row.employeeInactive ? "Inactive" : "Active"),
    },
  ],
  4: [
    { key: "name", header: "Expense Name" },
    { key: "associatedCategory", header: "Associated Category ID" },
  ],
  5: [
    { key: "name", header: "Investor Name" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "cnicNo", header: "CNIC No." },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  6: [
    { key: "name", header: "Account Name" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "cnicNo", header: "CNIC No." },
    { key: "address", header: "Address" },
  ],
  7: [
    { key: "name", header: "Asset Name" },
    { key: "accountOB", header: "Opening Value" },
    {
      key: "inactive",
      header: "Status",
      render: (row) => (row.inactive ? "Inactive" : "Active"),
    },
  ],
  8: [
    { key: "name", header: "Cash Account" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
    {
      key: "inactive",
      header: "Status",
      render: (row) => (row.inactive ? "Inactive" : "Active"),
    },
  ],
  9: [
    { key: "name", header: "Bank Name" },
    { key: "accountNo", header: "Account No." },
    { key: "ibanNo", header: "IBAN No." },
    { key: "phoneNo", header: "Contact No." },
  ],
  10: [
    { key: "name", header: "Account Name" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  11: [
    { key: "name", header: "Warehouse Name" },
    { key: "address", header: "Address" },
  ],
  12: [
    { key: "name", header: "Purchase Account" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  13: [
    { key: "name", header: "Sales Account" },
    {
      key: "accountOB",
      header: "Opening Balance",
      render: (row) => `${row.accountOB ?? 0} ${row.balanceType || "DR"}`,
    },
  ],
  14: [
    { key: "name", header: "Transporter Name" },
    { key: "mobileNo", header: "Mobile No." },
    { key: "ntnNo", header: "NTN No." },
    { key: "address", header: "Address" },
  ],
};

function AccountsTable({ categoryId, onEdit }) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const isEmployeeCategory = Number(categoryId) === 3;

  // Wait briefly before sending search requests.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch normal accounts. Disable this query for Employees.
  const accountsQuery = useAccounts({
    categoryId: isEmployeeCategory ? null : categoryId,
    search: debouncedSearch,
  });

  // Fetch employees through the Employees API.
  const employeesQuery = useEmployees({
    categoryId,
    search: debouncedSearch,
  });

  // Select the appropriate query.
  const activeQuery = isEmployeeCategory
    ? employeesQuery
    : accountsQuery;

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = activeQuery;

  // Combine all fetched pages.
  const accounts = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  );

  const totalRecords = data?.pages[0]?.pagination?.totalRecords ?? 0;

  // Category-specific columns.
  const columns = useMemo(
    () => [
      ...(categoryColumns[categoryId] || [
        { key: "name", header: "Account Name" },
      ]),
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        cellClassName: "text-right",
        render: (row) => (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEdit?.(row);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-accent transition-colors hover:bg-accent/10"
          >
            <Pencil size={14} />
            Edit
          </button>
        ),
      },
    ],
    [categoryId, onEdit],
  );

  return (
    <div className="space-y-4">
      {/* Search and record count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
          />

          <input
            type="text"
            placeholder={
              isEmployeeCategory
                ? "Search employees..."
                : "Search accounts..."
            }
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-primary outline-none transition focus:border-accent"
          />
        </div>

        <p className="text-sm text-secondary">
          {isLoading
            ? isEmployeeCategory
              ? "Loading employees..."
              : "Loading accounts..."
            : `Showing ${accounts.length} of ${totalRecords} records`}
        </p>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-secondary">
          <LoaderCircle size={18} className="animate-spin" />
          {isEmployeeCategory ? "Loading employees..." : "Loading accounts..."}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error?.response?.data?.message ||
            error?.message ||
            "Unable to load records. Please try again."}
        </div>
      )}

      {/* Data table */}
      {!isLoading && !isError && (
        <DataTable
          columns={columns}
          data={accounts}
          rowKey={isEmployeeCategory ? "employeeId" : "id"}
          emptyTitle={isEmployeeCategory ? "No employees found" : "No accounts found"}
          emptyDescription={
            debouncedSearch
              ? "Try changing your search term."
              : `There are no ${isEmployeeCategory ? "employees" : "accounts"} in this category yet.`
          }
        />
      )}

      {/* Load more */}
      {!isLoading && !isError && hasNextPage && (
        <div className="flex justify-center border-t border-border pt-4">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFetchingNextPage ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Loading...
              </>
            ) : (
              <>
                Load More
                <ChevronDown size={16} />
              </>
            )}
          </button>
        </div>
      )}

      {!isLoading && !isError && accounts.length > 0 && !hasNextPage && (
        <p className="border-t border-border pt-4 text-center text-xs text-secondary">
          All {totalRecords} records loaded.
        </p>
      )}
    </div>
  );
}

export default AccountsTable;
