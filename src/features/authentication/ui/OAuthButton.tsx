'use client'

import { Button } from '@/components/ui/button'

interface Props {
  label: string
  onClick: () => void
  children: React.ReactNode
}

export default function OAuthButton({ label, onClick, children }: Props) {
  return (
    <Button type="button" size="lg" variant="outline" onClick={onClick} className="h-12 w-full gap-3 text-base">
      {children}
      {label}
    </Button>
  )
}
