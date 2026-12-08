import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface FieldProps { label: string; hint?: string; error?: string; children: (id: string, aria: Record<string, string | boolean | undefined>) => ReactNode }

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const aria = { 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-d` : undefined };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children(id, aria)}
      {(error || hint) && <p id={`${id}-d`} className={`hint ${error ? '!text-danger' : ''}`}>{error ?? hint}</p>}
    </div>
  );
}

type Common = { label: string; hint?: string; error?: string };
export function TextInput({ label, hint, error, className = '', ...p }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return <Field label={label} hint={hint} error={error}>{(id, aria) => <input id={id} {...aria} {...p} className={`input ${error ? '!border-danger' : ''} ${className}`} />}</Field>;
}
export function SelectInput({ label, hint, error, children, className = '', ...p }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  return <Field label={label} hint={hint} error={error}>{(id, aria) => <select id={id} {...aria} {...p} className={`input ${className}`}>{children}</select>}</Field>;
}
export function TextArea({ label, hint, error, className = '', ...p }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Field label={label} hint={hint} error={error}>{(id, aria) => <textarea id={id} rows={3} {...aria} {...p} className={`input ${className}`} />}</Field>;
}
