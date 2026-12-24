interface SaliMascotProps {
  mood?: 'greeting' | 'noting' | 'celebrating' | 'empty'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  animated?: boolean
}

const SIZE_CLASSES = {
  sm: 'w-20 h-20',
  md: 'w-32 h-32',
  lg: 'w-44 h-44',
}

export function SaliMascot({
  mood = 'greeting',
  size = 'md',
  className = '',
  animated = true,
}: SaliMascotProps) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Sali mascot sedang ${
        mood === 'greeting'
          ? 'menyapa'
          : mood === 'noting'
            ? 'mencatat'
            : mood === 'celebrating'
              ? 'merayakan'
              : 'menunggu catatan'
      }`}
      className={`${SIZE_CLASSES[size]} ${animated ? 'animate-float-slow' : ''} select-none ${className}`}
    >
      {/* Soft backdrop halo */}
      <circle cx="90" cy="94" r="64" fill="#E9D8FD" opacity="0.55" />
      <circle cx="90" cy="94" r="52" fill="#F5F0FF" opacity="0.9" />

      {/* Celebrating confetti / sparkles */}
      {mood === 'celebrating' && (
        <g>
          <path
            d="M32 48L35 55L42 58L35 61L32 68L29 61L22 58L29 55L32 48Z"
            fill="#C8B6FF"
          />
          <path
            d="M148 42L150.5 47.5L156 50L150.5 52.5L148 58L145.5 52.5L140 50L145.5 47.5L148 42Z"
            fill="#1B264F"
            opacity="0.75"
          />
          <circle cx="48" cy="34" r="4" fill="#F472B6" />
          <circle cx="132" cy="30" r="3.5" fill="#10B981" />
          <rect
            x="152"
            y="84"
            width="9"
            height="4"
            rx="2"
            transform="rotate(28 152 84)"
            fill="#F59E0B"
          />
          <rect
            x="18"
            y="92"
            width="9"
            height="4"
            rx="2"
            transform="rotate(-24 18 92)"
            fill="#7C3AED"
            opacity="0.7"
          />
          <circle cx="28" cy="126" r="3" fill="#C8B6FF" />
          <circle cx="152" cy="120" r="3.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="1.5" />
        </g>
      )}

      {/* Greeting sparkle */}
      {mood === 'greeting' && (
        <g>
          <path
            d="M140 46L143 52L149 55L143 58L140 64L137 58L131 55L137 52L140 46Z"
            fill="#C8B6FF"
            stroke="#1B264F"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="54" r="4" fill="#C8B6FF" />
          <circle cx="148" cy="80" r="2.8" fill="#1B264F" opacity="0.35" />
        </g>
      )}

      {/* Empty state gentle floating coin */}
      {mood === 'empty' && (
        <g>
          <circle cx="136" cy="52" r="10" fill="#FDE68A" stroke="#1B264F" strokeWidth="2.4" />
          <text
            x="136"
            y="56"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#1B264F"
            fontFamily="Nunito, sans-serif"
          >
            Rp
          </text>
          <circle cx="42" cy="58" r="3.5" fill="#C8B6FF" />
        </g>
      )}

      {/* Shadow under body */}
      <ellipse cx="90" cy="152" rx="40" ry="7" fill="#1B264F" opacity="0.09" />

      {/* Left Ear */}
      <path
        d="M52 70L46 39C45.3 35.3 49.4 32.8 52.5 34.8L76 51"
        fill="#C8B6FF"
        stroke="#1B264F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M55 62L52 44L68 54" fill="#E9D8FD" />

      {/* Right Ear */}
      <path
        d="M128 70L134 39C134.7 35.3 130.6 32.8 127.5 34.8L104 51"
        fill="#C8B6FF"
        stroke="#1B264F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M125 62L128 44L112 54" fill="#E9D8FD" />

      {/* Little tail on the right */}
      <path
        d="M134 128C149 128 153 114 146 106"
        stroke="#1B264F"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="146" cy="105" r="4" fill="#C8B6FF" stroke="#1B264F" strokeWidth="2.5" />

      {/* Chubby cat-piggybank body */}
      <rect
        x="42"
        y="48"
        width="96"
        height="98"
        rx="44"
        fill="#C8B6FF"
        stroke="#1B264F"
        strokeWidth="3.5"
      />

      {/* Soft cream belly patch */}
      <ellipse cx="90" cy="116" rx="31" ry="24" fill="#FAF7F2" opacity="0.92" />

      {/* Piggybank coin slot on forehead */}
      <rect x="77" y="57" width="26" height="5" rx="2.5" fill="#1B264F" />
      {mood === 'celebrating' && (
        <g>
          <circle cx="90" cy="36" r="9.5" fill="#FDE68A" stroke="#1B264F" strokeWidth="2.6" />
          <path d="M90 31.5V40.5M87.5 34.5H92.5M87.5 37.5H92.5" stroke="#1B264F" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* Subtle ear/forehead highlight */}
      <path
        d="M60 72C64 64 72 60 76 59"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Tiny cute ears/cat whiskers */}
      <g stroke="#1B264F" strokeWidth="2.2" strokeLinecap="round" opacity="0.45">
        <line x1="47" y1="88" x2="55" y2="90" />
        <line x1="46" y1="95" x2="54" y2="95" />
        <line x1="125" y1="90" x2="133" y2="88" />
        <line x1="126" y1="95" x2="134" y2="95" />
      </g>

      {/* Blush cheeks */}
      <ellipse cx="64" cy="96" rx="7.5" ry="4.5" fill="#F9A8D4" opacity="0.7" />
      <ellipse cx="116" cy="96" rx="7.5" ry="4.5" fill="#F9A8D4" opacity="0.7" />

      {/* Eyes per mood */}
      {mood === 'celebrating' ? (
        <g stroke="#1B264F" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M64 87C67 80 73 80 76 87" />
          <path d="M104 87C107 80 113 80 116 87" />
        </g>
      ) : mood === 'noting' ? (
        <g>
          <circle cx="71" cy="87" r="5" fill="#1B264F" />
          <circle cx="72.5" cy="85.2" r="1.8" fill="#FFFFFF" />
          <circle cx="109" cy="87" r="5" fill="#1B264F" />
          <circle cx="110.5" cy="85.2" r="1.8" fill="#FFFFFF" />
        </g>
      ) : mood === 'empty' ? (
        <g>
          <circle cx="70" cy="86" r="5.2" fill="#1B264F" />
          <circle cx="68.5" cy="84" r="2" fill="#FFFFFF" />
          <circle cx="110" cy="86" r="5.2" fill="#1B264F" />
          <circle cx="108.5" cy="84" r="2" fill="#FFFFFF" />
        </g>
      ) : (
        <g>
          <circle cx="70" cy="86" r="5.5" fill="#1B264F" />
          <circle cx="72" cy="84" r="2" fill="#FFFFFF" />
          <circle cx="110" cy="86" r="5.5" fill="#1B264F" />
          <circle cx="112" cy="84" r="2" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose & Mouth */}
      <ellipse cx="90" cy="91" rx="3.4" ry="2.2" fill="#1B264F" />
      {mood === 'celebrating' ? (
        <path
          d="M81 96C84 103 96 103 99 96Z"
          fill="#F9A8D4"
          stroke="#1B264F"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : mood === 'empty' ? (
        <path
          d="M85 98C87.5 96.2 92.5 96.2 95 98"
          stroke="#1B264F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M83 96C85.5 100.2 88.5 100.2 90 96.5C91.5 100.2 94.5 100.2 97 96"
          stroke="#1B264F"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Little feet */}
      <ellipse cx="70" cy="144" rx="11" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="3" />
      <ellipse cx="110" cy="144" rx="11" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="3" />

      {/* Mood-specific arms & props */}
      {mood === 'greeting' && (
        <g>
          {/* Left resting paw */}
          <ellipse
            cx="50"
            cy="122"
            rx="9"
            ry="12"
            transform="rotate(-18 50 122)"
            fill="#E9D8FD"
            stroke="#1B264F"
            strokeWidth="3"
          />
          {/* Right waving paw */}
          <ellipse
            cx="140"
            cy="88"
            rx="9.5"
            ry="13"
            transform="rotate(32 140 88)"
            fill="#E9D8FD"
            stroke="#1B264F"
            strokeWidth="3"
          />
          <circle cx="143" cy="83" r="2.2" fill="#F9A8D4" opacity="0.85" />
        </g>
      )}

      {mood === 'celebrating' && (
        <g>
          {/* Both paws raised */}
          <ellipse
            cx="40"
            cy="80"
            rx="9.5"
            ry="13"
            transform="rotate(-35 40 80)"
            fill="#E9D8FD"
            stroke="#1B264F"
            strokeWidth="3"
          />
          <ellipse
            cx="140"
            cy="80"
            rx="9.5"
            ry="13"
            transform="rotate(35 140 80)"
            fill="#E9D8FD"
            stroke="#1B264F"
            strokeWidth="3"
          />
        </g>
      )}

      {mood === 'noting' && (
        <g>
          {/* Tiny cream notepad */}
          <rect
            x="63"
            y="107"
            width="40"
            height="34"
            rx="6"
            transform="rotate(-4 83 124)"
            fill="#FFFFFF"
            stroke="#1B264F"
            strokeWidth="2.8"
          />
          <line x1="71" y1="117" x2="94" y2="115" stroke="#C8B6FF" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="72" y1="124" x2="91" y2="122" stroke="#C8B6FF" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="73" y1="131" x2="86" y2="130" stroke="#E9D8FD" strokeWidth="2.8" strokeLinecap="round" />
          {/* Left paw holding notepad */}
          <ellipse cx="62" cy="126" rx="8" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="2.8" />
          {/* Navy pencil */}
          <g transform="rotate(28 112 118)">
            <rect x="108" y="96" width="8" height="30" rx="3" fill="#1B264F" />
            <polygon points="108,126 116,126 112,134" fill="#FDE68A" stroke="#1B264F" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="108" y="94" width="8" height="5" rx="2" fill="#F9A8D4" stroke="#1B264F" strokeWidth="1.4" />
          </g>
          {/* Right paw holding pencil */}
          <ellipse cx="109" cy="120" rx="7.5" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="2.8" />
        </g>
      )}

      {mood === 'empty' && (
        <g>
          {/* Cute little coin jar hugged by Sali */}
          <rect
            x="72"
            y="108"
            width="36"
            height="34"
            rx="10"
            fill="#FFFFFF"
            fillOpacity="0.92"
            stroke="#1B264F"
            strokeWidth="2.8"
          />
          <rect x="76" y="103" width="28" height="7" rx="3" fill="#E9D8FD" stroke="#1B264F" strokeWidth="2.5" />
          <circle cx="90" cy="126" r="6" fill="#FDE68A" stroke="#1B264F" strokeWidth="1.8" />
          <ellipse cx="68" cy="125" rx="8" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="2.8" />
          <ellipse cx="112" cy="125" rx="8" ry="6.5" fill="#E9D8FD" stroke="#1B264F" strokeWidth="2.8" />
        </g>
      )}
    </svg>
  )
}
