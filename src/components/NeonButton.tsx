import type { ButtonHTMLAttributes, CSSProperties } from 'react';

type NeonButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Kolor tła i poświaty, np. „#22d3ee”. */
  color: string;
};

export function NeonButton({ color, className = '', style, type = 'button', ...props }: NeonButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-lg bg-(--glow) px-6 py-2 font-bold text-black opacity-80 shadow-[0_0_5px_var(--glow),0_0_10px_var(--glow)] transition duration-300 hover:opacity-100 hover:shadow-[0_0_10px_var(--glow),0_0_25px_var(--glow)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      style={{ '--glow': color, ...style } as CSSProperties}
      {...props}
    />
  );
}
