# Business Solution -- Accounts, Transactions, Invoices & Reporting Plan

**Project:** Business Solution Application\
**Backend:** NestJS + MSSQL\
**Frontend:** React\
**Database:** Microsoft SQL Server\
**Documentation Date:** 30 November 2026\
**Last Updated:** 30 November 2026\
**Purpose:** Project continuity and accounting design reference

------------------------------------------------------------------------

# 1. Project Context

This is my separate, self-built Business Solution application. It is not
my MongoDB e-commerce SaaS project.

The application is being developed using:

-   NestJS backend
-   React frontend
-   Microsoft SQL Server database
-   `mssql` package for database queries (no ORM)

The goal is to build a complete business management system that can
manage:

-   Accounts
-   Employees
-   Products
-   Services
-   Purchase invoices
-   Sales invoices
-   Customer and supplier payments
-   Inventory and stock movements
-   Employee commissions
-   Financial transactions
-   Business reports

The software should help a business owner understand and trace every
rupee:

-   Where did the money come from?
-   Where did the money go?
-   When did it move?
-   Why did it move?
-   Which invoice, payment, expense, or other activity caused the
    movement?
-   How much does the business owe suppliers?
-   How much do customers owe the business?
-   How much profit or loss did the business make?

Reports should provide detailed information and allow the owner to
navigate from a summary to the original invoice or payment.

------------------------------------------------------------------------

# 2. Understanding the Accounts Table

The `Accounts` table is the central table for maintaining accounts
belonging to an enterprise.

Not every account represents a person or company.

There are different kinds of accounts:

1.  People and business accounts.
2.  Cash and bank accounts.
3.  Business activity accounts.
4.  Financial result accounts.

For example:

  Account            Purpose
  ------------------ ---------------------------------------------
  Customer           Tracks amounts customers owe the business
  Supplier           Tracks amounts the business owes suppliers
  Employee           Stores employee-related account information
  Cash in Hand       Tracks physical cash
  Bank Account       Tracks money held in a bank
  Purchase Account   Records purchase-related accounting amounts
  Sales Account      Records sales revenue
  P&L Account        Used in profit and loss accounting

The owner should be able to see account records and their financial
activity through account ledgers.

## 2.1 Existing Account Categories

These are the existing category IDs in the database:

    ID Category
  ---- --------------------
     1 Customers
     2 Suppliers
     3 Employees
     4 Expenses
     5 Investors
     6 Miscellaneous
     7 Fixed Assests
     8 Cash in hand
     9 Bank Accounts
    10 PL
    11 Warehouses
    12 Purchase Account
    13 Sales Account
    14 Goods Transporters
    15 Current Assets

**Important:** Preserve these existing IDs. Category 15 (Current Assets)
has now been added. Do not casually renumber or rename any category.

The category table has an `IsSystemAccount` flag. Categories 12
(Purchase Account) and 13 (Sales Account) have been marked as system
categories (`1`). Category 15 remains `0` because it can contain both
protected system accounts (such as Inventory and Supplier Advances) and
ordinary current-asset accounts.

The `Accounts` table separately has an `IsSystemAccount BIT NOT NULL`
column. This per-account flag identifies whether an individual account
is system-managed. Do not confuse the category-level flag with the
account-level flag.

The user originally copied this account-category structure from another
software and wants to understand its purpose before implementing
accounting behaviour.

------------------------------------------------------------------------

# 3. System Accounts

System accounts are individual account records created automatically for
each enterprise. They are visible to the owner but protected from normal
editing and deletion.

The `Accounts` table has an `IsSystemAccount` flag: - `1` =
system-managed account. - `0` = ordinary account.

The backend must check this flag before allowing an account to be edited
or deleted. A database column alone does not enforce the application
rule.

## 3.1 Default Accounts Created for Each Enterprise

The following nine accounts have been selected for automatic creation:

  Account name                    Category ID Category
  ----------------------------- ------------- ------------------
  Cash in Hand                              8 Cash in hand
  Purchase Account                         12 Purchase Account
  Sales Account                            13 Sales Account
  Inventory                                15 Current Assets
  Supplier Advances                        15 Current Assets
  Cost of Goods Sold                        4 Expenses
  Freight Expense                           4 Expenses
  Employee Commission Expense               4 Expenses
  Sales Returns                            13 Sales Account

Important: - `Current Assets` is a category, not an account. Inventory
and Supplier Advances are individual accounts inside category 15. -
Category 15 remains available for ordinary current-asset accounts too.
Do not mark every account in category 15 as a system account. - A
default Cash in Hand account is created. The owner can add their actual
bank accounts separately. - A separate P&L account is not included in
the current automatic-account procedure. Category 10 (PL) remains in the
category list; its exact account/closing-entry role is not finalized. -
Purchase Account is retained, but the selected perpetual-inventory
posting workflow normally debits Inventory for purchases rather than
Purchase Account.

## 3.2 Stored Procedure

The stored procedure has been prepared with this name:

`dbo.CreateDefaultEnterpriseAccounts`

It accepts `@EnterpriseId` and inserts the nine default accounts for
that enterprise with: - `IsSystemAccount = 1` - `Inactive = 0` -
`Deleted = 0`

It checks that the required categories exist and skips an account when
an active system account with the same enterprise, category, and name
already exists.

Test call (use an existing test enterprise ID only):

``` sql
EXEC dbo.CreateDefaultEnterpriseAccounts
    @EnterpriseId = 1;
```

Verify:

``` sql
SELECT Id, EnterpriseId, Category, Name, IsSystemAccount
FROM dbo.Accounts
WHERE EnterpriseId = 1
  AND IsSystemAccount = 1
  AND Deleted = 0
ORDER BY Category, Name;
```

**Integration status:** The procedure still needs to be connected to
enterprise creation in NestJS. The next implementation step is to call
it as part of the enterprise-creation workflow, ideally within the same
SQL transaction as the enterprise insert.

## 3.3 Protection Rules

1.  Automatically create the nine accounts for every new enterprise.
2.  Display them on the Accounts page.
3.  Allow the owner to open and view their ledgers.
4.  Do not allow normal users to edit or delete them.
5.  Use them automatically when recording relevant accounting
    transactions.
6.  Display a `System Account` label in the frontend.
7.  Hide or disable Edit and Delete actions.
8.  Enforce these restrictions in the backend as well, not only in the
    frontend.

# 4. Transactions and TransactionEntries

The financial ledger is based on two tables:

-   `Transactions`
-   `TransactionEntries`

The relationship is similar to:

-   Invoice header → Invoice items
-   Transaction header → Transaction entries

## 4.1 Transactions

The `Transactions` table represents one financial event.

Examples:

-   A purchase invoice is recorded.
-   A customer pays an invoice.
-   A supplier is paid.
-   An expense is recorded.
-   Money is transferred between cash and bank accounts.

Each financial event gets its own transaction header.

The same invoice may have multiple financial events over time.

For example:

-   Purchase invoice recorded on Monday.
-   Advance payment made on Monday.
-   Remaining payment made on Friday.

These events should have separate transaction headers where appropriate.

## 4.2 TransactionEntries

`TransactionEntries` stores the accounts affected by a transaction.

Each entry contains:

-   Account ID
-   Debit amount
-   Credit amount
-   Note
-   Enterprise ID
-   Transaction ID
-   Audit information

A transaction can have two or more entries.

## 4.3 Important Accounting Rule

Every posted transaction must balance:

**Total Debit = Total Credit**

The backend must calculate the totals and reject a transaction if the
debit and credit totals do not match.

The existing `TransactionEntries` table already has a check constraint
requiring exactly one side of each entry to be positive.

For each entry:

-   Debit positive, credit zero; OR
-   Credit positive, debit zero.

The backend must also validate that:

-   All entries belong to the same enterprise as the transaction.
-   All referenced accounts belong to that enterprise.
-   The transaction belongs to the authenticated enterprise.
-   Total debit equals total credit.

`Transactions.amount` stores the original source amount (for example,
the invoice or payment amount). It is not necessarily equal to the sum
of all debit entries or credit entries. A sales transaction may include
both revenue and cost-of-goods-sold entries, so its balanced entry
totals can be greater than the source invoice amount.

Transactions should be saved atomically with their entries.

------------------------------------------------------------------------

# 5. TransactionCategories

The old transaction-category records were replaced with the following
mapping:

    ID Name
  ---- ---------------------
     1 Opening
     2 Purchase
     3 Sales
     4 Purchase Return
     5 Sales Return
     6 Expense
     7 Income
     8 Account Transfer
     9 Employee Commission
    10 Account Adjustment

These IDs are the current agreed mapping.

Do not change or renumber them without discussing it first.

**Agreed payment classification:** - Supplier payment: transaction
category `2` (Purchase). - Customer receipt: transaction category `3`
(Sales). - Both payment transaction headers use `referenceTableId = 11`
(InvoicePayments) and `referenceId = InvoicePayments.id`.

Do not add separate Supplier Payment or Customer Receipt category IDs
unless this mapping is explicitly reconsidered.

------------------------------------------------------------------------

# 6. ReferenceTables

The `ReferenceTables` table identifies which source table a transaction
belongs to.

The current agreed mapping is:

    ID Name
  ---- -----------------
     1 Accounts
     2 Expenses
     3 Invoices
     4 Products
     5 PurchaseItems
     6 SalesItems
     7 ServiceProducts
     8 Services
     9 ServiceSales
    10 StockMovements
    11 InvoicePayments

Preserve these IDs.

## 6.1 How References Work

The transaction header contains:

-   `referenceTableId`
-   `referenceId`

`referenceTableId` identifies the source-table type.

`referenceId` identifies the actual record in that table.

Examples:

  Financial event      referenceTableId referenceId
  ------------------ ------------------ ---------------------
  Purchase invoice                    3 Purchase invoice ID
  Sales invoice                       3 Sales invoice ID
  Invoice payment                    11 InvoicePayments ID
  Expense                             2 Expense ID

This is a polymorphic reference.

`referenceId` cannot have one ordinary foreign key covering all the
different source tables.

Reports should use these references to open the original invoice,
payment, or other source record.

------------------------------------------------------------------------

# 7. Purchase Invoice Accounting -- Current Posting Direction

The earlier Rs. 50,000 example in which Purchase Account was debited and
Cash/Supplier were credited illustrated periodic-inventory accounting.
It is retained as historical discussion but is **not** the selected
posting method.

The current decision is perpetual inventory accounting. For a confirmed
purchase of goods: - Debit Inventory for the goods' purchase cost. -
Credit the supplier for the amount owed. - Record any cash/bank payment
as a separate payment event (or as part of the same atomic workflow when
paid immediately). - If an advance was paid before goods were received,
use Supplier Advances when the advance is paid and clear the advance
against the supplier when the purchase is confirmed.

The Purchase Account system account is still created as requested, but
normal perpetual-inventory purchase postings should use Inventory rather
than automatically debiting Purchase Account.

See Section 11 for the agreed inventory and FIFO decisions and Section
10 for order/confirmation behaviour.

# 8. Later Supplier Payment

Suppose the business later pays the remaining Rs. 20,000.

This is a separate financial event.

The original purchase transaction must remain unchanged.

## 8.1 Save InvoicePayments Record

A new record is inserted into `InvoicePayments`.

It contains:

-   Enterprise ID
-   Invoice ID
-   `paymentAccountId`: the cash/bank account used for the money
    movement.
-   `partyAccountId`: the supplier/customer/transporter on the other
    side; currently nullable.
-   `paymentPurpose`: `1` = Invoice Amount, `2` = Freight.
-   Amount
-   Payment date
-   Note
-   Added by
-   Audit fields

`partyAccountId` is nullable at present. Do not make it NOT NULL or
assume every invoice has a freight payment. If a freight payment is
recorded, the intended party should be identified in the application
workflow.

## 8.2 Create a New Transaction Header

  -----------------------------------------------------------------------
  Field                               Value
  ----------------------------------- -----------------------------------
  transactionCategoryId               2 (Purchase) for supplier payment;
                                      3 (Sales) for customer receipt

  referenceTableId                    11 (InvoicePayments)

  referenceId                         New InvoicePayments ID

  amount                              Rs. 20,000
  -----------------------------------------------------------------------

## 8.3 Transaction Entries

  Account                   Debit       Credit
  ------------------ ------------ ------------
  Supplier Account         20,000            0
  Cash Account                  0       20,000
  **Total**            **20,000**   **20,000**

### Explanation

**Supplier Account -- Debit Rs. 20,000**

Reduces the amount owed to the supplier.

**Cash Account -- Credit Rs. 20,000**

Records the cash paid.

After this payment:

-   Original purchase = Rs. 50,000
-   Total paid = Rs. 50,000
-   Outstanding = Rs. 0

The original purchase transaction remains unchanged.

The payment transaction records the later payment.

This separation is important for accurate financial history and
reporting.

------------------------------------------------------------------------

# 9. InvoicePayments Table

The existing `InvoicePayments` table supports:

-   Advance payments
-   Payments made when an invoice is created
-   Later partial payments
-   Final payments

Each payment is linked to an invoice.

The payment table should be the detailed source of payment history.

`Invoices.paidAmount` and `Invoices.balance` may be maintained as cached
totals, provided they remain consistent with non-deleted payment
records.

Whenever actual money moves:

1.  Save the InvoicePayments record.
2.  Create a corresponding transaction header (`Purchase` for supplier
    payment or `Sales` for customer receipt).
3.  Set `referenceTableId = 11` and `referenceId = InvoicePayments.id`.
4.  Create the necessary debit/credit entries.
5.  Save the payment, transaction header, and entries atomically.

`paymentPurpose = 1` is an invoice-amount payment and affects the
invoice's paid amount/balance. `paymentPurpose = 2` is a freight payment
and must not reduce the main supplier's goods-invoice balance. No
freight payment row is needed when no freight is paid. The freight party
can be the supplier or a separate transporter, as appropriate.

If an order has an actual advance payment, record the cash/bank movement
when the advance is paid. Do not record the same movement again when the
order is later confirmed.

------------------------------------------------------------------------

# 10. Purchase and Sales Invoice Structure

The existing `Invoices` table is intended to be shared by purchase and
sales invoices.

The existing `PurchaseItems` table stores purchase product lines.

`SalesItems` is listed in ReferenceTables, but its actual schema must be
inspected before implementation.

The proposed invoice categories are:

-   Purchase
-   Sales

The proposed additional columns are:

-   `isOrder BIT`
-   `isReturn BIT`
-   `fareAccountId INT NULL` (the account to whom freight is payable,
    which may be the supplier or a separate transporter).

These invoice columns have been discussed but have not yet been
confirmed as implemented. The existing `Invoices.fare` field represents
the freight amount.

## 10.1 Proposed Combinations

  Invoice Category     isOrder   isReturn Meaning
  ------------------ --------- ---------- -------------------------
  Purchase                   0          0 Confirmed purchase
  Purchase                   1          0 Purchase order
  Sales                      0          0 Confirmed sales invoice
  Sales                      1          0 Sales order
  Purchase                   0          1 Purchase return
  Sales                      0          1 Sales return

An order that has not been confirmed should not create purchase/sales
recognition or stock movements merely because it was entered.

When an order is confirmed, the same record can be updated to a
confirmed invoice using the actual received/delivered quantities.

No partial receiving workflow or separate receipt table is currently
planned.

Sales invoices should support both products and services.

------------------------------------------------------------------------

# 11. Inventory Accounting -- Agreed Decisions

The application will use **perpetual inventory accounting** and **FIFO
(First In, First Out)** costing.

## 11.1 Perpetual Inventory

-   Purchases of goods debit the Inventory asset account.
-   Sales revenue is credited to Sales Account.
-   When products are sold, Cost of Goods Sold is debited.
-   Inventory is credited for the cost of the sold products.
-   Stock quantity and stock value are tracked continuously.

Do not use the old periodic-inventory example in Section 7 as the new
posting workflow.

## 11.2 FIFO Costing

When a product is sold, consume the oldest available purchase stock
first.

An `InventoryCostAllocations` table is planned to preserve the exact
incoming stock batches used by each sales line. Its planned fields are:

-   `enterpriseId`
-   `id` (identity primary key)
-   `salesItemId`
-   `stockMovementId` (the incoming stock movement/batch)
-   `qty`
-   `ratePerUnit`
-   `totalCost`
-   `addedAt`
-   `deleted`

One sales line may consume quantities from multiple purchase batches, so
multiple allocation rows may be created for one sales item.

The FIFO allocation records are the basis for the Cost of Goods Sold
amount. `Products.lastPurchasePrice` is the latest original purchase
price; it is not the authoritative FIFO valuation.

## 11.3 Freight Treatment

Freight/delivery is treated as an expense, not capitalized into
inventory cost.

-   Debit Freight Expense when the freight cost is recognized.
-   Credit the supplier/transporter payable, or credit Cash/Bank if paid
    immediately.
-   FIFO inventory cost uses the original purchase price, not a
    freight-inclusive rate.
-   `ratePerUnitC` may be used as an estimated cost including allocated
    freight for pricing guidance, but it is not the FIFO accounting
    cost.

## 11.4 Stock Ledger

-   `StockMovements` is the authoritative quantity ledger.
-   `Products.currentStock` is a cached quantity, updated atomically and
    rebuildable from stock movements.
-   Incoming purchase stock records the original purchase cost in the
    stock movement.
-   Sales stock-out is valued through FIFO allocations.

## 11.5 Agreed Example

Purchase: - Quantity: 30 - Original purchase rate: Rs. 500 - Goods
total: Rs. 15,000 - Supplier payment: Rs. 7,000

Later sale: - Quantity sold: 5 - Selling rate: Rs. 600 - Sales total:
Rs. 3,000 - Customer pays the full Rs. 3,000.

Under FIFO: - Cost of goods sold = 5 × Rs. 500 = Rs. 2,500. - Remaining
stock = 25 units, valued at Rs. 12,500. - Gross profit on this sale
before other expenses = Rs. 500. - Supplier outstanding for the goods =
Rs. 8,000 (assuming no other charges/payments).

Freight, if any, is recorded separately as Freight Expense and does not
change the FIFO cost of this stock.

# 12. Reporting Requirements

Reports are a major part of this application.

The owner should be able to understand business performance and trace
individual financial events.

The reporting system should provide summary information and allow
drill-down into source records.

## 12.1 Account Ledger

Purpose: Show the complete financial history of an individual account.

Examples:

-   Supplier ledger
-   Customer ledger
-   Cash ledger
-   Bank ledger
-   Purchase Account ledger
-   Sales Account ledger

The report should include:

-   Date
-   Transaction number
-   Transaction category
-   Reference/source
-   Description or note
-   Debit
-   Credit
-   Running balance
-   Opening balance
-   Closing balance

Example:

A supplier ledger should show:

1.  Purchase invoice: Rs. 50,000 credit.
2.  Initial payment: Rs. 30,000 debit.
3.  Later payment: Rs. 20,000 debit.
4.  Remaining supplier balance: Rs. 0.

The owner should be able to open the purchase invoice or payment from
the ledger.

**Data source:** Transactions + TransactionEntries, joined with Accounts
and the relevant source records.

## 12.2 Day Book

Purpose: Show all financial transactions for a selected day or date
range.

It should include:

-   Transaction date
-   Transaction ID
-   Transaction category
-   Source reference
-   Total amount
-   Debit entries
-   Credit entries
-   Notes

Example:

On a particular day, the owner should be able to see:

-   Purchase invoices
-   Sales invoices
-   Supplier payments
-   Customer receipts
-   Expenses
-   Account transfers

The owner should be able to open each transaction and its source
document.

**Data source:** Transactions + TransactionEntries.

## 12.3 Purchase Register

Purpose: Show all purchase invoices.

It should include:

-   Invoice date
-   Invoice number
-   Supplier name
-   Subtotal
-   Discount
-   Additional charges/fare
-   Grand total
-   Paid amount
-   Outstanding balance

It should support:

-   Date filters
-   Supplier filters
-   Invoice status filters
-   Invoice details
-   Product-wise purchase details
-   Payment history

**Data source:** Invoices + PurchaseItems + Accounts + InvoicePayments.

## 12.4 Sales Register

Purpose: Show all sales invoices.

It should include:

-   Invoice date
-   Invoice number
-   Customer name
-   Subtotal
-   Discount
-   Additional charges
-   Grand total
-   Paid amount
-   Outstanding balance

It should support:

-   Date filters
-   Customer filters
-   Invoice status filters
-   Product-wise sales
-   Service-wise sales
-   Employee-wise service sales
-   Payment history

**Data source:** Invoices + SalesItems and service-sale records +
Accounts + InvoicePayments.

## 12.5 Expense Report

Purpose: Understand where business money is being spent.

It should include:

-   Expense date
-   Expense category/account
-   Description
-   Amount
-   Payment account
-   Reference
-   Notes

It should support date and category filters.

**Data source:** Expense records and their corresponding financial
transactions.

## 12.6 Stock Report

Purpose: Show product-wise stock movement and current stock.

It should include:

-   Product name
-   Opening quantity
-   Purchases/stock received
-   Sales/stock issued
-   Purchase returns
-   Sales returns
-   Stock adjustments
-   Closing quantity

The report should allow the owner to inspect individual stock movements
and their source invoices.

**Data source:** StockMovements.

`Products.currentStock` is a cached current quantity for fast screens,
not the only historical source.

## 12.7 Customer Receivables and Supplier Payables

Purpose: Show who owes money to the business and whom the business owes.

Customer report:

-   Customer name
-   Total sales
-   Total received
-   Outstanding amount
-   Invoice-wise balances
-   Payment history

Supplier report:

-   Supplier name
-   Total purchases
-   Total paid
-   Outstanding amount
-   Invoice-wise balances
-   Payment history

These reports should reconcile with account-ledger balances and invoice
payment information.

## 12.8 Profit & Loss Report

Purpose: Determine the actual profit or loss for a selected period.

A simplified calculation:

  Description                Amount
  -------------------- ------------
  Sales Revenue          Rs. 80,000
  Cost of Goods Sold     Rs. 50,000
  Gross Profit           Rs. 30,000
  Other Expenses          Rs. 5,000
  Net Profit             Rs. 25,000

The actual calculation must use the selected inventory accounting
method.

**Important:** Do not simply subtract every purchase from sales as if
every purchased product was sold. Unsold stock must be treated
correctly.

## 12.9 Freight / Delivery Expense Report

Purpose: Show freight costs separately from goods purchase cost.

It should include invoice, date, supplier/transporter, amount, payment
status, payment account, and source payment details. Freight payments
must not be included in the supplier's goods-invoice paid amount when
the freight party is separate.

**Data source:** Invoices, InvoicePayments (`paymentPurpose = 2`),
Accounts, and the related financial transactions.

## 12.10 Cash and Bank Book

Purpose: Track actual money received and paid.

It should include:

-   Cash received
-   Cash paid
-   Bank deposits
-   Bank withdrawals
-   Customer receipts
-   Supplier payments
-   Expenses
-   Account transfers
-   Opening and closing balances

Account transfers should not be counted as business income or expenses.

**Data source:** Transactions + TransactionEntries filtered by cash and
bank accounts.

------------------------------------------------------------------------

# 13. Reporting and Database Design Principles

The following principles should be followed when implementing reports.

1.  `Transactions` and `TransactionEntries` are the authoritative
    financial ledger.
2.  `Invoices` and invoice-item tables provide invoice and
    product/service details.
3.  `InvoicePayments` provides detailed payment history.
4.  `StockMovements` provides authoritative stock movement history.
5.  Every transaction should retain its source reference.
6.  Reports should allow navigation back to source invoices and
    payments.
7.  Every query must be filtered by `EnterpriseId`.
8.  Respect soft-delete flags.
9.  Validate that transactions, entries, accounts, and source records
    belong to the same enterprise.
10. Use `transactionDate` for the effective financial date.
11. Use `addedAt` for the date/time a record was entered into the
    system.
12. Use `DECIMAL(18,2)` or an appropriate decimal type for monetary
    values. Avoid FLOAT for money.
13. Reports should use the correct authoritative source rather than
    calculating balances from unrelated totals.
14. Financial transactions must remain balanced.
15. Corrections to posted transactions should be handled through
    controlled reversals or adjustments rather than silently changing
    historical ledger entries.

------------------------------------------------------------------------

# 14. Transactions Table -- Agreed Schema Direction

The existing `Transactions` table currently contains:

-   id
-   transactionCategoryId
-   referenceTableId
-   referenceId
-   amount
-   addedAt
-   addedBy
-   deleted

Changes confirmed as executed:

-   Added `enterpriseId INT NOT NULL`.
-   Changed `amount` to `DECIMAL(18,2) NOT NULL`.
-   Added unique constraint `UQ_Transactions_Enterprise_Id` on
    `(enterpriseId, id)`.
-   Replaced the old TransactionEntries-to-Transactions single-column
    foreign key with the enterprise-aware composite foreign key on
    `(enterpriseId, transactionId)` referencing `(enterpriseId, id)`.
-   Added index `IX_TransactionEntries_Enterprise_Transaction` on
    `(enterpriseId, transactionId)`.

The old test transaction records and their entries were deleted before
the migration was completed.

Still not confirmed as implemented: -
`transactionDate DATETIME NOT NULL`. - Making `transactionCategoryId`
NOT NULL. - Additional foreign keys to TransactionCategories and
ReferenceTables.

`Transactions.amount` stores the source amount, not the debit/credit
entry total. The backend separately validates that total debits equal
total credits.

## 14.1 TransactionEntries

The existing table contains:

-   id
-   enterpriseId
-   transactionId
-   accountId
-   debitAmount
-   creditAmount
-   note
-   addedAt
-   addedBy
-   deleted

Keep this basic structure.

The backend must enforce:

-   Correct enterprise ownership.
-   Valid account ownership.
-   Valid transaction ownership.
-   Balanced total debits and credits.

No transaction should be committed if its entries are unbalanced.

The enterprise-aware Transactions/TransactionEntries migration listed
above has been executed successfully. Other proposed schema changes
remain pending unless separately confirmed.

Never execute a full SSMS-generated CREATE TABLE script blindly. Such
scripts may contain DROP TABLE statements. Use carefully reviewed ALTER
scripts instead.

------------------------------------------------------------------------

# 15. Employee and Service Commission Requirements for Sales

The Sales Invoice module must eventually support services as well as
products.

For every service-sale line, preserve:

-   Employee ID
-   Applicable commission percentage
-   Calculated commission amount

Commission is calculated on the final actual selling price after
discounts, not the original/list price.

Example:

-   Original service price: Rs. 1,000
-   Discount: Rs. 200
-   Final selling price: Rs. 800
-   Employee commission: 60%
-   Employee commission amount: Rs. 480
-   Owner's share before other costs: Rs. 320

The commission percentage and calculated amount must be saved on the
service-sale line.

This is important because changing an employee's commission percentage
later must not change historical commission calculations.

The software should eventually support:

-   Weekly employee commission calculations.
-   Employee-wise eligible service sales.
-   Commission earned.
-   Previous unpaid commission.
-   Commission already paid.
-   Remaining payable commission.
-   Owner confirmation of commission payments.

Commission payments must be recorded in the financial ledger, not merely
by changing an employee balance.

------------------------------------------------------------------------

# 16. Important Existing Inventory Decisions

The following decisions were made earlier:

-   Keep `Products.currentStock`.
-   Use `StockMovements` as the authoritative inventory ledger.
-   Update currentStock atomically with stock movements.
-   Make currentStock rebuildable from stock movements.
-   Do not remove currentStock.

These decisions should be preserved during Purchase and Sales
implementation.

------------------------------------------------------------------------

# 17. Open Decisions -- Do Not Assume They Are Finalized

The following items still need discussion:

1.  **P&L account role:** Whether category 10 / a P&L account is used
    for period-closing entries or retained for compatibility. It is not
    included in the current nine-account creation procedure.
2.  **Invoice columns:** Confirm whether `isOrder`, `isReturn`, and
    `fareAccountId` have been added.
3.  **SalesItems schema:** Inspect the existing table before
    implementation.
4.  **StockMovements schema and movement-type lookup:** Inspect before
    implementing stock posting.
5.  **Current stock data types:** Products.currentStock and
    PurchaseItems quantities should be reviewed against decimal stock
    movement quantities before changing anything.
6.  **Cash and bank account mapping:** Confirm how `paymentAccountId`
    relates to Accounts and how the selected payment account is posted.
7.  **Freight payable workflow:** Finalize exact invoice balance and
    payment handling when freight is owed to a different transporter
    from the goods supplier.
8.  **Partial receiving:** No partial receiving workflow is currently
    planned; revisit only if needed.
9.  **Enterprise creation integration:** Call
    `dbo.CreateDefaultEnterpriseAccounts` from the NestJS
    enterprise-creation workflow and ensure it is atomic with enterprise
    creation.

Do not make these decisions silently.

------------------------------------------------------------------------

# 18. Recommended Development Sequence

The project deadline is 1 December 2026, so development should remain
practical and focused.

Recommended sequence:

1.  Connect the default-account stored procedure to enterprise creation
    in NestJS.
2.  Inspect the remaining invoice, item, and stock movement schemas.
3.  Complete Purchase Invoice creation and item saving.
4.  Implement supplier advance and invoice payment handling with
    financial ledger posting.
5.  Implement stock movements and FIFO batch records for confirmed
    purchases.
6.  Complete Sales Invoice creation with product and service lines.
7.  Implement customer receipts and sales ledger posting.
8.  Implement FIFO stock-out movements and Cost of Goods Sold.
9.  Integrate employee service commissions.
10. Implement essential reports.
11. Test the complete purchase, payment, sales, return, freight,
    expense, and reporting workflows.

Use database transactions to ensure related invoice, payment, ledger,
and stock changes are committed atomically.

------------------------------------------------------------------------

# 19. Instructions for Continuing This Project in a New ChatGPT Conversation

We are continuing my separate Business Solution application:

-   NestJS backend
-   React frontend
-   MSSQL database
-   `mssql` package, no ORM

Please read this document carefully before suggesting changes.

Important instructions:

1.  Preserve the existing Account Category IDs.
2.  Preserve the TransactionCategories IDs.
3.  Preserve the ReferenceTables IDs.
4.  Preserve the current nine automatically created system accounts
    listed in Section 3. Do not assume a P&L account is included in the
    procedure.
5.  Keep system accounts visible but protected from editing and
    deletion.
6.  Preserve the Transactions + TransactionEntries ledger design.
7.  Remember the Rs. 50,000 purchase example and the later Rs. 20,000
    payment example.
8.  Preserve the selected perpetual-inventory accounting method and FIFO
    costing documented in Sections 7 and 11.
9.  Do not assume pending database ALTER scripts have already been
    executed; verify the actual schema first.
10. Ask me for only the specific database schema or code snippets
    needed.
11. Do not ask me to resend the entire project structure or repeat
    decisions already documented here.
12. Explain accounting and coding step by step in simple English.
13. Keep the implementation practical and avoid unnecessary
    overengineering.

**Immediate next task (3 December 2026):** The Purchase Invoice frontend
has been assembled. Begin backend preparation by inspecting the actual
MSSQL schemas listed in Section 20. Then implement Purchase Invoice
draft saving, confirmed purchase posting, invoice payments, balanced
transaction entries, and stock movements as one carefully tested
workflow. The perpetual-inventory and FIFO decisions and payment
transaction-category mapping are already documented above; do not reopen
them unless a real schema or business-rule conflict is discovered.

------------------------------------------------------------------------

**End of documentation.**

------------------------------------------------------------------------

# 20. Progress Update -- 3 December 2026

This section records the latest implementation progress. It supplements
the earlier accounting and database decisions; it does not replace them.

## 20.1 Purchase Invoice Frontend -- Current Progress

A new Purchase Invoice frontend has been created separately from the
older invoice components.

Main page: -
`src/features/purchaseInvoices/pages/PurchaseInvoicesPage.jsx`

Components: - `PurchaseHeader.jsx` - `SupplierSection.jsx` -
`PurchaseItemsTable.jsx` - `PurchaseSummary.jsx` - `ProductDrawer.jsx` -
`CheckoutModal.jsx`

The frontend is currently working as a client-side form. Invoice
persistence is not connected yet because the purchase-invoice backend
has not been designed.

### Implemented frontend behaviour

1.  **Invoice header**
    -   Invoice date defaults to the current local date.
    -   History action is present; its backend/page workflow is not
        implemented yet.
    -   Save Draft action is in the header.
    -   Add Products opens the product drawer.
2.  **Supplier selection**
    -   Supplier search uses the existing Accounts API and `useAccounts`
        hook with account category ID `2`.
    -   Search results are displayed in a dropdown.
    -   Selecting a supplier stores its account ID, name, and phone in
        page state.
    -   Clearing the search allows the supplier list to be searched
        again.
    -   The selected supplier must be validated by the backend when
        saving.
3.  **Product selection**
    -   Product drawer uses the existing Products API and product hook.
    -   It currently requests regular products (`type: 'regular'`).
    -   Selecting a product adds it to the invoice item list.
    -   A product already present in the invoice is not added a second
        time by the current frontend handler.
    -   The default purchase rate is taken from `lastPurchasePrice` when
        available; the user can edit the rate.
4.  **Purchase item table**
    -   The current UI supports boxes, loose pieces, pieces per box,
        rate per box, calculated quantity, and line total.
    -   Current calculation:
        -   Quantity = boxes × pieces per box + loose pieces.
        -   Line total = boxes × rate per box + (rate per box ÷ pieces
            per box) × loose pieces.
    -   Item quantity and amount calculations are currently performed in
        the frontend.
    -   The backend must recalculate all quantities and monetary totals
        from validated input. It must never trust client-calculated
        totals as authoritative.
    -   The current UI assumes the box/piece model. Before final API
        validation is written, decide how unit-only products should be
        represented (for example, one piece per pack or a different unit
        mode). Do not silently assume every product is sold or purchased
        in boxes.
5.  **Purchase summary**
    -   Subtotal is calculated from item totals.
    -   Discount and freight are editable.
    -   Grand total is calculated as subtotal − discount + freight.
    -   Paid amount is displayed from payment entries and is not
        manually editable in the summary.
    -   Remaining balance is calculated from grand total − applicable
        invoice payments.
    -   The backend must calculate and persist authoritative totals and
        balances.
6.  **Checkout and payment entry**
    -   Checkout modal uses Accounts category `8` (Cash in hand) and
        category `9` (Bank Accounts).
    -   Inactive payment accounts are excluded from the selectable list.
    -   Cash account selection and bank-account selection are supported.
    -   Multiple payment entries can be added.
    -   The user can distribute a payment across available payment
        accounts.
    -   The modal calculates total paid, remaining amount, and
        overpayment.
    -   The frontend prevents applying an overpayment.
    -   Payment entries are currently held in frontend state only. No
        `InvoicePayments` rows or financial transactions are created
        yet.
    -   Category `15` (Current Assets) is not a payment source. Only
        valid cash/bank accounts should be accepted as
        `paymentAccountId` for this checkout flow.
7.  **Page actions**
    -   Clear resets the current form.
    -   Checkout opens the payment modal.
    -   Save Purchase is present but its API is not connected.
    -   Save Draft checks that at least one product has been added, but
        the draft API is not connected.
    -   Supplier/date validation beyond the current frontend checks must
        be defined by the backend workflow.

### Important frontend limitation

The frontend is not the accounting authority. The server must
independently validate: - Enterprise ownership of supplier, products,
and payment accounts. - Product eligibility and active status. -
Quantity and rate values. - Discount and freight values. - Duplicate or
invalid invoice lines. - Payment amounts and payment-account
categories. - Invoice totals, paid amount, and balance. - Whether the
invoice status allows the requested operation.

The frontend may show calculated values for a responsive user
experience, but the server must recalculate and save the authoritative
values.

------------------------------------------------------------------------

# 21. Purchase Invoice Backend -- Required Scope

The first backend milestone is the Purchase Invoice workflow. Keep the
implementation inside the existing NestJS + MSSQL (`mssql`)
architecture. Do not introduce an ORM.

A possible module structure is:

``` text
src/
  purchase-invoices/
    purchase-invoices.module.js
    purchase-invoices.controller.js
    purchase-invoices.service.js
    dto/
      create-purchase-draft.dto.js
      update-purchase-draft.dto.js
      create-purchase-invoice.dto.js
      add-invoice-payment.dto.js
      get-purchase-invoices-query.dto.js
    helpers/
      purchase-calculation.js
      purchase-posting.js
```

This is a suggested structure, not a requirement to create every file
before the database schema is inspected. Follow the existing project
naming and module conventions.

## 21.1 API Endpoints Needed

The exact routes can be adjusted to match existing application
conventions. The following is the intended capability set.

  -----------------------------------------------------------------------------------
  Method                  Suggested endpoint                  Purpose
  ----------------------- ----------------------------------- -----------------------
  POST                    `/purchase-invoices/drafts`         Create a draft with
                                                              supplier, date, items,
                                                              discount, freight, and
                                                              remarks

  PATCH                   `/purchase-invoices/drafts/:id`     Update an editable
                                                              draft

  GET                     `/purchase-invoices`                List and filter drafts,
                                                              orders, and confirmed
                                                              purchase invoices

  GET                     `/purchase-invoices/:id`            Fetch one invoice with
                                                              supplier, items,
                                                              totals, and payment
                                                              history

  POST                    `/purchase-invoices`                Create and post a
                                                              confirmed purchase
                                                              invoice

  POST                    `/purchase-invoices/:id/confirm`    Convert an eligible
                                                              order into a confirmed
                                                              purchase, if the chosen
                                                              status workflow uses
                                                              orders

  POST                    `/purchase-invoices/:id/payments`   Record a supplier
                                                              payment or advance
                                                              payment

  GET                     `/purchase-invoices/:id/payments`   Return payment history
                                                              for an invoice

  POST                    `/purchase-invoices/:id/cancel`     Controlled
                                                              cancellation/reversal
                                                              workflow, to be
                                                              designed before
                                                              enabling
  -----------------------------------------------------------------------------------

Do not expose a generic endpoint that lets the frontend directly create
arbitrary Transactions, TransactionEntries, or StockMovements. Those
records must be created by trusted server-side business workflows.

## 21.2 Data Expected from the Current Frontend

The purchase form currently collects the following information:

### Invoice header

-   Invoice date
-   Supplier account ID
-   Discount
-   Freight amount
-   Remarks

### Purchase item rows

-   Product ID
-   Boxes
-   Loose pieces
-   Pieces per box
-   Purchase rate per box

The frontend currently also calculates: - Total quantity - Line total -
Subtotal - Grand total

These calculated fields may be sent for display/debugging if useful, but
the backend must recalculate them. Prefer sending the user-entered
values and treating server calculations as authoritative.

### Payment rows

-   Payment account ID (cash or bank account)
-   Amount
-   Payment date
-   Note
-   Payment purpose, once the UI exposes the agreed purpose

The current checkout modal does not yet expose all payment metadata
required by the database workflow. In particular, payment purpose and
freight-party selection need to be handled deliberately. Do not guess
these values on the server.

## 21.3 Server-side Validation

Every endpoint must derive `EnterpriseId` and user identity from the
authenticated request context, not from a client-supplied enterprise ID.

Validate: 1. Supplier exists, belongs to the authenticated enterprise,
is not deleted, is not inactive, and is in supplier category `2`. 2.
Each product exists, belongs to the same enterprise, is not deleted, and
is eligible for purchase. 3. All item quantities are valid and
non-negative. Decide whether zero-quantity rows are rejected or removed.
4. Pieces per box is a valid positive integer when the box/piece model
applies. 5. Rates, discount, freight, and payment amounts are
non-negative. 6. Monetary values use decimal-safe calculations and SQL
`DECIMAL`, not JavaScript floating-point values as the final accounting
authority. 7. Payment accounts belong to the same enterprise, are
active, and have category `8` or `9`. 8. The same product is not
accidentally duplicated in a request unless duplicate lines are
intentionally supported. 9. The invoice status permits the requested
update, confirmation, or payment. 10. A payment cannot be applied to a
different enterprise's invoice or account. 11. A payment must not be
silently treated as a goods payment when it is actually a freight
payment. 12. The server recalculates subtotal, discount, freight, grand
total, paid amount, and balance.

Use parameterized SQL queries throughout.

------------------------------------------------------------------------

# 22. Draft, Order, and Confirmed Purchase Workflow

The frontend now has a Save Draft action. The broader document workflow
still needs a final database decision.

The current discussion has considered an `InvoiceStatuses` lookup table
and an `InvoiceStatusId` on `Invoices`, with possible statuses such as
Draft, Ordered, and Confirmed. This is not yet confirmed as implemented.
The existing `isOrder` column is mentioned in earlier planning, but its
actual presence must be checked.

Before implementation, decide whether to: - Continue using the existing
`isOrder` field plus another status field; or - Use one status lookup as
the authoritative workflow state.

Avoid keeping multiple fields that can contradict each other.

### Draft

A draft: - Can be saved without creating stock movements. - Must not
create purchase-recognition ledger entries. - Can be edited while it
remains a draft. - Can be deleted or cancelled according to a defined
draft policy. - May have no supplier only if the business explicitly
allows incomplete drafts. The current frontend does not yet enforce
supplier selection, so this must be decided before final validation.

### Order

An order represents goods requested from a supplier but not yet
received.

An unconfirmed order: - Must not increase stock. - Must not debit
Inventory for goods not yet received. - Must not create the normal
purchase-recognition transaction. - May have an advance payment if money
is actually paid. - Must retain the advance payment's real cash/bank
movement at the time it occurs.

### Confirmed purchase

When goods are received and the purchase is confirmed: - Validate the
received quantities and rates. - Create the purchase stock-in
movements. - Create the purchase accounting transaction. - Apply any
earlier supplier advance against the supplier payable. - Do not record
an earlier advance's cash movement a second time. - Update invoice
totals and payment/balance caches consistently.

The current plan does not include partial receiving. Do not build
partial receiving unless the user explicitly changes this requirement.

### Order conversion decision still required

The earlier discussion considered either updating the order record to
confirmed or creating a new purchase invoice linked to the order through
a source-invoice relationship. This is not finalized. Decide this before
building the confirmation endpoint, because it affects audit history,
invoice numbering, and source references.

------------------------------------------------------------------------

# 23. Purchase Accounting and Transaction Posting

Use the selected perpetual-inventory accounting method documented in
Sections 7 and 11.

All invoice, payment, transaction, transaction-entry, and stock changes
that form one business operation must be saved inside an MSSQL database
transaction.

## 23.1 Confirmed Purchase Posting

For a confirmed goods purchase, the normal accounting effect is:

  Account                                                                     Debit                   Credit
  ---------------------------------- ---------------------------------------------- ------------------------
  Inventory system account                                     Goods purchase value                        0
  Supplier account                                                                0      Unpaid goods amount
  Supplier account                     Paid/advance amount applied to this purchase                        0
  Supplier Advances system account                                                0   Advance amount cleared
  **Totals**                                                       **Must balance**         **Must balance**

The exact entries depend on whether the supplier was already paid
through a prior advance or is being paid at confirmation.

A simpler purchase with no advance and no immediate payment is:

  Account            Debit       Credit
  ----------- ------------ ------------
  Inventory         15,000            0
  Supplier               0       15,000
  **Total**     **15,000**   **15,000**

Do not debit Purchase Account for normal goods purchases under the
selected perpetual-inventory workflow.

## 23.2 Supplier Payment After Invoice

When the supplier is paid later, create: 1. An `InvoicePayments` record.
2. A `Transactions` header with category `2` (Purchase), reference table
`11` (InvoicePayments), and reference ID equal to the new payment row
ID. 3. `TransactionEntries`: - Debit Supplier account. - Credit selected
Cash or Bank account.

Example payment of Rs. 7,000:

  Account           Debit      Credit
  ----------- ----------- -----------
  Supplier          7,000           0
  Cash/Bank             0       7,000
  **Total**     **7,000**   **7,000**

The original purchase transaction must not be edited when a later
payment occurs.

## 23.3 Advance Payment Before Goods Are Received

When an advance is paid against an order: - Insert the payment record
and link it to the order/invoice according to the chosen order model. -
Debit Supplier Advances. - Credit the selected Cash/Bank account. -
Create the payment transaction with the agreed Purchase category and
InvoicePayments reference. - Do not create stock-in movements for the
order.

When the purchase is later confirmed: - Debit Inventory for received
goods. - Credit Supplier for the gross payable amount. - Debit Supplier
for the advance amount being applied. - Credit Supplier Advances to
clear the advance asset.

The advance's original cash/bank credit must not be repeated.

## 23.4 Freight

Freight is separate from the goods inventory cost under the selected
policy.

-   Freight is recorded as Freight Expense.
-   If unpaid, credit the relevant payable account.
-   If paid, credit the selected Cash/Bank account.
-   If paid later, record the actual payment as a separate event.
-   Freight payment purpose `2` must not reduce the goods supplier
    invoice paid amount.
-   `fareAccountId` and the identity of the freight party must be
    validated if freight is payable to a separate transporter.

The UI and backend must agree on whether freight is merely an invoice
charge, an accrued expense, an immediate payment, or a later payment. Do
not create duplicate freight expense entries when a later payment is
recorded.

## 23.5 Transaction Safety Rules

For every posting: - Use the authenticated enterprise ID. - Validate
every referenced account and source record. - Insert the transaction
header and all entries in the same SQL transaction as the source
event. - Calculate debit and credit totals on the server. - Reject an
unbalanced transaction. - Do not trust frontend-supplied debit/credit
entries. - Keep `referenceTableId` and `referenceId` consistent with the
source record. - Store the effective financial date in `transactionDate`
once that column is confirmed/added. - Keep `addedAt` as the system
entry timestamp. - Do not silently edit posted historical transactions.
Use a controlled reversal/adjustment workflow.

------------------------------------------------------------------------

# 24. Stock Movement and FIFO Backend Requirements

`StockMovements` remains the authoritative stock quantity ledger.
`Products.currentStock` is a cached value that must be updated
atomically and be rebuildable from the ledger.

## 24.1 Purchase Stock-In

For each confirmed purchase item: - Convert boxes and loose pieces into
the product's base stock quantity. - Insert an incoming stock movement
with the source purchase invoice/item reference. - Store the quantity
received. - Store the original purchase cost per base unit. - Update
`Products.currentStock` in the same database transaction. - Ensure the
movement type identifies a purchase receipt. - Do not create stock-in
for drafts or unconfirmed orders.

The backend must establish the exact `StockMovements` columns and
movement-type lookup values before writing this logic.

## 24.2 FIFO Cost Layers

Each incoming purchase batch must remain identifiable so that later
sales consume the oldest available stock first.

The planned `InventoryCostAllocations` table records which incoming
stock movement(s) were consumed by each sales item.

For one sales line: - FIFO may consume stock from multiple incoming
batches. - Create one allocation row per consumed batch. - Store
allocated quantity, original cost per unit, and total cost. - The sum of
allocation quantities must equal the sales line's stock quantity. - The
sum of allocation costs becomes that line's Cost of Goods Sold.

`Products.lastPurchasePrice` is informational/latest-price data, not the
authoritative FIFO cost.

## 24.3 Sales Stock-Out and Accounting

When sales backend is implemented: - Validate available stock according
to the chosen negative-stock policy. - Consume FIFO layers in
chronological order. - Insert stock-out movements. - Insert FIFO
cost-allocation rows. - Decrease `Products.currentStock`. - Debit Cost
of Goods Sold. - Credit Inventory. - Credit Sales Account for sales
revenue, with the appropriate customer/cash/bank debit entries. - Save
invoice, items, stock movements, cost allocations, transaction header,
and transaction entries atomically.

The negative-stock policy is still an explicit decision. Do not assume
whether stock below zero is allowed.

## 24.4 Inventory Concurrency

Two users may attempt to sell the same remaining stock at the same time.
FIFO allocation and current-stock updates must therefore be
concurrency-safe.

Use appropriate SQL transaction isolation/locking for the actual schema
and query pattern. Lock or otherwise serialize the eligible FIFO stock
layers while allocating them. Recheck available quantity inside the
transaction before committing.

Do not calculate FIFO availability only in the frontend or before
opening the database transaction.

------------------------------------------------------------------------

# 25. Backend Schema Inspection Checklist -- Required Before Coding

The next step is to inspect the real database schema. Do not write
migration scripts based only on the proposed fields in this document.

Please provide the actual `CREATE TABLE` scripts or equivalent
column/constraint information for the following, in this order:

## Priority 1 -- Purchase workflow

1.  `Invoices`
    -   All columns, data types, nullability, defaults, primary key,
        foreign keys, indexes, and check constraints.
2.  `PurchaseItems`
    -   All columns, data types, nullability, keys, and constraints.
3.  `InvoicePayments`
    -   All columns, data types, nullability, keys, and constraints.
4.  Invoice category lookup table and its existing rows.
5.  If already created, `InvoiceStatuses` and its existing rows.

## Priority 2 -- Inventory workflow

6.  `StockMovements`
    -   All columns, data types, keys, and constraints.
7.  Stock movement type lookup table and its existing rows.
8.  `Products`
    -   At least the full relevant schema for `currentStock`, `unit`,
        `isServiceProduct`, `usesPerUnit`, `lastPurchasePrice`,
        `avgPurchasePrice`, and any quantity/cost fields.
9.  `InventoryCostAllocations`, if it already exists. If it does not
    exist, confirm that; do not create it until the sales/FIFO schema is
    designed.

## Priority 3 -- Financial ledger

10. `Transactions` and `TransactionEntries` actual current schemas,
    including the status of `transactionDate` and all foreign keys.
11. `TransactionCategories` and `ReferenceTables` rows, to verify the
    documented IDs.
12. `Accounts` relevant columns, especially `EnterpriseId`, `Category`,
    `Inactive`, `Deleted`, and `IsSystemAccount`.

Also provide the existing NestJS code for: - The
module/controller/service pattern used by the Accounts or Products
module. - The database transaction helper/pool usage. - The
authenticated request/user context shape used to obtain the current
`EnterpriseId` and user ID.

Do not send the whole project. Start with the Priority 1 table scripts.
We will request the next group when needed.

------------------------------------------------------------------------

# 26. Purchase Backend Implementation Sequence

After the schemas are inspected, implement in small, testable stages.

1.  Confirm invoice status/order design and product quantity-unit model.
2.  Create DTOs and validation for draft and purchase payloads.
3.  Implement server-side purchase calculations using decimal-safe
    arithmetic.
4.  Implement draft create, update, detail, and list APIs.
5.  Implement confirmed purchase posting:
    -   Validate supplier and products.
    -   Recalculate all item and invoice totals.
    -   Insert/update invoice and purchase items.
    -   Insert purchase stock movements.
    -   Update product current stock.
    -   Create balanced purchase transaction and entries.
    -   Commit everything atomically.
6.  Implement payment posting:
    -   Validate invoice and payment account.
    -   Insert InvoicePayments.
    -   Create balanced payment transaction and entries.
    -   Update invoice paid amount/balance caches.
    -   Commit atomically.
7.  Implement advance payment handling for orders without stock posting.
8.  Implement freight accounting and payment-purpose handling.
9.  Add cancellation/reversal rules before exposing cancellation in the
    UI.
10. Connect the frontend APIs and test each operation.
11. Only after purchase flow is reliable, begin the Sales Invoice
    backend and FIFO stock-out workflow.

## 26.1 Essential Purchase Test Scenarios

Use a test enterprise and test data. Verify both database rows and
resulting ledgers.

**Scenario A -- Purchase on credit** - Buy 30 units at Rs. 500 each. -
Goods value = Rs. 15,000. - No payment. - Expected: Inventory debit Rs.
15,000; Supplier credit Rs. 15,000; stock increases by 30; no cash
movement.

**Scenario B -- Partial supplier payment** - Pay Rs. 7,000 from Cash
after Scenario A. - Expected: Supplier debit Rs. 7,000; Cash credit Rs.
7,000. - Supplier goods balance = Rs. 8,000. - Stock remains 30; payment
does not create another stock movement.

**Scenario C -- Later customer sale (for the future Sales module)** -
Sell 5 units at Rs. 600 each. - Sales value = Rs. 3,000. - Customer pays
in full. - Expected FIFO cost = Rs. 2,500; remaining stock = 25;
inventory value for this batch = Rs. 12,500; gross profit before other
expenses = Rs. 500. - Sales revenue and customer/cash receipt entries
must balance. - Cost of Goods Sold debit Rs. 2,500 and Inventory credit
Rs. 2,500.

**Scenario D -- Advance paid against an order** - Create an order for
goods not yet received. - Pay an advance from Cash. - Expected: Supplier
Advances debit and Cash credit; no purchase stock movement; no Inventory
debit for unreceived goods. - Confirm the purchase later. - Expected:
advance is applied to Supplier payable and Supplier Advances is cleared;
the original cash movement is not duplicated.

**Scenario E -- Draft** - Save a draft with item rows. - Expected: draft
and item rows exist; no Transactions, TransactionEntries, or
StockMovements are created.

**Scenario F -- Tenant isolation** - Attempt to save a supplier,
product, invoice, or payment account belonging to another enterprise. -
Expected: reject the request and create no partial records.

**Scenario G -- Atomic rollback** - Force a failure during
transaction-entry or stock-movement insertion. - Expected: invoice,
items, payments, transaction entries, stock movements, and cached stock
changes from that operation all roll back together.

------------------------------------------------------------------------

# 27. Updated Immediate Next Step

The Purchase Invoice frontend is assembled and its current supplier
search, product selection, item calculations, summary, and checkout
interactions are working on the client side. Backend persistence and
accounting posting are not yet connected.

**Start by sending the actual `Invoices`, `PurchaseItems`, and
`InvoicePayments` table scripts.** We will inspect them first, identify
only the required schema changes, and then build the NestJS Purchase
Invoice module step by step.

Keep all earlier agreed category IDs, transaction category IDs,
reference table IDs, system accounts, perpetual-inventory rules, FIFO
costing, and payment-reference rules unchanged unless a concrete schema
conflict requires a deliberate discussion.
