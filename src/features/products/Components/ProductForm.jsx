
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { RotateCcw, Save } from 'lucide-react';

import productFormConfig from '../Config/productFormConfig';

import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import FormField from '../../../components/ui/FormField';

const productSchema = z
  .object({
    name: z.string().trim().min(1, 'Product name is required'),

    categoryId: z
      .number({ invalid_type_error: 'Please select a category' })
      .int()
      .positive('Please select a category'),

    sku: z.string().optional(),
    unit: z.string().optional(),

    salesPrice: z
      .number({ invalid_type_error: 'Enter a valid sales price' })
      .min(0, 'Sales price cannot be negative'),

    isServiceProduct: z.boolean(),

    usesPerUnit: z.number().optional(),

    minStock: z
      .number({ invalid_type_error: 'Enter a valid minimum stock' })
      .int()
      .min(0, 'Minimum stock cannot be negative'),
  })
  .superRefine((data, ctx) => {
    if (
      data.isServiceProduct &&
      (!Number.isInteger(data.usesPerUnit) || data.usesPerUnit < 1)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['usesPerUnit'],
        message: 'Uses per unit must be a positive whole number',
      });
    }
  });

const ProductForm = ({
  initialValues,
  dropdownOptions = {},
  onSubmit,
  isSaving = false,
}) => {
  const defaultValues = useMemo(
    () => ({
      name: initialValues?.name ?? '',
      categoryId: initialValues?.categoryId ?? '',
      sku: initialValues?.sku ?? '',
      unit: initialValues?.unit ?? '',
      salesPrice: initialValues?.salesPrice ?? 0,
      isServiceProduct: Boolean(initialValues?.isServiceProduct),
      usesPerUnit: initialValues?.usesPerUnit ?? 1,
      minStock: initialValues?.minStock ?? 0,
    }),
    [initialValues]
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues,
  });

  const isServiceProduct = useWatch({
    control,
    name: 'isServiceProduct',
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const handleServiceProductChange = (event) => {
    const checked = event.target.checked;

    setValue('isServiceProduct', checked, {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (!checked) {
      setValue('usesPerUnit', undefined, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } else {
      setValue('usesPerUnit', 1, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const renderField = (field) => {
    const error = errors[field.name]?.message;

    if (field.type === 'checkbox') {
      return (
        <label
          key={field.name}
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-secondary/40 p-4 transition-colors hover:border-accent/50"
        >
          <input
            type="checkbox"
            {...register(field.name)}
            onChange={handleServiceProductChange}
            className="mt-1 size-4 rounded border-border accent-accent"
          />

          <div>
            <p className="text-sm font-medium text-primary">
              {field.label}
            </p>
            <p className="mt-1 text-xs leading-5 text-secondary">
              Products marked here will be available when configuring
              service recipes.
            </p>
          </div>
        </label>
      );
    }

    if (field.name === 'usesPerUnit' && !isServiceProduct) {
      return null;
    }

    if (field.type === 'select') {
      const options = dropdownOptions[field.optionsKey] || [];

      return (
        <FormField
          key={field.name}
          label={field.label}
          error={error}
          required={field.required}
        >
          <Select
            {...register(field.name, {
              setValueAs: (value) =>
                value === '' ? undefined : Number(value),
            })}
            placeholder={field.placeholder}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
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
    const payload = {
      ...data,
      usesPerUnit: data.isServiceProduct ? data.usesPerUnit : null,
    };

    onSubmit?.(payload);
  };

  const handleReset = () => {
    reset(defaultValues);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-6"
    >
      {productFormConfig.sections.map((section) => (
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
          {isSaving ? 'Saving...' : initialValues?.id ? 'Update Product' : 'Save Product'}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
