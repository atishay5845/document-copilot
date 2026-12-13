interface BrandLogoProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md'
}

export function BrandLogo({ variant = 'light', size = 'md' }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'h-7 w-7 rounded-md' : 'h-8 w-8 rounded-lg'
  const textSize = size === 'sm' ? 'text-sm' : 'text-[15px]'
  const primaryText = variant === 'dark' ? 'text-white' : 'text-[#111827]'
  const secondaryText = variant === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-[#2563EB] text-white shadow-xs ${iconBox}`}
      >
        <svg
          width={size === 'sm' ? 15 : 17}
          height={size === 'sm' ? 15 : 17}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      </span>
      <span className={`font-semibold tracking-tight ${textSize} ${primaryText}`}>
        Document<span className={`font-medium ${secondaryText}`}>Copilot</span>
      </span>
    </span>
  )
}
