import {
  Calculator,
  Coins,
  CreditCard,
  PiggyBank,
  Receipt,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface FloatingIconsBackgroundProps {
  variant: 'landing' | 'auth'
  density?: 'normal' | 'light'
}

interface FloatingIconConfig {
  id: string
  Icon: LucideIcon
  position: string
  tint: string
  size: string
  animClass: 'animate-icon-slow' | 'animate-icon-medium' | 'animate-icon-reverse'
  duration: string
  delay: string
  mobileVisible: boolean
}

const LANDING_NORMAL_ICONS: FloatingIconConfig[] = [
  {
    id: 'l-wallet',
    Icon: Wallet,
    position: 'top-[7%] left-[3%] lg:left-[4%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-slow',
    duration: '9.5s',
    delay: '-1.5s',
    mobileVisible: true,
  },
  {
    id: 'l-coins',
    Icon: Coins,
    position: 'top-[6%] right-[4%] lg:right-[5%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-reverse',
    duration: '11s',
    delay: '-4s',
    mobileVisible: true,
  },
  {
    id: 'l-piggy',
    Icon: PiggyBank,
    position: 'top-[40%] left-[1.5%] lg:left-[2.5%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-6 h-6',
    animClass: 'animate-icon-medium',
    duration: '8.5s',
    delay: '-2.5s',
    mobileVisible: false,
  },
  {
    id: 'l-receipt',
    Icon: Receipt,
    position: 'top-[38%] right-[1.5%] lg:right-[2.5%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '12s',
    delay: '-6s',
    mobileVisible: false,
  },
  {
    id: 'l-target',
    Icon: Target,
    position: 'bottom-[10%] left-[4%] lg:left-[6%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-reverse',
    duration: '10.5s',
    delay: '-3s',
    mobileVisible: true,
  },
  {
    id: 'l-trend',
    Icon: TrendingUp,
    position: 'bottom-[8%] right-[4%] lg:right-[6%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-medium',
    duration: '9s',
    delay: '-5.2s',
    mobileVisible: true,
  },
  {
    id: 'l-calc',
    Icon: Calculator,
    position: 'top-[4%] left-[44%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '13s',
    delay: '-7s',
    mobileVisible: false,
  },
  {
    id: 'l-card',
    Icon: CreditCard,
    position: 'bottom-[6%] left-[42%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5',
    animClass: 'animate-icon-reverse',
    duration: '10s',
    delay: '-1.8s',
    mobileVisible: false,
  },
  {
    id: 'l-sparkles',
    Icon: Sparkles,
    position: 'top-[72%] right-[1.5%] lg:right-[3%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-medium',
    duration: '7.5s',
    delay: '-3.6s',
    mobileVisible: false,
  },
]

const LANDING_LIGHT_ICONS: FloatingIconConfig[] = [
  {
    id: 'll-piggy',
    Icon: PiggyBank,
    position: 'top-[12%] left-[3%] lg:left-[6%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '10.5s',
    delay: '-2s',
    mobileVisible: true,
  },
  {
    id: 'll-sparkles',
    Icon: Sparkles,
    position: 'top-[14%] right-[3%] lg:right-[6%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5',
    animClass: 'animate-icon-reverse',
    duration: '8.5s',
    delay: '-4.2s',
    mobileVisible: true,
  },
  {
    id: 'll-coins',
    Icon: Coins,
    position: 'bottom-[12%] left-[4%] lg:left-[7%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5',
    animClass: 'animate-icon-medium',
    duration: '11.5s',
    delay: '-1.2s',
    mobileVisible: false,
  },
  {
    id: 'll-target',
    Icon: Target,
    position: 'bottom-[14%] right-[4%] lg:right-[7%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '9.5s',
    delay: '-5.5s',
    mobileVisible: false,
  },
]

const AUTH_ICONS: FloatingIconConfig[] = [
  {
    id: 'a-wallet',
    Icon: Wallet,
    position: 'top-[6%] left-[4%] lg:left-[5%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-slow',
    duration: '9s',
    delay: '-1.2s',
    mobileVisible: true,
  },
  {
    id: 'a-coins',
    Icon: Coins,
    position: 'top-[6%] right-[4%] lg:right-[5%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-reverse',
    duration: '11.5s',
    delay: '-3.8s',
    mobileVisible: true,
  },
  {
    id: 'a-piggy',
    Icon: PiggyBank,
    position: 'top-[42%] left-[2%] lg:left-[3.5%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-6 h-6',
    animClass: 'animate-icon-medium',
    duration: '10s',
    delay: '-2.4s',
    mobileVisible: false,
  },
  {
    id: 'a-receipt',
    Icon: Receipt,
    position: 'top-[36%] right-[2%] lg:right-[3.5%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '12.5s',
    delay: '-6.2s',
    mobileVisible: false,
  },
  {
    id: 'a-target',
    Icon: Target,
    position: 'bottom-[6%] left-[5%] lg:left-[6%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-reverse',
    duration: '9.8s',
    delay: '-4.5s',
    mobileVisible: true,
  },
  {
    id: 'a-trend',
    Icon: TrendingUp,
    position: 'bottom-[6%] right-[5%] lg:right-[6%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5 sm:w-6 sm:h-6',
    animClass: 'animate-icon-medium',
    duration: '8.2s',
    delay: '-1.6s',
    mobileVisible: true,
  },
  {
    id: 'a-calc',
    Icon: Calculator,
    position: 'top-[5%] left-[48%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-slow',
    duration: '11s',
    delay: '-5.8s',
    mobileVisible: false,
  },
  {
    id: 'a-card',
    Icon: CreditCard,
    position: 'bottom-[5%] left-[46%]',
    tint: 'bg-[#C8B6FF]/30',
    size: 'w-5 h-5',
    animClass: 'animate-icon-reverse',
    duration: '13s',
    delay: '-2.9s',
    mobileVisible: false,
  },
  {
    id: 'a-sparkles',
    Icon: Sparkles,
    position: 'bottom-[32%] right-[2.5%] lg:right-[4%]',
    tint: 'bg-[#E9D8FD]/35',
    size: 'w-5 h-5',
    animClass: 'animate-icon-medium',
    duration: '7.2s',
    delay: '-4.1s',
    mobileVisible: false,
  },
]

export function FloatingIconsBackground({
  variant,
  density = 'normal',
}: FloatingIconsBackgroundProps) {
  const icons =
    variant === 'auth'
      ? AUTH_ICONS
      : density === 'light'
        ? LANDING_LIGHT_ICONS
        : LANDING_NORMAL_ICONS

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {icons.map(({ id, Icon, position, tint, size, animClass, duration, delay, mobileVisible }) => (
        <div
          key={id}
          style={{
            animationDuration: duration,
            animationDelay: delay,
          }}
          className={`absolute ${position} ${
            mobileVisible ? 'flex' : 'hidden md:flex'
          } items-center justify-center rounded-2xl ${tint} border border-[#1B264F]/10 p-2.5 sm:p-3 text-[#1B264F]/25 shadow-[0_3px_0_rgba(27,38,79,0.04)] ${animClass}`}
        >
          <Icon className={size} strokeWidth={1.8} />
        </div>
      ))}
    </div>
  )
}
