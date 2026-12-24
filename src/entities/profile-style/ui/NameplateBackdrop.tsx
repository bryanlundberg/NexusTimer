import type { ProfileStyle } from '../model/types'
import { FinishLayer } from './FinishLayer'
import { PlateBackdrop } from './PlateBackdrop'

const CUT = '[--surface-cut:10px] [clip-path:polygon(0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%)]'

interface NameplateBackdropProps {
  profileStyle: ProfileStyle
  seed: string
}

export function NameplateBackdrop({ profileStyle, seed }: NameplateBackdropProps) {
  const isLed = profileStyle.finish === 'led'

  return (
    <>
      <span aria-hidden className={`absolute inset-y-0 right-0 left-6 -z-20 bg-card ${CUT}`} />
      <span aria-hidden className={`relative -z-10 min-w-0 flex-1 self-stretch overflow-hidden ${CUT}`}>
        <span className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_min(100%,6rem))]">
          <PlateBackdrop plate={profileStyle.plate} seed={seed} className="inset-0" />
          {!isLed && <FinishLayer finish={profileStyle.finish} />}
        </span>
      </span>
      {isLed && (
        <span aria-hidden className={`absolute inset-y-0 right-0 left-6 -z-10 ${CUT}`}>
          <FinishLayer finish="led" />
        </span>
      )}
    </>
  )
}
