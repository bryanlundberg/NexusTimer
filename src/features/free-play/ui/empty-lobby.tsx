import { FREE_PLAY_EVENTS, type FreePlayEvent } from '@nexustimer/contracts'
import { useTranslations } from 'next-intl'
import LobbyMessage from '@/features/free-play/ui/lobby-message'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'

export default function EmptyLobby({ onPickEvent }: { onPickEvent: (event: FreePlayEvent) => void }) {
  const t = useTranslations('Multiplayer')

  return (
    <LobbyMessage title={t('no-active-rooms')} description={t('no-active-rooms-description')}>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {FREE_PLAY_EVENTS.map((event) => (
          <li key={event}>
            <button
              type="button"
              aria-label={`${t('new-room')}: ${event}`}
              onClick={() => onPickEvent(event)}
              className="flex h-20 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-2 bg-muted/50 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/60 active:bg-primary/20"
            >
              <span aria-hidden className="size-7">
                <CubeCategoryIcon category={event} />
              </span>
              <span className="max-w-full truncate px-1 text-[13px] font-medium">{event}</span>
            </button>
          </li>
        ))}
      </ul>
    </LobbyMessage>
  )
}
