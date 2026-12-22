"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type DefaultValues, type FieldValues, type Path, useForm } from "react-hook-form";
import type { z } from "zod";
import { ApiError } from "@/lib/api-client";

/** React Hook Form with the same Zod schema as the server, plus server errors mapped back onto fields. */
export function useApiForm<T extends FieldValues>(
  schema: z.ZodType<T, T>,
  defaultValues: DefaultValues<T>,
  onSubmit: (values: T) => Promise<void>,
) {
  const form = useForm<T, unknown, T>({ resolver: zodResolver(schema), defaultValues });
  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (e) {
      const error = e instanceof ApiError ? e : new ApiError("Something failed. Try again.", "INTERNAL");
      const fields = Object.entries(error.fields);
      for (const [name, message] of fields) form.setError(name as Path<T>, { message });
      if (fields.length === 0) form.setError("root", { message: error.message, type: error.code });
    }
  });
  return { ...form, submit, busy: form.formState.isSubmitting, errors: form.formState.errors };
}
