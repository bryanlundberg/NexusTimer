import { useSession } from '@/shared/model/useSession'
import { useRouter } from '@/shared/config/i18n/navigation'
import { Controller, useForm } from 'react-hook-form'
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { GlobeGlyph, LockGlyph } from '@/components/ui/glyph-icons'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import Segmented from '@/shared/ui/segmented/Segmented'
import EventPicker from '@/features/free-play/ui/event-picker'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useTranslations } from 'next-intl'
import { createRoomSchema, type FreePlayEvent, ROOM_NAME_MAX_LENGTH, ROOM_ROUND_SECONDS } from '@nexustimer/contracts'
import { nextRid, requestRoom } from '@/features/free-play-room/model/room-requests'
import { useState } from 'react'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { toast } from 'sonner'

const ROUND_OPTIONS = ROOM_ROUND_SECONDS.map((seconds) => ({
  value: String(seconds),
  label: `${seconds / 60}:00`
}))

export default function CreateRoomModal({ initialEvent = '3x3' }: { initialEvent?: FreePlayEvent }) {
  const t = useTranslations('Multiplayer.create-room')
  const tMultiplayer = useTranslations('Multiplayer')
  const { data: session } = useSession()
  const router = useRouter()
  const close = useOverlayStore((store) => store.close)
  const [isPrivate, setIsPrivate] = useState(false)

  const {
    handleSubmit,
    control,
    formState: { isSubmitting, errors },
    register
  } = useForm({
    defaultValues: {
      name: session?.user?.name?.trim().slice(0, ROOM_NAME_MAX_LENGTH) ?? '',
      event: initialEvent as string,
      maxRoundTime: '60'
    }
  })

  const submitForm = async (data: { name: string; event: string; maxRoundTime: string }) => {
    if (!session?.user?.id) {
      toast.error(tMultiplayer('account-required-description'))
      return
    }

    const input = createRoomSchema.safeParse({
      name: data.name,
      event: data.event,
      maxRoundTime: Number(data.maxRoundTime),
      private: isPrivate
    })
    if (!input.success) {
      toast.error(t('error'))
      return
    }

    try {
      const reply = await requestRoom({ type: 'room:create', rid: nextRid(), ...input.data })
      if (reply.type !== 'room:created') {
        toast.error(t('error'))
        return
      }
      close()
      router.push(`/free-play/${reply.roomId}`)
    } catch {
      toast.error(t('error'))
    }
  }

  return (
    <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col">
      <DialogHeader className="shrink-0">
        <DialogTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
          {isPrivate ? (
            <LockGlyph className="size-4 text-muted-foreground" />
          ) : (
            <GlobeGlyph className="size-4 text-muted-foreground" />
          )}
          {isPrivate ? t('title-private') : t('title')}
        </DialogTitle>
        <DialogDescription>{t('description')}</DialogDescription>
      </DialogHeader>

      <div className="overflow-y-auto flex-1 min-h-0">
        <div className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="room-name" className="text-sm font-medium">
              {t('room-name')}
            </Label>
            <Input
              autoComplete={'off'}
              {...register('name', { required: t('room-name-required') })}
              id="room-name"
              maxLength={ROOM_NAME_MAX_LENGTH}
              placeholder={t('room-name-placeholder')}
              enterKeyHint="done"
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-[13px] font-medium text-destructive sm:text-xs">{errors.name.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Label id="room-event" className="text-sm font-medium">
                {t('event')}
              </Label>
              <Controller
                name={'event'}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <EventPicker value={value} onChange={onChange} labelledBy="room-event" />
                )}
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-sm font-medium">{t('max-round-time')}</Label>
              <Controller
                name={'maxRoundTime'}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <Segmented
                    value={value}
                    onChange={onChange}
                    options={ROUND_OPTIONS}
                    layoutId="room-max-time"
                    aria-label={t('max-round-time')}
                    className="flex w-full *:h-10 *:flex-1 *:justify-center *:px-0"
                  />
                )}
              />
              <p className="text-[13px] leading-snug text-muted-foreground sm:text-xs">
                {t('max-round-time-description')}
              </p>
            </div>
          </div>

          {/* Private room toggle */}
          <label
            htmlFor="room-private"
            className="surface surface-panel flex cursor-pointer select-none items-center justify-between gap-4 p-4 [-webkit-tap-highlight-color:transparent]"
          >
            <span className="flex items-center gap-3">
              <LockGlyph className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] leading-snug sm:text-sm">{t('private')}</span>
                <span className="text-[13px] leading-snug text-muted-foreground sm:text-xs">
                  {t('private-description')}
                </span>
              </span>
            </span>
            <Switch id="room-private" checked={isPrivate} onCheckedChange={setIsPrivate} />
          </label>
        </div>
      </div>

      <DialogFooter className="shrink-0">
        <Button
          className="h-12 w-full text-base sm:h-10 sm:w-auto sm:text-sm"
          onClick={handleSubmit(submitForm)}
          disabled={isSubmitting}
        >
          {isSubmitting ? t('creating') : t('continue')}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
