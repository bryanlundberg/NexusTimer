import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUpdateUserAvatar } from '../model/useUpdateUserAvatar'
import { AvatarCropDialog } from './AvatarCropDialog'
import { useSession } from '@/shared/model/useSession'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Link } from '@/shared/config/i18n/navigation'
import { CameraGlyph, ImageGlyph, PaletteGlyph, SpinnerGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

export function AvatarUploader() {
  const { data: session } = useSession()
  const { updateAvatar, isUploading } = useUpdateUserAvatar()
  const tAccount = useTranslations('Index.AccountPage')
  const tBuilder = useTranslations('Index.AvatarBuilder')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [imageSrc, setImageSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!imageSrc) return
    return () => URL.revokeObjectURL(imageSrc)
  }, [imageSrc])

  const handleClick = () => {
    if (isUploading) return
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error(tAccount('crop-invalid-file'))
      return
    }
    setImageSrc(URL.createObjectURL(file))
  }

  const handleCropCancel = () => {
    setImageSrc(null)
  }

  const handleCropConfirm = (file: File) => {
    handleCropCancel()
    updateAvatar(file)
  }

  return (
    <div className="shrink-0">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={isUploading}
            aria-busy={isUploading}
            aria-label={tAccount('change-photo')}
            className="relative rounded-full outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed"
          >
            <Avatar className="size-20 ring-2 ring-border sm:size-28">
              <AvatarImage className="object-cover" src={session?.user?.image as string} />
              <AvatarFallback className="bg-muted text-2xl font-bold">
                {session?.user?.name?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-background">
              {isUploading ? <SpinnerGlyph className="size-4 animate-spin" /> : <CameraGlyph className="size-4" />}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={handleClick} className="pointer-coarse:min-h-11">
            <ImageGlyph className="size-4" />
            {tAccount('upload-photo')}
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="pointer-coarse:min-h-11">
            <Link href="/account/avatar">
              <PaletteGlyph className="size-4" />
              {tBuilder('edit')}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept="image/*"
        disabled={isUploading}
        onChange={handleFileChange}
      />

      <AvatarCropDialog
        open={imageSrc !== null}
        imageSrc={imageSrc}
        onConfirm={handleCropConfirm}
        onCancel={handleCropCancel}
      />
    </div>
  )
}
