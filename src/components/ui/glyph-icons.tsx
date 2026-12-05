import type { ComponentType, ReactNode, SVGProps } from 'react'

export type GlyphProps = SVGProps<SVGSVGElement> & { size?: number | string }
export type GlyphIcon = ComponentType<GlyphProps>

function glyph(name: string, body: ReactNode): GlyphIcon {
  function Glyph({ size = 24, ...props }: GlyphProps) {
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
        {body}
      </svg>
    )
  }
  Glyph.displayName = name
  return Glyph
}

const FILLED = { fill: 'currentColor' } as const
const SQUARE_DOT = { fill: 'currentColor', strokeWidth: 1 } as const

export const CheckGlyph = glyph('CheckGlyph', <path d="m5 12.5 4.5 4.5L19 7.5" />)
export const DoubleCheckGlyph = glyph('DoubleCheckGlyph', <path d="m2 12.5 4.5 4.5L16 7.5M11.5 15.5 13 17l9.5-9.5" />)
export const CloseGlyph = glyph('CloseGlyph', <path d="M6 6l12 12M18 6 6 18" />)
export const PlusGlyph = glyph('PlusGlyph', <path d="M12 5v14M5 12h14" />)
export const MinusGlyph = glyph('MinusGlyph', <path d="M5 12h14" />)
export const SpinnerGlyph = glyph('SpinnerGlyph', <path d="M12 3a9 9 0 1 0 9 9" />)

export const ChevronUpGlyph = glyph('ChevronUpGlyph', <path d="m5 15 7-7 7 7" />)
export const ChevronDownGlyph = glyph('ChevronDownGlyph', <path d="m5 9 7 7 7-7" />)
export const ChevronLeftGlyph = glyph('ChevronLeftGlyph', <path d="m15 5-7 7 7 7" />)
export const ChevronRightGlyph = glyph('ChevronRightGlyph', <path d="m9 5 7 7-7 7" />)

export const ArrowUpGlyph = glyph('ArrowUpGlyph', <path d="M12 19V5M6 11l6-6 6 6" />)
export const ArrowDownGlyph = glyph('ArrowDownGlyph', <path d="M12 5v14M6 13l6 6 6-6" />)
export const ArrowLeftGlyph = glyph('ArrowLeftGlyph', <path d="M19 12H5M11 6l-6 6 6 6" />)
export const ArrowRightGlyph = glyph('ArrowRightGlyph', <path d="M5 12h14M13 6l6 6-6 6" />)
export const ArrowUpRightGlyph = glyph('ArrowUpRightGlyph', <path d="M7 17 17 7M8 7h9v9" />)
export const ExternalGlyph = glyph('ExternalGlyph', <path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9" />)
export const SwapGlyph = glyph('SwapGlyph', <path d="M4 8h16M16 4l4 4-4 4M20 16H4M8 12l-4 4 4 4" />)
export const ReturnGlyph = glyph('ReturnGlyph', <path d="M20 4v7a4 4 0 0 1-4 4H4M9 10l-5 5 5 5" />)
export const UndoGlyph = glyph('UndoGlyph', <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />)
export const ResetGlyph = glyph('ResetGlyph', <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />)
export const ReloadGlyph = glyph('ReloadGlyph', <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />)
export const RepeatGlyph = glyph(
  'RepeatGlyph',
  <path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" />
)
export const ShuffleGlyph = glyph(
  'ShuffleGlyph',
  <path d="M3 7h3.5a4 4 0 0 1 3.3 1.8l4.4 6.4a4 4 0 0 0 3.3 1.8H21M3 17h3.5a4 4 0 0 0 3.3-1.8M14.2 8.8A4 4 0 0 1 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3" />
)
export const MaximizeGlyph = glyph('MaximizeGlyph', <path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5" />)
export const EnterGlyph = glyph('EnterGlyph', <path d="M14 4h6v16h-6M3 12h12M11 8l4 4-4 4" />)
export const ExitGlyph = glyph('ExitGlyph', <path d="M10 4H4v16h6M21 12H9M17 8l4 4-4 4" />)
export const UploadGlyph = glyph('UploadGlyph', <path d="M4 15v5h16v-5M12 3v12M7 8l5-5 5 5" />)

export const EllipsisGlyph = glyph(
  'EllipsisGlyph',
  <path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" {...SQUARE_DOT} />
)
export const EllipsisVerticalGlyph = glyph(
  'EllipsisVerticalGlyph',
  <path d="M10.5 4h3v3h-3zM10.5 10.5h3v3h-3zM10.5 17h3v3h-3z" {...SQUARE_DOT} />
)
export const GripGlyph = glyph(
  'GripGlyph',
  <path d="M8 5h2v2H8zM14 5h2v2h-2zM8 11h2v2H8zM14 11h2v2h-2zM8 17h2v2H8zM14 17h2v2h-2z" {...SQUARE_DOT} />
)

export const PlayGlyph = glyph('PlayGlyph', <path d="M7 4.5v15l12-7.5z" {...FILLED} />)
export const PauseGlyph = glyph('PauseGlyph', <path d="M7 5h3v14H7zM14 5h3v14h-3z" {...FILLED} />)
export const PlayCircleGlyph = glyph(
  'PlayCircleGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5v7l5.5-3.5z" {...FILLED} />
  </>
)
export const PauseCircleGlyph = glyph(
  'PauseCircleGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 9v6M14 9v6" />
  </>
)
export const SkipForwardGlyph = glyph(
  'SkipForwardGlyph',
  <>
    <path d="M5 5v14l10-7z" {...FILLED} />
    <path d="M19 5v14" />
  </>
)
export const SkipBackGlyph = glyph(
  'SkipBackGlyph',
  <>
    <path d="M19 5v14L9 12z" {...FILLED} />
    <path d="M5 5v14" />
  </>
)
export const StepForwardGlyph = glyph(
  'StepForwardGlyph',
  <>
    <path d="M8 7v10l7-5z" {...FILLED} />
    <path d="M17 7v10" />
  </>
)
export const StepBackGlyph = glyph(
  'StepBackGlyph',
  <>
    <path d="M16 7v10l-7-5z" {...FILLED} />
    <path d="M7 7v10" />
  </>
)

export const SearchGlyph = glyph(
  'SearchGlyph',
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </>
)
export const ZoomInGlyph = glyph(
  'ZoomInGlyph',
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5" />
  </>
)
export const ZoomOutGlyph = glyph(
  'ZoomOutGlyph',
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5M8 10.5h5" />
  </>
)
export const FilterGlyph = glyph('FilterGlyph', <path d="M3.5 5h17l-6.5 7.5V19l-4 2v-8.5z" />)
export const SlidersGlyph = glyph('SlidersGlyph', <path d="M4 7h9M17 7h3M4 17h3M11 17h9M13 5h4v4h-4zM7 15h4v4H7z" />)
export const FocusGlyph = glyph(
  'FocusGlyph',
  <>
    <path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" />
    <circle cx="12" cy="12" r="3" />
  </>
)
export const TargetGlyph = glyph(
  'TargetGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" {...FILLED} />
  </>
)
export const CompassGlyph = glyph(
  'CompassGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5z" />
  </>
)
export const PointerGlyph = glyph(
  'PointerGlyph',
  <path d="M9 9l11 4.5-4.8 1.7L13.5 20zM4 4l2 2M9 2.5V5M2.5 9H5M5 13l1.5-1.5M13 5l-1.5 1.5" />
)

export const CircleGlyph = glyph('CircleGlyph', <circle cx="12" cy="12" r="9" />)
export const TriangleGlyph = glyph('TriangleGlyph', <path d="M12 4 21 20H3z" />)
export const DiamondGlyph = glyph('DiamondGlyph', <path d="M12 3l9 9-9 9-9-9z" />)
export const PentagonGlyph = glyph('PentagonGlyph', <path d="M12 3l9 6.5-3.4 10.5H6.4L3 9.5z" />)
export const Grid2Glyph = glyph('Grid2Glyph', <path d="M3 3h18v18H3zM3 12h18M12 3v18" />)
export const Grid2PlusGlyph = glyph('Grid2PlusGlyph', <path d="M3 3h9v18H3zM3 12h18M12 21h9v-9M16.5 3v6M13.5 6h6" />)
export const Grid3Glyph = glyph('Grid3Glyph', <path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18" />)
export const CubeGlyph = glyph('CubeGlyph', <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5 12 12l8-4.5M12 12v9" />)
export const LayersGlyph = glyph(
  'LayersGlyph',
  <path d="m12 3 9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
)
export const HashGlyph = glyph('HashGlyph', <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />)

export const FileGlyph = glyph('FileGlyph', <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />)
export const CopyGlyph = glyph('CopyGlyph', <path d="M15 6V4H4v11h2M9 9h8l3 3v8H9z" />)
export const SaveGlyph = glyph('SaveGlyph', <path d="M4 4h12l4 4v12H4zM8 4v5h7V4M7 20v-6h10v6" />)
export const ImageGlyph = glyph(
  'ImageGlyph',
  <>
    <path d="M3 5h18v11l-3 3H3z" />
    <circle cx="15.5" cy="9.5" r="1.5" />
    <path d="m3 16.5 5.5-5.5 5 5 2.5-2.5 3 3" />
  </>
)
export const CameraGlyph = glyph(
  'CameraGlyph',
  <>
    <path d="M3 7.5h4l2-3h6l2 3h4V19H3z" />
    <circle cx="12" cy="13" r="3.5" />
  </>
)
export const CalendarGlyph = glyph('CalendarGlyph', <path d="M4 6h16v11l-3 3H4zM4 10.5h16M8 3.5v4M16 3.5v4" />)
export const ClockGlyph = glyph(
  'ClockGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>
)
export const TimerGlyph = glyph(
  'TimerGlyph',
  <>
    <circle cx="12" cy="13.5" r="7.5" />
    <path d="M10 2.5h4M12 2.5V6M12 10v3.5l2 2M18.5 6.5 20 5" />
  </>
)
export const GaugeGlyph = glyph('GaugeGlyph', <path d="M3.5 17a9 9 0 1 1 17 0M12 14l4-4.5" />)
export const PanelCloseGlyph = glyph('PanelCloseGlyph', <path d="M3 4h18v16H3zM15 4v16M8 9l3 3-3 3" />)
export const PanelOpenGlyph = glyph('PanelOpenGlyph', <path d="M3 4h18v16H3zM15 4v16M11 9l-3 3 3 3" />)
export const ArchiveRestoreGlyph = glyph(
  'ArchiveRestoreGlyph',
  <path d="M3 4h18v4H3zM5 8v12h14V8M12 18v-6M9.5 14.5 12 12l2.5 2.5" />
)
export const DatabaseGlyph = glyph(
  'DatabaseGlyph',
  <>
    <ellipse cx="12" cy="5.5" rx="8" ry="2.5" />
    <path d="M4 5.5v13c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-13M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5" />
  </>
)
export const DriveDownGlyph = glyph('DriveDownGlyph', <path d="M3 14h18v6H3zM7 17h.01M12 3v8M8.5 7.5 12 11l3.5-3.5" />)
export const DriveUpGlyph = glyph('DriveUpGlyph', <path d="M3 14h18v6H3zM7 17h.01M12 11V3M8.5 6.5 12 3l3.5 3.5" />)
export const CloudUpGlyph = glyph(
  'CloudUpGlyph',
  <path d="M7.5 18H7a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19 10a4 4 0 0 1-1.5 8h-1M12 21v-8M9 16l3-3 3 3" />
)
export const CloudDownGlyph = glyph(
  'CloudDownGlyph',
  <path d="M7.5 18H7a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19 10a4 4 0 0 1-1.5 8h-1M12 12v8M9 17l3 3 3-3" />
)

export const MessageGlyph = glyph('MessageGlyph', <path d="M4 5h16v11H9l-5 4z" />)
export const MessagesGlyph = glyph('MessagesGlyph', <path d="M8 8V4h12v9h-2M4 8h12v9H8l-4 3z" />)
export const MessageRoundGlyph = glyph(
  'MessageRoundGlyph',
  <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5z" />
)
export const SendGlyph = glyph('SendGlyph', <path d="M3.5 4.5 21 12 3.5 19.5 6 12zM6 12h7" />)
export const MailGlyph = glyph('MailGlyph', <path d="M3 5h18v11l-3 3H3zM3 6.5l9 6.5 9-6.5" />)
export const MailCheckGlyph = glyph('MailCheckGlyph', <path d="M21 12V5H3v14h9M3 6.5l9 6.5 9-6.5M15 18l2 2 4-4" />)
export const BellGlyph = glyph('BellGlyph', <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />)
export const BellOffGlyph = glyph('BellOffGlyph', <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4M3 3l18 18" />)
export const SmileGlyph = glyph(
  'SmileGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </>
)
export const SmilePlusGlyph = glyph(
  'SmilePlusGlyph',
  <path d="M21 12a9 9 0 1 1-8-8.9M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01M19 2v6M16 5h6" />
)
export const LinkGlyph = glyph('LinkGlyph', <path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8" />)
export const LinkOffGlyph = glyph(
  'LinkOffGlyph',
  <path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 0 10h-2M4 4l16 16" />
)
export const ShareGlyph = glyph(
  'ShareGlyph',
  <>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" />
  </>
)
export const RadioGlyph = glyph(
  'RadioGlyph',
  <>
    <circle cx="12" cy="12" r="2" />
    <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" />
  </>
)
export const WifiOffGlyph = glyph(
  'WifiOffGlyph',
  <path d="M12 19.5h.01M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4-2.4M19 12.5a10 10 0 0 0-2-1.4M2 8.8a15 15 0 0 1 4.5-2.8M22 8.8A15 15 0 0 0 12 5M3 3l18 18" />
)
export const BluetoothGlyph = glyph('BluetoothGlyph', <path d="m7 7 10 10-5 4.5v-19L17 7 7 17" />)
export const CableGlyph = glyph(
  'CableGlyph',
  <path d="M5 21v-4M19 3v4M3 13h4v4H3zM17 7h4v4h-4zM5 13V8a3 3 0 0 1 6 0v8a3 3 0 0 0 6 0v-5" />
)

export const UserGlyph = glyph(
  'UserGlyph',
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </>
)
export const UsersGlyph = glyph(
  'UsersGlyph',
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
  </>
)
const PERSON = (
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
  </>
)
export const UserPlusGlyph = glyph(
  'UserPlusGlyph',
  <>
    {PERSON}
    <path d="M19.5 8v6M16.5 11h6" />
  </>
)
export const UserMinusGlyph = glyph(
  'UserMinusGlyph',
  <>
    {PERSON}
    <path d="M16.5 11h6" />
  </>
)
export const UserXGlyph = glyph(
  'UserXGlyph',
  <>
    {PERSON}
    <path d="m17 9 4 4M21 9l-4 4" />
  </>
)
export const UserCheckGlyph = glyph(
  'UserCheckGlyph',
  <>
    {PERSON}
    <path d="m16.5 11 2 2 3.5-3.5" />
  </>
)
export const UserLockGlyph = glyph(
  'UserLockGlyph',
  <>
    {PERSON}
    <path d="M16 14h6v5h-6zM17.5 14v-1.5a1.5 1.5 0 0 1 3 0V14" />
  </>
)

export const LockGlyph = glyph('LockGlyph', <path d="M5 11h14v7l-3 3H5zM8 11V7.5a4 4 0 0 1 8 0V11" />)
export const ShieldCheckGlyph = glyph(
  'ShieldCheckGlyph',
  <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6zM8.5 12l2.5 2.5 4.5-4.5" />
)
export const EyeGlyph = glyph(
  'EyeGlyph',
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </>
)
export const EyeOffGlyph = glyph(
  'EyeOffGlyph',
  <path d="M2.5 12S6 5.5 12 5.5c1.6 0 3 .4 4.2 1M21.5 12s-3.5 6.5-9.5 6.5c-1.6 0-3-.4-4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2M4 4l16 16" />
)
export const BanGlyph = glyph(
  'BanGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m5.6 5.6 12.8 12.8" />
  </>
)
export const AlertGlyph = glyph(
  'AlertGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V13M12 16.5v.01" />
  </>
)
export const WarningGlyph = glyph('WarningGlyph', <path d="M12 3.5 21.5 20h-19zM12 10v4.5M12 17.5v.01" />)
export const HelpGlyph = glyph(
  'HelpGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.5M12 17v.01" />
  </>
)
export const CheckCircleGlyph = glyph(
  'CheckCircleGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.5 2.5L16 9.5" />
  </>
)

export const PencilGlyph = glyph(
  'PencilGlyph',
  <path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19zM13.5 7l3.5 3.5" />
)
export const EditGlyph = glyph('EditGlyph', <path d="M11 4H4v16h16v-7M18 3l3 3-8.5 8.5-3.5 1 1-3.5z" />)
export const EraserGlyph = glyph(
  'EraserGlyph',
  <path d="M8.5 20 4 15.5a1.5 1.5 0 0 1 0-2.1L13.4 4a1.5 1.5 0 0 1 2.1 0l4.5 4.5a1.5 1.5 0 0 1 0 2.1L10.6 20zM8 9.5l6.5 6.5M10.5 20H20" />
)
export const TrashGlyph = glyph(
  'TrashGlyph',
  <path d="M4 6.5h16M9.5 6.5V4h5v2.5M6 6.5 7 20h10l1-13.5M10 10.5v6M14 10.5v6" />
)
export const PaletteGlyph = glyph(
  'PaletteGlyph',
  <path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11h.01M10 7h.01M15 7.5h.01" />
)
export const CodeGlyph = glyph('CodeGlyph', <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />)
export const WorkflowGlyph = glyph('WorkflowGlyph', <path d="M3 3h7v7H3zM14 14h7v7h-7zM6.5 10v4a3 3 0 0 0 3 3H14" />)
export const BugGlyph = glyph(
  'BugGlyph',
  <path d="M7.5 10a4.5 4.5 0 0 1 9 0v4.5a4.5 4.5 0 0 1-9 0zM12 10v9M3.5 13h4M16.5 13h4M4.5 8.5l3 1.5M19.5 8.5l-3 1.5M4.5 18.5l3-1.5M19.5 18.5l-3-1.5M9.5 6.2 8 4M14.5 6.2 16 4" />
)
export const SettingsGlyph = glyph(
  'SettingsGlyph',
  <>
    <path d="M18.62 9.72 21.33 10.19v3.62l-2.71.47-.33.79 1.59 2.24-2.57 2.57-2.24-1.59-.79.33-.47 2.71h-3.62l-.47-2.71-.79-.33-2.24 1.59-2.57-2.57 1.59-2.24-.33-.79-2.71-.47v-3.62l2.71-.47.33-.79-1.59-2.24 2.57-2.57 2.24 1.59.79-.33.47-2.71h3.62l.47 2.71.79.33 2.24-1.59 2.57 2.57-1.59 2.24z" />
    <circle cx="12" cy="12" r="3" />
  </>
)
export const KeyboardGlyph = glyph(
  'KeyboardGlyph',
  <path d="M2.5 6h19v12h-19zM6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 12.5h.01M18 12.5h.01M10 12.5h4M8 15h8" />
)
export const MonitorGlyph = glyph('MonitorGlyph', <path d="M3 4h18v12H3zM8 20h8M12 16v4" />)
export const MonitorDownGlyph = glyph(
  'MonitorDownGlyph',
  <path d="M3 4h18v12H3zM8 20h8M12 16v4M12 6.5v6M9.5 10l2.5 2.5 2.5-2.5" />
)
export const PhoneGlyph = glyph('PhoneGlyph', <path d="M7 2.5h10v19H7zM11 18h2" />)
export const TabletGlyph = glyph('TabletGlyph', <path d="M5 3h14v18H5zM11 18h2" />)
export const DevicesGlyph = glyph('DevicesGlyph', <path d="M15 15H3V5h16v3M7 19h6M9 15v4M16 10h5v10h-5z" />)
export const GamepadGlyph = glyph(
  'GamepadGlyph',
  <path d="M7 7h10a4.5 4.5 0 0 1 4.4 5.5l-1 4.5a2.5 2.5 0 0 1-4.3 1.1L14 16h-4l-2.1 2.1a2.5 2.5 0 0 1-4.3-1.1l-1-4.5A4.5 4.5 0 0 1 7 7zM8 10v4M6 12h4M15.5 11h.01M17.5 13h.01" />
)

export const HomeGlyph = glyph('HomeGlyph', <path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />)
export const GlobeGlyph = glyph(
  'GlobeGlyph',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
  </>
)
export const BookGlyph = glyph(
  'BookGlyph',
  <path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20" />
)
export const BookCheckGlyph = glyph(
  'BookCheckGlyph',
  <path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20M14.5 11.5l2 2 3.5-3.5" />
)
export const ListChecksGlyph = glyph(
  'ListChecksGlyph',
  <path d="m3.5 6 1.5 1.5 3-3M3.5 13l1.5 1.5 3-3M11 6h10M11 13h10M11 20h10M4.5 20h1" />
)
export const ListOrderedGlyph = glyph(
  'ListOrderedGlyph',
  <path d="M10 6h11M10 12h11M10 18h11M4 4h1.5v5M3.5 9h3M3.5 14.5c.5-1 2.5-1 3 0s-3 3.5-3 4.5h3" />
)
export const LineChartGlyph = glyph('LineChartGlyph', <path d="M3 3v18h18M7 15l4-5 3 3 5-6" />)
export const BarChartGlyph = glyph('BarChartGlyph', <path d="M3 3v18h18M8 17v-5M13 17V8M18 17v-8" />)
export const TrendUpGlyph = glyph('TrendUpGlyph', <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />)
export const TrendDownGlyph = glyph('TrendDownGlyph', <path d="m3 7 6 6 4-4 8 8M15 17h6v-6" />)
export const CompareGlyph = glyph(
  'CompareGlyph',
  <>
    <circle cx="6" cy="6" r="2.5" />
    <circle cx="18" cy="18" r="2.5" />
    <path d="M13 18H9a3 3 0 0 1-3-3V8.5M11 16l2 2-2 2M11 6h4a3 3 0 0 1 3 3v6.5M13 4l-2 2 2 2" />
  </>
)

export const TrophyGlyph = glyph(
  'TrophyGlyph',
  <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 21h8M9 18h6" />
)
export const StarGlyph = glyph(
  'StarGlyph',
  <path d="M12 3.5 14.6 9l5.9.6-4.4 4 1.3 5.9L12 16.5l-5.4 3 1.3-5.9-4.4-4 5.9-.6z" />
)
export const GemGlyph = glyph(
  'GemGlyph',
  <path d="M6 4h12l3.5 5L12 20.5 2.5 9zM2.5 9h19M9.5 4 8 9l4 11.5L16 9l-1.5-5" />
)
export const GiftGlyph = glyph(
  'GiftGlyph',
  <path d="M3.5 8h17v4h-17zM5 12v9h14v-9M12 8v13M12 8C10.5 4 7 4 7 6s3 2 5 2zm0 0c1.5-4 5-4 5-2s-3 2-5 2z" />
)
export const BoltGlyph = glyph('BoltGlyph', <path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z" />)
export const BulbGlyph = glyph(
  'BulbGlyph',
  <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
)
export const CookieGlyph = glyph(
  'CookieGlyph',
  <path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 4 3.5 3 3 0 0 0 3.5 4 3 3 0 0 0 2 2zM8.5 9.5h.01M8 15h.01M13 13h.01M15.5 17h.01" />
)
export const DumbbellGlyph = glyph('DumbbellGlyph', <path d="M8 12h8M5 7h3v10H5zM16 7h3v10h-3zM2.5 10v4M21.5 10v4" />)
export const SwordsGlyph = glyph(
  'SwordsGlyph',
  <path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" />
)

export const MarsGlyph = glyph(
  'MarsGlyph',
  <>
    <circle cx="10" cy="14" r="5.5" />
    <path d="M14 10l6-6M15 4h5v5" />
  </>
)
export const VenusGlyph = glyph(
  'VenusGlyph',
  <>
    <circle cx="12" cy="9" r="5.5" />
    <path d="M12 14.5V21M9 18h6" />
  </>
)
export const VenusMarsGlyph = glyph(
  'VenusMarsGlyph',
  <>
    <circle cx="11" cy="12" r="5" />
    <path d="M11 17v5M8.5 19.5h5M14.5 8.5 20 3M16 3h4v4" />
  </>
)
export const VirtualCubeGlyph = glyph(
  'VirtualCubeGlyph',
  <path d="M12 2l4.5 2.5v5L12 12l-4.5-2.5v-5zM7.5 4.5 12 7l4.5-2.5M12 7v5M2.5 14.5h19v7h-19zM6 17.5h.01M9.5 17.5h.01M14.5 17.5h.01M18 17.5h.01M8.5 19.5h7" />
)
