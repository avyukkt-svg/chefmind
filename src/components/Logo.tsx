export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      role="img"
      aria-label="ChefMind logo"
    >
      <defs>
        <linearGradient id="cm-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#cm-logo)" />
      <path
        fill="#fff"
        d="M168 196c-34 0-62-27-62-61 0-33 27-60 60-60 7 0 14 1 20 4 14-26 41-43 70-43s56 17 70 43c6-3 13-4 20-4 33 0 60 27 60 60 0 34-28 61-62 61H168z"
      />
      <path
        fill="#fff"
        d="M176 300h160v44a28 28 0 0 1-28 28H204a28 28 0 0 1-28-28v-44z"
      />
      <rect x="176" y="232" width="160" height="56" rx="14" fill="#fff" />
      <g fill="#FDBA74">
        <circle cx="220" cy="338" r="7" />
        <circle cx="256" cy="338" r="7" />
        <circle cx="292" cy="338" r="7" />
      </g>
    </svg>
  )
}
