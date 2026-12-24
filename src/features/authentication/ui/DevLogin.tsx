'use client'

import { UserGlyph } from '@/components/ui/glyph-icons'
import OAuthButton from '@/features/authentication/ui/OAuthButton'
import { signInAsDevUser } from '@/features/authentication/model/sign-in-social'

export default function DevLogin() {
  if (process.env.NODE_ENV === 'production') return null

  return (
    <OAuthButton label="Continue as guest" onClick={signInAsDevUser}>
      <UserGlyph className="size-5" />
    </OAuthButton>
  )
}
