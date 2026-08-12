type IconProps = {
  className?: string
}

export const HeartIcon = ({ filled, className }: IconProps & { filled: boolean }) => {
  if (filled) {
    return (
      <svg
        className={className}
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10 17.5s-6.5-4.06-8.94-8.03C-.29 6.7.6 3.4 3.53 2.4 5.4 1.76 7.4 2.4 8.6 3.87c.53.65 1.03 1.36 1.4 1.9.37-.54.87-1.25 1.4-1.9C12.6 2.4 14.6 1.76 16.47 2.4c2.93 1 3.82 4.3 2.47 7.07C16.5 13.44 10 17.5 10 17.5Z" />
      </svg>
    )
  }

  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 17.5s-6.5-4.06-8.94-8.03C-.29 6.7.6 3.4 3.53 2.4 5.4 1.76 7.4 2.4 8.6 3.87c.53.65 1.03 1.36 1.4 1.9.37-.54.87-1.25 1.4-1.9C12.6 2.4 14.6 1.76 16.47 2.4c2.93 1 3.82 4.3 2.47 7.07C16.5 13.44 10 17.5 10 17.5Z" />
    </svg>
  )
}

export const ClockIcon = ({ className }: IconProps) => (
  <svg
    className={className}
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="9" cy="9" r="7.25" />
    <path d="M9 5v4l2.5 1.5" />
  </svg>
)