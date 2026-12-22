import { Label } from "radix-ui";
import { cloneElement, type ReactElement, type ReactNode, useId } from "react";

interface Props {
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}

/** Ties a label, hint and error to one control so that screen readers announce them together. */
export function Field({ label, error, hint, children }: Props) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className="grid gap-1.5">
      <Label.Root htmlFor={id} className="text-sm font-medium">{label}</Label.Root>
      {cloneElement(children, { id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? noteId : undefined })}
      {(error || hint) && (
        <p id={noteId} className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{error ?? hint}</p>
      )}
    </div>
  );
}
