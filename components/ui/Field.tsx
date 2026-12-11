"use client";

import {
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  label?: string;
  hint?: ReactNode;
  htmlFor?: string;
  className?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function FieldShell({ label, hint, htmlFor, className, action, children }: FieldShellProps) {
  return (
    <div className={cn("min-w-0", className)}>
      {label &&
        (action ? (
          <div className="field-label">
            <label htmlFor={htmlFor} className="cursor-pointer">
              {label}
              {hint && (
                <span className="ml-1.5 font-normal normal-case tracking-normal text-[#64748b]">
                  {hint}
                </span>
              )}
            </label>
            {action}
          </div>
        ) : (
          <label htmlFor={htmlFor} className="field-label">
            <span>{label}</span>
            {hint && (
              <span className="font-normal normal-case tracking-normal text-[#64748b]">{hint}</span>
            )}
          </label>
        ))}
      {children}
    </div>
  );
}

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

export function InputField({
  label,
  hint,
  id,
  className,
  containerClassName,
  ...props
}: InputFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} htmlFor={inputId} className={containerClassName}>
      <input id={inputId} className={cn("field-input", className)} {...props} />
    </FieldShell>
  );
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

export function TextareaField({
  label,
  hint,
  id,
  className,
  containerClassName,
  ...props
}: TextareaFieldProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} htmlFor={textareaId} className={containerClassName}>
      <textarea id={textareaId} className={cn("field-input", className)} {...props} />
    </FieldShell>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

export function SelectField({
  label,
  hint,
  id,
  className,
  containerClassName,
  children,
  ...props
}: SelectFieldProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} htmlFor={selectId} className={containerClassName}>
      <div className="relative">
        <select
          id={selectId}
          className={cn("field-input appearance-none pr-8", className)}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#64748b]">
          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
            <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </FieldShell>
  );
}
