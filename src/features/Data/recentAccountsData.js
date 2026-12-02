
export const recentAccountsData = {
  // 1 - Customers
  1: [
    {
      id: 101,
      name: 'Ahmed Traders',
      mobileNo: '03001234567',
      phoneNo: '061542546',
      cnicNo: '35202-1234567-1',
      associatedCategory: 1,
      ntnNo: '1234567-8',
      strnNo: '1234567890123',
      countryId: 1,
      creditLimit: 50000,
      address: 'Model Town, Lahore',
      remarks: 'Regular customer',
      accountOB: 25000,
      balanceType: 'DR',
      contactPerson: 'Ahmed Ali',
      cpContactNo: '03001234567',
      cpEmailAddress: 'ahmed@example.com',
    },
    {
      id: 102,
      name: 'Bilal Enterprises',
      mobileNo: '03217654321',
      phoneNo: '',
      cnicNo: '35202-7654321-1',
      associatedCategory: 2,
      ntnNo: '7654321-8',
      strnNo: '9876543210123',
      countryId: 1,
      creditLimit: 100000,
      address: 'Gulberg, Lahore',
      remarks: '',
      accountOB: 10000,
      balanceType: 'CR',
      contactPerson: 'Bilal Ahmed',
      cpContactNo: '03217654321',
      cpEmailAddress: 'bilal@example.com',
    },
  ],

  // 2 - Suppliers
  2: [
    {
      id: 201,
      name: 'Ali Suppliers',
      mobileNo: '03001112233',
      phoneNo: '0421234567',
      cnicNo: '35202-1112223-1',
      countryId: 1,
      ntnNo: '1112223-8',
      strnNo: '1112223334445',
      address: 'Shah Alam Market, Lahore',
      remarks: '',
      accountOB: 15000,
      balanceType: 'CR',
      inactive: false,
      contactPerson: 'Ali Raza',
      cpContactNo: '03001112233',
      cpEmailAddress: 'ali@example.com',
    },
    {
      id: 202,
      name: 'Modern Distributors',
      mobileNo: '03112223344',
      phoneNo: '',
      cnicNo: '',
      countryId: 1,
      ntnNo: '',
      strnNo: '',
      address: 'Brandreth Road, Lahore',
      remarks: 'Main distributor',
      accountOB: 30000,
      balanceType: 'DR',
      inactive: false,
      contactPerson: 'Usman',
      cpContactNo: '03112223344',
      cpEmailAddress: '',
    },
  ],

  // 3 - Employees
  3: [
    {
      id: 301,
      name: 'Muhammad Usman',
      mobileNo: '03005556677',
      associatedCategory: 1,
      address: 'Johar Town, Lahore',
      remarks: '',
      cnicNo: '35202-5556667-1',
      phoneNo: '',
      basicSalary: 45000,
      fuelAllowance: 5000,
      mobileAllowance: 1000,
      accountOB: 0,
      balanceType: 'DR',
      inactive: false,
      dutyTimeIn: '09:00',
      dutyTimeOut: '18:00',
    },
  ],

  // 4 - Expenses
  4: [
    {
      id: 401,
      name: 'Electricity Expense',
      associatedCategory: 1,
    },
  ],

  // 5 - Investors
  5: [
    {
      id: 501,
      name: 'Usman Ahmed',
      mobileNo: '03001239876',
      phoneNo: '',
      cnicNo: '35202-1239876-1',
      address: 'Lahore',
      remarks: '',
      accountOB: 50000,
      balanceType: 'CR',
    },
  ],

  // 6 - Miscellaneous
  6: [
    {
      id: 601,
      name: 'Office Maintenance Contact',
      mobileNo: '03009998877',
      cnicNo: '',
      address: 'Lahore',
      accountOB: 0,
      balanceType: 'DR',
      remarks: '',
      inactive: false,
    },
  ],

  // 7 - Fixed Assets
  7: [
    {
      id: 701,
      name: 'Office Furniture',
      openingValue: 250000,
      annualDepreciationRate: 10,
      inactive: false,
    },
  ],

  // 8 - Cash in Hand
  8: [
    {
      id: 801,
      name: 'Main Cash Account',
      accountOB: 50000,
      balanceType: 'DR',
      inactive: false,
    },
  ],

  // 9 - Bank Accounts
  9: [
    {
      id: 901,
      name: 'HBL Business Account',
      accountNo: '012345678901',
      ibanNo: 'PK36HABB0000123456789012',
      branchCode: '0123',
      businessAddress: 'Gulberg, Lahore',
      phoneNo: '04211111111',
      accountOB: 150000,
      balanceType: 'DR',
      inactive: false,
      contactPerson: 'Bank Officer',
      cpContactNo: '03001112233',
      cpEmailAddress: 'bank@example.com',
    },
  ],

  // 10 - PL
  10: [
    {
      id: 1001,
      name: 'Profit and Loss Account',
      accountOB: 0,
      balanceType: 'CR',
    },
  ],

  // 11 - Warehouses
  11: [
    {
      id: 1101,
      name: 'Main Warehouse',
      address: 'Industrial Area, Lahore',
    },
  ],

  // 12 - Purchase Account
  12: [
    {
      id: 1201,
      name: 'Purchase Account',
      accountOB: 0,
      balanceType: 'DR',
    },
  ],

  // 13 - Sales Account
  13: [
    {
      id: 1301,
      name: 'Sales Account',
      accountOB: 0,
      balanceType: 'CR',
    },
  ],

  // 14 - Goods Transporters
  14: [
    {
      id: 1401,
      name: 'City Cargo Services',
      mobileNo: '03007778899',
      phoneNo: '',
      cnicNo: '',
      ntnNo: '',
      strnNo: '',
      address: 'Lahore',
      remarks: '',
      accountOB: 10000,
      balanceType: 'CR',
      inactive: false,
    },
  ],
};
