
const commonFields = {
  name: {
    name: 'name',
    label: 'Name',
    type: 'text',
    required: true,
    placeholder: 'Enter name',
  },

  mobileNo: {
    name: 'mobileNo',
    label: 'Mobile No',
    type: 'tel',
    placeholder: 'Enter mobile number',
  },

  phoneNo: {
    name: 'phoneNo',
    label: 'Phone No',
    type: 'tel',
    placeholder: 'Enter phone number',
  },

  cnicNo: {
    name: 'cnicNo',
    label: 'CNIC No',
    type: 'text',
    placeholder: 'XXXXX-XXXXXXX-X',
  },

  ntnNo: {
    name: 'ntnNo',
    label: 'NTN No',
    type: 'text',
  },

  strnNo: {
    name: 'strnNo',
    label: 'STRN No',
    type: 'text',
  },

  address: {
    name: 'address',
    label: 'Address',
    type: 'textarea',
    placeholder: 'Enter address',
  },

  remarks: {
    name: 'remarks',
    label: 'Remarks',
    type: 'textarea',
    placeholder: 'Enter remarks',
  },

  accountOB: {
    name: 'accountOB',
    label: 'Account Opening Balance',
    type: 'opening-balance',
    defaultValue: 0,
  },

  inactive: {
    name: 'inactive',
    label: 'Inactive',
    type: 'checkbox',
    defaultValue: false,
  },

  countryId: {
    name: 'countryId',
    label: 'Country',
    type: 'select',
    optionsKey: 'countries',
    placeholder: 'Select country',
  },

  contactPerson: {
    name: 'contactPerson',
    label: 'Contact Person Name',
    type: 'text',
  },

  cpContactNo: {
    name: 'cpContactNo',
    label: 'Contact',
    type: 'tel',
  },

  cpEmailAddress: {
    name: 'cpEmailAddress',
    label: 'Email Address',
    type: 'email',
  },
};

const accountFormConfig = {
  // 1 - Customers
  1: {
    title: 'Customer',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          commonFields.mobileNo,
          commonFields.phoneNo,
          commonFields.cnicNo,
          {
            name: 'associatedCategory',
            label: 'Customer Category',
            type: 'select',
            optionsKey: 'customerCategories',
            placeholder: 'Select customer category',
          },
          commonFields.countryId,
        ],
      },
      {
        title: 'Tax & Financial Information',
        fields: [
          commonFields.ntnNo,
          commonFields.strnNo,
          {
            name: 'creditLimit',
            label: 'Credit Limit',
            type: 'number',
            min: 0,
            defaultValue: 0,
          },
          commonFields.accountOB,
        ],
      },
      {
        title: 'Address & Remarks',
        fields: [commonFields.address, commonFields.remarks],
      },
      {
        title: 'Contact Person Details',
        fields: [
          commonFields.contactPerson,
          commonFields.cpContactNo,
          commonFields.cpEmailAddress,
        ],
      },
    ],
  },

  // 2 - Suppliers
  2: {
    title: 'Supplier',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          commonFields.mobileNo,
          commonFields.phoneNo,
          commonFields.cnicNo,
          commonFields.countryId,
        ],
      },
      {
        title: 'Tax Information',
        fields: [commonFields.ntnNo, commonFields.strnNo],
      },
      {
        title: 'Address & Remarks',
        fields: [commonFields.address, commonFields.remarks],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
      {
        title: 'Contact Person Details',
        fields: [
          commonFields.contactPerson,
          commonFields.cpContactNo,
          commonFields.cpEmailAddress,
        ],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },

  // 3 - Employees
  3: {
    title: 'Employee',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          {
            name: 'employeeCategoryId',
            label: 'Employee Category',
            type: 'select',
            optionsKey: 'employeeCategories',
            placeholder: 'Select employee category',
          },
          commonFields.cnicNo,
          commonFields.phoneNo,
          commonFields.mobileNo,
          commonFields.countryId,
        ],
      },
      {
        title: 'Address & Remarks',
        fields: [
          commonFields.address,
          commonFields.remarks,
        ],
      },
      {
        title: 'Employment Information',
        fields: [
          {
            name: 'joinDate',
            label: 'Joining Date',
            type: 'date',
          },
          {
            name: 'basicSalary',
            label: 'Basic Salary',
            type: 'number',
            min: 0,
            defaultValue: 0,
          },
          {
            name: 'fuelAllowance',
            label: 'Fuel Allowance',
            type: 'number',
            min: 0,
            defaultValue: 0,
          },
          {
            name: 'mobileAllowance',
            label: 'Mobile Allowance',
            type: 'number',
            min: 0,
            defaultValue: 0,
          },
        ],
      },
      {
        title: 'Duty Timing',
        fields: [
          {
            name: 'dutyTimeIn',
            label: 'Time In',
            type: 'time',
          },
          {
            name: 'dutyTimeOut',
            label: 'Time Out',
            type: 'time',
          },
        ],
      },
      {
        title: 'Account Opening',
        fields: [
          commonFields.accountOB,
        ],
      },
      {
        title: 'Status',
        fields: [
          {
            name: 'accountInactive',
            label: 'Inactive (Account)',
            type: 'checkbox',
            defaultValue: false,
          },
          {
            name: 'employeeInactive',
            label: 'Inactive (Employee)',
            type: 'checkbox',
            defaultValue: false,
          },
        ],
      },
    ],
  },

  // 4 - Expenses
  4: {
    title: 'Expense',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Classification',
        fields: [
          {
            name: 'associatedCategory',
            label: 'Expense Category',
            type: 'select',
            optionsKey: 'expenseCategories',
            placeholder: 'Select expense category',
          },
        ],
      },
    ],
  },

  // 5 - Investors
  5: {
    title: 'Investor',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          commonFields.mobileNo,
          commonFields.phoneNo,
          commonFields.cnicNo,
        ],
      },
      {
        title: 'Address & Remarks',
        fields: [commonFields.address, commonFields.remarks],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
    ],
  },

  // 6 - Miscellaneous
  6: {
    title: 'Miscellaneous',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          commonFields.address,
          commonFields.mobileNo,
          commonFields.cnicNo,
        ],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
      {
        title: 'Remarks',
        fields: [commonFields.remarks],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },

  // 7 - Fixed Assets
  7: {
    title: 'Fixed Asset',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Asset Valuation & Depreciation',
        fields: [
          {
            name: 'openingValue',
            label: 'Opening Value',
            type: 'number',
            min: 0,
            defaultValue: 0,
          },
          {
            name: 'annualDepreciationRate',
            label: 'Annual Depreciation Rate (%)',
            type: 'number',
            min: 0,
            max: 100,
            defaultValue: 0,
          },
        ],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },

  // 8 - Cash in Hand
  8: {
    title: 'Cash in Hand',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },

  // 9 - Bank Accounts
  9: {
    title: 'Bank Account',
    sections: [
      {
        title: 'Bank Information',
        fields: [
          commonFields.name,
          {
            name: 'accountNo',
            label: 'Account No',
            type: 'text',
          },
          {
            name: 'ibanNo',
            label: 'IBAN No',
            type: 'text',
          },
          {
            name: 'branchCode',
            label: 'Branch Code',
            type: 'text',
          },
          {
            name: 'businessAddress',
            label: 'Branch Address',
            type: 'textarea',
          },
          commonFields.phoneNo,
        ],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
      {
        title: 'Contact Person Details',
        fields: [
          commonFields.contactPerson,
          commonFields.cpContactNo,
          commonFields.cpEmailAddress,
        ],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },

  // 10 - PL
  10: {
    title: 'PL',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
    ],
  },

  // 11 - Warehouses
  11: {
    title: 'Warehouse',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Location Details',
        fields: [commonFields.address],
      },
    ],
  },

  // 12 - Purchase Account
  12: {
    title: 'Purchase Account',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
    ],
  },

  // 13 - Sales Account
  13: {
    title: 'Sales Account',
    sections: [
      {
        title: 'Basic Information',
        fields: [commonFields.name],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
    ],
  },

  // 14 - Goods Transporters
  14: {
    title: 'Goods Transporter',
    sections: [
      {
        title: 'Basic Information',
        fields: [
          commonFields.name,
          commonFields.mobileNo,
          commonFields.phoneNo,
          commonFields.cnicNo,
        ],
      },
      {
        title: 'Tax Information',
        fields: [commonFields.ntnNo, commonFields.strnNo],
      },
      {
        title: 'Address & Remarks',
        fields: [commonFields.address, commonFields.remarks],
      },
      {
        title: 'Account Opening',
        fields: [commonFields.accountOB],
      },
      {
        title: 'Status',
        fields: [commonFields.inactive],
      },
    ],
  },
};

export default accountFormConfig;
