import { Link } from 'react-router-dom'

interface BrandLogoProps {
  to?: string
  size?: 'sm' | 'md' | 'lg'
}

export function BrandLogo({ to, size = 'md' }: BrandLogoProps) {
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl sm:text-2xl'
  const badgeSize =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9'

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`${badgeSize} rounded-2xl bg-[#C8B6FF] border-2 border-[#1B264F] flex items-center justify-center shadow-[0_2px_0_#1B264F] transition-transform duration-200 group-hover:-translate-y-0.5`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-[70%] h-[70%]" fill="none">
          <path
            d="M8 12L6.5 6L12.5 9.5M24 12L25.5 6L19.5 9.5"
            fill="#F5F0FF"
            stroke="#1B264F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="18" r="9.5" fill="#F5F0FF" stroke="#1B264F" strokeWidth="2.2" />
          <circle cx="12.5" cy="17" r="1.4" fill="#1B264F" />
          <circle cx="19.5" cy="17" r="1.4" fill="#1B264F" />
          <path
            d="M13 21C14.5 23 17.5 23 19 21"
            stroke="#1B264F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className={`${textSize} font-display font-extrabold tracking-tight text-[#1B264F]`}>
        Sanjali<span className="text-[#7C3AED]">.</span>{' '}
        <span className="font-semibold text-[#1B264F]/75">Co.</span>
      </span>
    </span>
  )

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    )
  }

  return content
}
