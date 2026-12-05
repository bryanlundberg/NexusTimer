import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 16, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function ChevronRightGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m9 5 7 7-7 7" />
    </Svg>
  )
}

export function EllipsisGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" fill="currentColor" strokeWidth={1} />
    </Svg>
  )
}

export function PlayGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </Svg>
  )
}

export function PlusGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function FileGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </Svg>
  )
}

export function CopyGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 6V4H4v11h2" />
      <path d="M9 9h8l3 3v8H9z" />
    </Svg>
  )
}

export function CubeGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </Svg>
  )
}

export function CalendarGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6h16v11l-3 3H4z" />
      <path d="M4 10.5h16M8 3.5v4M16 3.5v4" />
    </Svg>
  )
}

export function ClockGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Svg>
  )
}

export function EnterGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14 4h6v16h-6" />
      <path d="M3 12h12M11 8l4 4-4 4" />
    </Svg>
  )
}

export function SearchGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </Svg>
  )
}

export function ImageGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 5h18v11l-3 3H3z" />
      <circle cx="15.5" cy="9.5" r="1.5" />
      <path d="m3 16.5 5.5-5.5 5 5 2.5-2.5 3 3" />
    </Svg>
  )
}

export function ResetGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </Svg>
  )
}

export function ReloadGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </Svg>
  )
}

export function ArrowLeftGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  )
}

export function HomeGlyph(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />
    </Svg>
  )
}
