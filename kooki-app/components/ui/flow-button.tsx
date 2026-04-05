'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface FlowButtonProps {
  text?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  variant?: 'orange' | 'dark' | 'light';
  style?: React.CSSProperties;
}

export function FlowButton({
  text = 'Modern Button',
  href,
  onClick,
  type = 'button',
  disabled,
  className = '',
  variant = 'orange',
  style,
}: FlowButtonProps) {
  const baseClasses =
    'group relative flex items-center gap-1 overflow-hidden rounded-[100px] border-[1.5px] px-8 py-3 text-sm font-semibold cursor-pointer transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:rounded-[12px] active:scale-[0.95] disabled:opacity-60 disabled:cursor-not-allowed no-underline';

  const variantClasses =
    variant === 'orange'
      ? 'border-orange-500 bg-orange-500 text-white hover:text-white hover:bg-green-500 hover:border-green-500'
      : variant === 'dark'
      ? 'border-[#333333]/40 bg-transparent text-[#111111] hover:text-white hover:border-transparent'
      : 'border-white/40 bg-transparent text-white hover:text-[#111111] hover:border-transparent';

  const arrowBase =
    'absolute w-4 h-4 fill-none z-[9] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]';

  const arrowColor =
    variant === 'orange'
      ? 'stroke-white group-hover:stroke-white'
      : variant === 'dark'
      ? 'stroke-[#111111] group-hover:stroke-white'
      : 'stroke-white group-hover:stroke-[#111111]';

  const circleColor =
    variant === 'orange'
      ? 'bg-green-500'
      : variant === 'dark'
      ? 'bg-[#111111]'
      : 'bg-white';

  const allClasses = `${baseClasses} ${variantClasses} ${className}`;

  const inner = (
    <>
      <ArrowRight className={`${arrowBase} ${arrowColor} left-[-25%] group-hover:left-4`} />
      <span className="relative z-[1] -translate-x-3 group-hover:translate-x-3 transition-all duration-[800ms] ease-out">
        {text}
      </span>
      <span
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 ${circleColor} rounded-[50%] opacity-0 group-hover:w-[600px] group-hover:h-[600px] group-hover:opacity-100 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]`}
      />
      <ArrowRight className={`${arrowBase} ${arrowColor} right-4 group-hover:right-[-25%]`} />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={allClasses} style={style}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={allClasses} style={style}>
      {inner}
    </button>
  );
}
