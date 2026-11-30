import { Check } from 'lucide-react';

/** Custom-styled accessible checkbox (native input kept for keyboard + screen readers) */
export default function Checkbox({ id, checked, onChange, children, error, ...rest }) {
  return (
    <div>
      <label htmlFor={id} className="group flex cursor-pointer select-none items-center gap-3 text-[15px] text-white">
        <span className="relative inline-flex h-6 w-6 shrink-0">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 bg-[#151f1c] transition-colors checked:border-[#3dbaa9] checked:bg-[#3dbaa9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1412] ${
              error ? 'border-red-500/70' : 'border-[#2a3833] group-hover:border-[#9aa8a3]'
            }`}
            {...rest}
          />
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute inset-0 m-auto h-4 w-4 text-[#0c1412] opacity-0 transition-opacity peer-checked:opacity-100"
          />
        </span>
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
