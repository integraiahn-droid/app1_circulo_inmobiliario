
import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({ label, required = false, ...props }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-brand-text-secondary mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <textarea
        className="block w-full bg-brand-surface border border-brand-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-accent focus:border-brand-accent text-brand-text-primary"
        rows={props.rows || 2}
        {...props}
      />
    </div>
  );
};
