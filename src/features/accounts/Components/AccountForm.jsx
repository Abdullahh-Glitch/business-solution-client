import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw } from "lucide-react";

import accountFormConfig from "../Config/accountFormConfig";

import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import FormField from "../../../components/ui/FormField";

const AccountForm = ({
  categoryId,
  onSubmit,
  onClear,
  dropdownOptions = {},
  initialValues = {},
  submitLabel = "Save Account",
}) => {
  const config = accountFormConfig[categoryId];

  const fields = useMemo(
    () => config?.sections.flatMap((section) => section.fields) || [],
    [config],
  );

  // Generate default form values
  const defaultValues = useMemo(() => {
    const values = {};

    fields.forEach((field) => {
      if (field.type === "opening-balance") {
        values[field.name] = field.defaultValue ?? 0;
      } else if (field.type === "checkbox") {
        values[field.name] = field.defaultValue ?? false;
      } else {
        values[field.name] = field.defaultValue ?? "";
      }
    });

    const normalizedInitialValues = {};

    Object.entries(initialValues).forEach(([key, value]) => {
      normalizedInitialValues[key] =
        value === null || value === undefined ? "" : value;
    });

    return {
      ...values,
      balanceType: "DR",
      ...normalizedInitialValues,
    };
  }, [fields, initialValues]);

  // Generate dynamic Zod validation schema

  const validationSchema = useMemo(() => {
    const schemaFields = {};

    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    fields.forEach((field) => {
      const { name, label, type, required, min, max } = field;

      // Required text fields
      if (required) {
        schemaFields[name] = z.string().trim().min(1, `${label} is required`);
        return;
      }

      // Opening balance
      if (type === "opening-balance") {
        schemaFields[name] = z.preprocess(
          (value) =>
            value === "" || value === null || value === undefined
              ? undefined
              : typeof value === "number"
                ? value
                : Number(value),
          z.number().finite().min(0, `${label} cannot be negative`).optional(),
        );
        return;
      }

      // Other numeric fields
      if (type === "number") {
        let numberSchema = z.number().finite();

        if (min !== undefined) {
          numberSchema = numberSchema.min(
            min,
            `${label} must be at least ${min}`,
          );
        }

        if (max !== undefined) {
          numberSchema = numberSchema.max(max, `${label} cannot exceed ${max}`);
        }

        schemaFields[name] = z.preprocess(
          (value) =>
            value === "" || value === null || value === undefined
              ? undefined
              : typeof value === "number"
                ? value
                : Number(value),
          numberSchema.optional(),
        );
        return;
      }

      // Checkboxes
      if (type === "checkbox") {
        schemaFields[name] = z.boolean().optional();
        return;
      }

      // Dropdowns: country, customer category, employee category, etc.
      if (type === "select") {
        schemaFields[name] = z.preprocess(
          (value) =>
            value === "" || value === null || value === undefined
              ? undefined
              : Number(value),
          z.number().int().positive().optional(),
        );
        return;
      }

      // Email
      if (type === "email" || name === "cpEmailAddress") {
        schemaFields[name] = z
          .string()
          .trim()
          .email("Enter a valid email address")
          .or(z.literal(""))
          .optional();
        return;
      }

      // CNIC: 12345-1234567-1 or 1234512345671
      if (name === "cnicNo") {
        schemaFields[name] = z
          .string()
          .trim()
          .refine((value) => {
            if (!value) return true;

            const normalized = value.replace(/-/g, "");
            return /^\d{13}$/.test(normalized);
          }, "Enter a valid CNIC (XXXXX-XXXXXXX-X)")
          .optional();
        return;
      }

      // Pakistani mobile number
      if (name === "mobileNo") {
        schemaFields[name] = z
          .string()
          .trim()
          .refine((value) => {
            if (!value) return true;

            const normalized = value.replace(/[\s()-]/g, "");
            return /^(?:(?:\+|00)92|0)?3\d{9}$/.test(normalized);
          }, "Enter a valid Pakistani mobile number")
          .optional();
        return;
      }

      // General phone numbers
      if (name === "phoneNo" || name === "cpContactNo") {
        schemaFields[name] = z
          .string()
          .trim()
          .refine((value) => {
            if (!value) return true;

            const normalized = value.replace(/[\s()-]/g, "");
            return /^\+?\d{7,15}$/.test(normalized);
          }, "Enter a valid phone number")
          .optional();
        return;
      }

      // Time fields: dutyTimeIn, dutyTimeOut, entryTime, etc.
      // Date fields
      if (type === "date") {
        schemaFields[name] = z
          .string()
          .refine((value) => {
            if (!value) return true;

            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

            const [year, month, day] = value.split("-").map(Number);

            const date = new Date(year, month - 1, day);

            return (
              date.getFullYear() === year &&
              date.getMonth() === month - 1 &&
              date.getDate() === day
            );
          }, `Enter a valid ${label.toLowerCase()}`)
          .optional();

        return;
      }

      // Date fields
      if (type === "date") {
        schemaFields[name] = z
          .string()
          .refine((value) => {
            if (!value) return true;

            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

            const date = new Date(`${value}T00:00:00`);
            return (
              !Number.isNaN(date.getTime()) &&
              date.toISOString().slice(0, 10) === value
            );
          }, `Enter a valid ${label.toLowerCase()}`)
          .optional();
        return;
      }

      // All other optional text fields
      schemaFields[name] = z.string().optional();
    });

    schemaFields.balanceType = z.enum(["DR", "CR"]);

    return z.object(schemaFields);
  }, [fields]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(validationSchema),
    defaultValues,
  });

  // Reset when category or initial values change
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  // Clear all fields and restore defaults
  const handleClear = () => {
    if (Object.keys(initialValues).length > 0) {
      onClear?.();
      return;
    }

    reset(defaultValues);
  };

  if (!config) {
    return (
      <p className="text-sm text-secondary">
        Please select a valid account category.
      </p>
    );
  }

  const renderField = (field) => {
    const error = errors[field.name]?.message;

    // Opening Balance with DR / CR radio buttons
    if (field.type === "opening-balance") {
      return (
        <div
          key={field.name}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <FormField label={field.label} error={error}>
              <Input
                type="number"
                min="0"
                step="0.01"
                {...register(field.name, {
                  setValueAs: (value) =>
                    value === "" ? undefined : Number(value),
                })}
              />
            </FormField>
          </div>

          <div className="flex flex-col gap-2 pb-1">
            <span className="text-sm font-medium text-primary">
              Balance Type
            </span>

            <div className="flex items-center gap-4">
              {["DR", "CR"].map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-2 text-sm text-secondary"
                >
                  <input
                    type="radio"
                    value={type}
                    {...register("balanceType")}
                    className="h-4 w-4 accent-accent"
                  />
                  {type}
                </label>
              ))}
            </div>

            {errors.balanceType && (
              <p className="text-xs text-danger">
                {errors.balanceType.message}
              </p>
            )}
          </div>
        </div>
      );
    }

    // Checkbox
    if (field.type === "checkbox") {
      return (
        <label
          key={field.name}
          className="flex cursor-pointer items-center gap-2 py-2 text-sm text-primary"
        >
          <input
            type="checkbox"
            {...register(field.name)}
            className="h-4 w-4 rounded accent-accent"
          />
          {field.label}
        </label>
      );
    }

    // Textarea
    if (field.type === "textarea") {
      return (
        <FormField
          key={field.name}
          label={field.label}
          error={error}
          required={field.required}
        >
          <textarea
            {...register(field.name)}
            placeholder={
              field.placeholder || `Enter ${field.label.toLowerCase()}`
            }
            rows={3}
            className={`
              w-full rounded-lg border bg-surface
              px-3 py-2.5 text-sm text-primary
              placeholder:text-muted outline-none
              transition-all duration-200
              focus:border-accent focus:ring-2 focus:ring-accent/15
              ${error ? "border-danger" : "border-border"}
            `}
          />
        </FormField>
      );
    }

    // Dropdown
    if (field.type === "select") {
      return (
        <FormField
          key={field.name}
          label={field.label}
          error={error}
          required={field.required}
        >
          <Select
            {...register(field.name, {
              setValueAs: (value) => {
                if (value === "") return "";
                const number = Number(value);
                return Number.isNaN(number) ? value : number;
              },
            })}
            options={dropdownOptions[field.optionsKey] || []}
            placeholder={field.placeholder || `Select ${field.label}`}
          />
        </FormField>
      );
    }

    // Standard inputs
    return (
      <FormField
        key={field.name}
        label={field.label}
        error={error}
        required={field.required}
      >
        <Input
          type={field.type}
          placeholder={
            field.placeholder || `Enter ${field.label.toLowerCase()}`
          }
          min={field.min}
          max={field.max}
          step={field.type === "number" ? "0.01" : undefined}
          {...register(
            field.name,
            field.type === "number"
              ? {
                  setValueAs: (value) =>
                    value === "" ? undefined : Number(value),
                }
              : {},
          )}
        />
      </FormField>
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {config.sections.map((section, index) => (
        <section
          key={`${section.title}-${index}`}
          className="flex flex-col gap-4"
        >
          {/* Section Heading */}
          <div className="flex items-center gap-3 rounded-lg border border-accent/15 bg-accent/10 px-4 py-3">
            <div className="h-5 w-1 rounded-full bg-accent" />

            <h3 className="text-sm font-semibold text-primary">
              {section.title}
            </h3>
          </div>

          {/* Section Fields */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {section.fields.map((field) => (
              <div
                key={field.name}
                className={
                  field.type === "textarea" || field.type === "opening-balance"
                    ? "md:col-span-2"
                    : ""
                }
              >
                {renderField(field)}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleClear}
          disabled={isSubmitting}
          className="
            inline-flex h-10 items-center justify-center gap-2
            rounded-lg border border-border bg-surface
            px-4 text-sm font-medium text-secondary
            transition-colors hover:bg-background hover:text-primary
            disabled:cursor-not-allowed disabled:opacity-60
          "
        >
          <RotateCcw size={15} />
          Clear Form
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="
            h-10 rounded-lg bg-accent px-5
            text-sm font-medium text-white
            transition-opacity hover:opacity-90
            disabled:cursor-not-allowed disabled:opacity-60
          "
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default AccountForm;
