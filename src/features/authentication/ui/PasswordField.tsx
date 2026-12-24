'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { EyeGlyph, EyeOffGlyph } from '@/components/ui/glyph-icons'
import AuthField from '@/features/authentication/ui/AuthField'

type Props = Omit<React.ComponentProps<typeof AuthField>, 'type' | 'trailing'>

export default function PasswordField(props: Props) {
  const t = useTranslations('Index.Auth')
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      {...props}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      trailing={
        <button
          type="button"
          aria-label={visible ? t('hide-password') : t('show-password')}
          onClick={() => setVisible((current) => !current)}
          className="-my-3 -mr-2.5 grid size-11 shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-foreground/10"
        >
          {visible ? <EyeOffGlyph className="size-5" /> : <EyeGlyph className="size-5" />}
        </button>
      }
    />
  )
}
