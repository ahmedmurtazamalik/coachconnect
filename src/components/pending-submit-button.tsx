"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

type PendingSubmitButtonProps = Omit<ComponentProps<"button">, "children" | "disabled" | "type"> & {
  idleLabel: string;
  pendingLabel: string;
};

export function PendingSubmitButton({ idleLabel, pendingLabel, ...props }: PendingSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button {...props} disabled={pending} type="submit">
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}