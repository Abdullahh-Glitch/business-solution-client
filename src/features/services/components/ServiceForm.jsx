
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { RotateCcw, Save } from 'lucide-react';

import serviceFormConfig from '../Config/serviceFormConfig';
import ServiceProductsSelector from './ServiceProductsSelector';

import Input from '../../../components/ui/Input';
import FormField from '../../../components/ui/FormField';
import Textarea from '../../../components/ui/Textarea';

const serviceProductSchema = z.object({
  productId: z.number().int().min(1),
  qtyRequired: z
    .number()
    .int()
    .min(0)
    .optional(),
  usesPerUnitOverride: z
    .number()
    .int()
    .min(0)
    .optional(),
});

const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Service name is required')
    .max(500, 'Service name cannot exceed 500 characters'),

  description: z.string().optional(),

  price: z
    .number({ invalid_type_error: 'Enter a valid service price' })
    .min(0, 'Price cannot be negative')
    .optional(),

  durationMinutes: z
    .number({ invalid_type_error: 'Enter a valid duration' })
    .int('Duration must be a whole number')
    .min(0, 'Duration cannot be negative')
    .optional(),

  inActive: z.boolean(),

  products: z.array(serviceProductSchema).max(
    100,
    'You cannot add more than 100 products'
  ),
});

const ServiceForm = ({
  initialValues,
  onSubmit,
  isSaving = false,
  products = [],
  productsLoading = false,
}) => {
  const defaultValues = useMemo(
    () => ({
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      price: initialValues?.price ?? 0,
      durationMinutes: initialValues?.durationMinutes ?? undefined,
      inActive: Boolean(initialValues?.inActive),

      products: (initialValues?.products ?? []).map((item) => ({
        productId: Number(item.productId),
        qtyRequired:
          item.qtyRequired == null ? undefined : Number(item.qtyRequired),
        usesPerUnitOverride:
          item.usesPerUnitOverride == null
            ? undefined
            : Number(item.usesPerUnitOverride),
      })),
    }),
    [initialValues]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues,
  });

  const selectedProducts = useWatch({
    control,
    name: 'products',
  }) ?? [];

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const handleAddProduct = (productId) => {
    if (
      selectedProducts.some(
        (item) => Number(item.productId) === Number(productId)
      )
    ) {
      return;
    }

    setValue(
      'products',
      [
        ...selectedProducts,
        {
          productId: Number(productId),
          qtyRequired: 0,
          usesPerUnitOverride: 0,
        },
      ],
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const handleRemoveProduct = (productId) => {
    setValue(
      'products',
      selectedProducts.filter(
        (item) => Number(item.productId) !== Number(productId)
      ),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const handleProductFieldChange = (productId, field, value) => {
    const numericValue =
      value === '' ? undefined : Number(value);

    setValue(
      'products',
      selectedProducts.map((item) =>
        Number(item.productId) === Number(productId)
          ? { ...item, [field]: numericValue }
          : item
      ),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const renderField = (field) => {
    const error = errors[field.name]?.message;

    if (field.type === 'checkbox') {
      return (
        <label
          key={field.name}
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-secondary/40 p-4 transition-colors hover:border-accent/50 sm:col-span-2"
        >
          <input
            type="checkbox"
            {...register(field.name)}
            className="mt-1 size-4 rounded border-border accent-accent"
          />

          <div>
            <p className="text-sm font-medium text-primary">
              {field.label}
            </p>

            <p className="mt-1 text-xs leading-5 text-secondary">
              Inactive services will not be available for new sales.
            </p>
          </div>
        </label>
      );
    }

    if (field.type === 'textarea') {
      return (
        <FormField
          key={field.name}
          label={field.label}
          error={error}
          required={field.required}
        >
          <Textarea
            placeholder={field.placeholder}
            rows={4}
            {...register(field.name)}
          />
        </FormField>
      );
    }

    return (
      <FormField
        key={field.name}
        label={field.label}
        error={error}
        required={field.required}
        hint={field.hint}
      >
        <Input
          type={field.type}
          placeholder={field.placeholder}
          min={field.min}
          step={field.step}
          {...register(field.name, {
            setValueAs: (value) => {
              if (value === '') return undefined;

              return field.type === 'number'
                ? Number(value)
                : value;
            },
          })}
        />
      </FormField>
    );
  };

  const handleFormSubmit = (data) => {
    onSubmit?.({
      ...data,
      description: data.description?.trim() || null,
      price: data.price ?? null,
      durationMinutes: data.durationMinutes ?? null,
      products: data.products,
    });
  };

  const handleReset = () => {
    reset(defaultValues);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-6"
    >
      {serviceFormConfig.sections.map((section) => (
        <section key={section.title} className="space-y-4">
          <div className="border-b border-border pb-2">
            <h3 className="text-sm font-semibold text-primary">
              {section.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.fields.map((field) => renderField(field))}
          </div>
        </section>
      ))}

      <ServiceProductsSelector
        products={products}
        selectedProducts={selectedProducts}
        onAdd={handleAddProduct}
        onRemove={handleRemoveProduct}
        onFieldChange={handleProductFieldChange}
        loading={productsLoading}
      />

      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-secondary transition-colors hover:bg-surface-secondary disabled:opacity-50"
        >
          <RotateCcw size={15} />
          Reset
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />
          {isSaving
            ? 'Saving...'
            : initialValues?.id
              ? 'Update Service'
              : 'Save Service'}
        </button>
      </div>
    </form>
  );
};

export default ServiceForm;
