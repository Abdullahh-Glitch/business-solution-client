
const serviceFormConfig = {
  sections: [
    {
      title: 'Service Information',
      fields: [
        {
          name: 'name',
          label: 'Service Name',
          type: 'text',
          required: true,
          placeholder: 'Enter service name',
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          placeholder: 'Describe this service (optional)',
        },
        {
          name: 'price',
          label: 'Service Price',
          type: 'number',
          min: 0,
          step: '0.01',
          defaultValue: 0,
          placeholder: 'Enter service price',
        },
        {
          name: 'durationMinutes',
          label: 'Duration (Minutes)',
          type: 'number',
          min: 0,
          step: '1',
          placeholder: 'e.g. 30',
          hint: 'Estimated time required to complete this service.',
        },
        {
          name: 'inActive',
          label: 'Mark this service as inactive',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
  ],
};

export default serviceFormConfig;
