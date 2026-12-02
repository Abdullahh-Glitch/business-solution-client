
const productFormConfig = {
  sections: [
    {
      title: 'Product Information',
      fields: [
        {
          name: 'name',
          label: 'Product Name',
          type: 'text',
          required: true,
          placeholder: 'Enter product name',
        },
        {
          name: 'categoryId',
          label: 'Category',
          type: 'select',
          optionsKey: 'categories',
          placeholder: 'Select product category',
        },
        {
          name: 'sku',
          label: 'SKU / Product Code',
          type: 'text',
          placeholder: 'Enter product code',
        },
        {
          name: 'unit',
          label: 'Unit',
          type: 'text',
          placeholder: 'e.g. Piece, Bottle, Box, Kg',
        },
        {
          name: 'salesPrice',
          label: 'Sales Price',
          type: 'number',
          min: 0,
          step: '0.01',
          defaultValue: 0,
          placeholder: 'Enter selling price',
        },
      ],
    },
    {
      title: 'Service Product Settings',
      fields: [
        {
          name: 'isServiceProduct',
          label: 'This product is used in services',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'usesPerUnit',
          label: 'Uses Per Unit',
          type: 'number',
          min: 1,
          step: '1',
          defaultValue: 1,
          placeholder: 'Enter number of uses',
          hint: 'How many services can be performed using one unit?',
        },
      ],
    },
    {
      title: 'Inventory Settings',
      fields: [
        {
          name: 'minStock',
          label: 'Minimum Stock',
          type: 'number',
          required: true,
          min: 0,
          step: 1,
          placeholder: 'Enter minimum stock',
          hint: 'You will receive a low-stock indication when inventory reaches this quantity.',
        },
      ],
    },
  ],
};

export default productFormConfig;
