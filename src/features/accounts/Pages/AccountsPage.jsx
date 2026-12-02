import { useMemo, useState } from "react";
import {
  ArrowLeft,
  PanelLeftOpen,
  PanelLeftClose,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";

import AccountCategoryCard from "../Components/AccountCategoryCard";
import AccountForm from "../Components/AccountForm";
import RecentAccounts from "../Components/RecentAccounts";
import AccountsTable from "../Components/AccountsTable";

import { accountCategories } from "../../Data/accountCategories";

import useCustomerCategories from "../hooks/useCustomerCategories";
import useEmployeeCategories from "../hooks/useEmployeeCategories";
import useExpenseCategories from "../hooks/useExpenseCategories";
import useCreateAccount from "../hooks/useCreateAccount";
import useUpdateAccount from "../hooks/useUpdateAccount";
import useCreateEmployee from "../hooks/useCreateEmployee";
import useUpdateEmployee from "../hooks/useUpdateEmployee";

const EMPTY_ACCOUNT = {};

function AccountsPage() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showRecentAccounts, setShowRecentAccounts] = useState(false);
  const [showAllAccounts, setShowAllAccounts] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formMessage, setFormMessage] = useState(null);

  const {
    data: customerCategories = [],
    isLoading: isLoadingCustomerCategories,
  } = useCustomerCategories();

  const {
    data: employeeCategories = [],
    isLoading: isLoadingEmployeeCategories,
  } = useEmployeeCategories();

  const {
    data: expenseCategories = [],
    isLoading: isLoadingExpenseCategories,
  } = useExpenseCategories();

  const createAccountMutation = useCreateAccount(selectedCategory?.id);
  const updateAccountMutation = useUpdateAccount(selectedCategory?.id);
  const createEmployeeMutation = useCreateEmployee();
  const updateEmployeeMutation = useUpdateEmployee();

  // Convert database records into Select component options.
  const customerCategoryOptions = useMemo(
    () =>
      customerCategories.map((category) => ({
        label: category.name,
        value: category.id,
      })),
    [customerCategories],
  );

  const employeeCategoryOptions = useMemo(
    () =>
      employeeCategories.map((category) => ({
        label: category.name,
        value: category.id,
      })),
    [employeeCategories],
  );

  const expenseCategoryOptions = useMemo(
    () =>
      expenseCategories.map((category) => ({
        label: category.name,
        value: category.id,
      })),
    [expenseCategories],
  );

  const countryOptions = { label: "", value: 0 };

  const dropdownOptions = {
    countries: [countryOptions],
    customerCategories: customerCategoryOptions,
    employeeCategories: employeeCategoryOptions,
    staffCategories: employeeCategoryOptions,
    expenseCategories: expenseCategoryOptions,
  };

  // Select a category and reset the workspace.
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setShowRecentAccounts(false);
    setShowAllAccounts(false);
    setEditingAccount(null);
    setFormMessage(null);
  };

  // Return to the category selection screen.
  const showAllCategories = () => {
    setSelectedCategory(null);
    setShowRecentAccounts(false);
    setShowAllAccounts(false);
    setEditingAccount(null);
    setFormMessage(null);
  };

  const formatTimeForInput = (value) => {
    if (!value) return "";

    // Already in HH:mm or HH:mm:ss format
    if (/^\d{2}:\d{2}(:\d{2})?$/.test(value)) {
      return value.slice(0, 5);
    }

    // API returned an ISO datetime
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${hours}:${minutes}`;
  };

  // Prepare a database account record for the form.
  const prepareAccountForForm = (account) => {
    const openingBalance = Number(account.accountOB ?? 0);

    return {
      ...account,

      joinDate: account.joinDate ? String(account.joinDate).slice(0, 10) : "",

      dutyTimeIn: formatTimeForInput(account.dutyTimeIn),
      dutyTimeOut: formatTimeForInput(account.dutyTimeOut),

      accountOB: Math.abs(openingBalance),
      balanceType: openingBalance < 0 ? "CR" : "DR",
    };
  };

  // Load a recently added account into the form.
  const handleRecentAccountSelect = (account) => {
    setEditingAccount(prepareAccountForForm(account));
    setShowAllAccounts(false);
    setFormMessage(null);
  };

  // Load an account from the View All table into the form.
  const handleTableEdit = (account) => {
    setEditingAccount(prepareAccountForForm(account));
    setShowAllAccounts(false);
    setShowRecentAccounts(false);
    setFormMessage(null);
  };

  // Create a new account or update an existing account.
  const handleAccountSubmit = async (data) => {
    setFormMessage(null);

    const isEmployee = selectedCategory.id === 3;

    const countryId =
      data.countryId === "" || data.countryId === undefined
        ? null
        : data.countryId;

    try {
      if (isEmployee) {
        // Employee data is saved through the Employees API.
        const payload = {
          ...data,
          countryId: data.countryId || null,
          dutyTimeIn: data.dutyTimeIn || null,
          dutyTimeOut: data.dutyTimeOut || null,
        };

        if (editingAccount) {
          await updateEmployeeMutation.mutateAsync({
            id: editingAccount.employeeId,
            employeeData: payload,
          });

          setFormMessage({
            type: "success",
            message: "Employee updated successfully.",
          });
        } else {
          await createEmployeeMutation.mutateAsync(payload);

          setFormMessage({
            type: "success",
            message: "Employee created successfully.",
          });
        }
      } else {
        // All other categories continue using the Accounts API.
        const payload = {
          ...data,
          categoryId: selectedCategory.id,

          associatedCategory:
            data.associatedCategory === "" ||
            data.associatedCategory === undefined
              ? null
              : data.associatedCategory,

          countryId,
        };

        if (editingAccount) {
          await updateAccountMutation.mutateAsync({
            id: editingAccount.id,
            accountData: payload,
          });

          setFormMessage({
            type: "success",
            message: "Account updated successfully.",
          });
        } else {
          await createAccountMutation.mutateAsync(payload);

          setFormMessage({
            type: "success",
            message: "Account created successfully.",
          });
        }
      }

      setEditingAccount(null);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to save record. Please try again.";

      setFormMessage({
        type: "error",
        message: Array.isArray(message) ? message.join(", ") : message,
      });
    }
  };

  const renderAccountForm = () => (
    <Card
      title={
        editingAccount
          ? `Edit ${selectedCategory.name}`
          : `Add ${selectedCategory.name}`
      }
      description={
        editingAccount
          ? "Update the selected account details."
          : "Create a new account in this category."
      }
    >
      {formMessage && (
        <div
          className={`mb-5 flex items-start gap-3 rounded-lg border p-3 text-sm ${
            formMessage.type === "success"
              ? "border-success/20 bg-success/10 text-success"
              : "border-danger/20 bg-danger/10 text-danger"
          }`}
        >
          {formMessage.type === "success" ? (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          )}

          <p>{formMessage.message}</p>
        </div>
      )}

      {selectedCategory.id === 1 && isLoadingCustomerCategories && (
        <p className="mb-4 text-sm text-secondary">
          Loading customer categories...
        </p>
      )}

      {selectedCategory.id === 3 && isLoadingEmployeeCategories && (
        <p className="mb-4 text-sm text-secondary">
          Loading employee categories...
        </p>
      )}

      {selectedCategory.id === 4 && isLoadingExpenseCategories && (
        <p className="mb-4 text-sm text-secondary">
          Loading expense categories...
        </p>
      )}

      <AccountForm
        categoryId={selectedCategory.id}
        onSubmit={handleAccountSubmit}
        onClear={() => {
          setEditingAccount(null);
          setFormMessage(null);
        }}
        dropdownOptions={dropdownOptions}
        initialValues={editingAccount ?? EMPTY_ACCOUNT}
        submitLabel={
          editingAccount
            ? selectedCategory.id === 3
              ? "Update Employee"
              : "Update Account"
            : selectedCategory.id === 3
              ? "Save Employee"
              : "Save Account"
        }
      />
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-primary">Accounts</h1>

        <p className="mt-1 text-sm text-secondary">
          Manage all your business accounts from one place.
        </p>
      </div>

      {/* Category Selection */}
      {!selectedCategory ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-primary">
              Account Categories
            </h2>

            <p className="mt-1 text-sm text-secondary">
              Select a category to manage its accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {accountCategories.map((category) => (
              <AccountCategoryCard
                key={category.id}
                category={category}
                selected={false}
                onClick={() => handleCategorySelect(category)}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-5">
          {/* Compact Category Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-primary">
                  Account Categories
                </h2>

                <p className="mt-1 text-xs text-secondary">
                  Switch between categories.
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                leftIcon={ArrowLeft}
                onClick={showAllCategories}
              >
                All Categories
              </Button>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-3">
              {accountCategories.map((category) => (
                <AccountCategoryCard
                  key={category.id}
                  category={category}
                  compact
                  selected={selectedCategory.id === category.id}
                  onClick={() => handleCategorySelect(category)}
                />
              ))}
            </div>
          </div>

          {/* Workspace Header */}
          <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-primary">
                {selectedCategory.name}
              </h2>

              <p className="mt-1 text-sm text-secondary">
                {showAllAccounts
                  ? `All ${selectedCategory.name.toLowerCase()} records.`
                  : selectedCategory.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAllAccounts((prev) => !prev);
                  setShowRecentAccounts(false);
                  setEditingAccount(null);
                  setFormMessage(null);
                }}
              >
                {showAllAccounts ? "Back to Form" : "View All"}
              </Button>

              {!showAllAccounts && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={showRecentAccounts ? PanelLeftClose : PanelLeftOpen}
                  onClick={() => setShowRecentAccounts((prev) => !prev)}
                >
                  {showRecentAccounts ? "Hide Recent" : "Recent Accounts"}
                </Button>
              )}
            </div>
          </div>

          {/* View All Accounts */}
          {showAllAccounts ? (
            <Card
              title={`All ${selectedCategory.name}`}
              description={`Browse, search and manage all ${selectedCategory.name.toLowerCase()} records.`}
            >
              <AccountsTable
                categoryId={selectedCategory.id}
                onEdit={handleTableEdit}
              />
            </Card>
          ) : (
            <>
              {/* Desktop Workspace */}
              <div className="hidden xl:flex items-start gap-4">
                {/* Recently Added Accounts */}
                <div
                  className="shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-in-out"
                  style={{
                    width: showRecentAccounts ? "40%" : "0%",
                    opacity: showRecentAccounts ? 1 : 0,
                  }}
                  aria-hidden={!showRecentAccounts}
                >
                  <div className="min-w-0">
                    <Card
                      title="Recently Added Accounts"
                      description={`Latest ${selectedCategory.name.toLowerCase()} records.`}
                    >
                      <RecentAccounts
                        categoryId={selectedCategory.id}
                        onSelect={handleRecentAccountSelect}
                      />
                    </Card>
                  </div>
                </div>

                {/* Account Form */}
                <div className="min-w-0 flex-1">{renderAccountForm()}</div>
              </div>

              {/* Mobile / Tablet Workspace */}
              <div className="space-y-4 xl:hidden">
                {showRecentAccounts && (
                  <Card
                    title="Recently Added Accounts"
                    description={`Latest ${selectedCategory.name.toLowerCase()} records.`}
                  >
                    <RecentAccounts
                      categoryId={selectedCategory.id}
                      onSelect={handleRecentAccountSelect}
                    />
                  </Card>
                )}

                {renderAccountForm()}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

export default AccountsPage;
