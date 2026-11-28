import type { FormInstance } from "antd";
import { useState } from "react";
import { ApiError, errorMessage } from "../api/client";

export function useFormSubmit<Values>(
  form: FormInstance<Values>,
  submit: (values: Values) => Promise<void>,
) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onFinish(values: Values) {
    setSubmitting(true);
    setFormError(null);
    try {
      await submit(values);
    } catch (error) {
      if (error instanceof ApiError && error.hasFieldErrors) {
        (form as FormInstance).setFields(
          Object.entries(error.fieldErrors).map(([name, errors]) => ({
            name,
            errors,
          })),
        );
      } else {
        setFormError(errorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  function clearFormError() {
    setFormError(null);
  }

  return { onFinish, submitting, formError, clearFormError };
}
