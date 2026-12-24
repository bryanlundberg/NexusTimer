'use client'

import GoogleButton from '@/features/authentication/ui/GoogleButton'
import DiscordButton from '@/features/authentication/ui/DiscordButton'
import DevLogin from '@/features/authentication/ui/DevLogin'

export default function OAuthProviders() {
  return (
    <div className="flex flex-col gap-2">
      <GoogleButton />
      <DiscordButton />
      <DevLogin />
    </div>
  )
}
