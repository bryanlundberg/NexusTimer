import { playOnTap } from '@/entities/profile-style/lib/playEffect'
import { ProfileCardIdentity } from '@/entities/profile-style/ui/ProfileCardIdentity'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'
import { cn } from '@/shared/lib/utils'
import type { ShowcaseCuber } from '../model/plusShowcase'

interface PlusCardProps {
  cuber: ShowcaseCuber
  group: string
  selected: boolean
  onPick: (cuber: ShowcaseCuber, origin: Element) => void
}

export default function PlusCard({ cuber, group, selected, onPick }: PlusCardProps) {
  const { user, goal, months, set } = cuber

  return (
    <label
      className={cn(
        'relative block w-60 shrink-0 cursor-pointer snap-center outline-2 outline-offset-4 outline-transparent transition-transform duration-300 ease-out active:scale-[0.98] has-focus-visible:outline-foreground motion-reduce:transition-none lg:w-auto lg:min-w-0 lg:flex-1',
        selected ? '-translate-y-3' : 'translate-y-3'
      )}
    >
      <input
        type="radio"
        name={group}
        value={set.id}
        checked={selected}
        onChange={(event) => onPick(cuber, event.currentTarget.parentElement!)}
        className="sr-only"
      />
      <span className="sr-only">{set.label}</span>
      <div aria-hidden className="drop-shadow-[0_16px_24px_rgb(0_0_0/0.45)]">
        <ProfileCardSurface
          profileStyle={set.style}
          seed={user._id}
          image={user.image}
          onClick={playOnTap(set.style.effect)}
          className="min-h-64 pb-6"
        >
          <ProfileCardIdentity user={user} styled={{ style: set.style, months }} />
          <p className="relative mt-4 bg-foreground/10 px-2.5 py-1 text-[13px] leading-snug font-semibold">{goal}</p>
        </ProfileCardSurface>
      </div>
    </label>
  )
}
