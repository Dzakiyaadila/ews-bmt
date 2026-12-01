
export default function BrandLogo({
  className = 'size-12',
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Building roof */}
      <path
        d="M9 39L50 9L91 39V78H79V45L50 24L21 45V78H9V39Z"
        fill="#16803D"
      />

      {/* Roof highlight */}
      <path
        d="M9 39L50 9V24L21 45V78H9V39Z"
        fill="#55AD76"
      />

      {/* Left pillar */}
      <rect
        x="27"
        y="58"
        width="12"
        height="21"
        rx="1.5"
        fill="#16803D"
      />

      {/* Center pillar */}
      <path
        d="M44 51L50 45L56 51V79H44V51Z"
        fill="#16803D"
      />

      {/* Right pillar */}
      <rect
        x="61"
        y="58"
        width="12"
        height="21"
        rx="1.5"
        fill="#16803D"
      />

      {/* Building foundation */}
      <rect
        x="5"
        y="84"
        width="90"
        height="8"
        rx="4"
        fill="#16803D"
      />
    </svg>
  )
}
