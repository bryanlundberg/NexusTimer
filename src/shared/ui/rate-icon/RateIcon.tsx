import { CheckGlyph, WarningGlyph, CloseGlyph } from '@/components/ui/glyph-icons'

export default function RatedIcon({ type }: { type: 'check' | 'cross' | 'partial' }) {
  const backgroundClass =
    type === 'partial' ? 'bg-warning/10' : type === 'check' ? 'bg-success/10' : 'bg-destructive/10'

  return (
    <div className={`size-10 flex items-center justify-center mx-auto ${backgroundClass}`}>
      {type === 'check' && <CheckGlyph className={'text-success size-6'} />}
      {type === 'cross' && <CloseGlyph className={'text-destructive size-6'} />}
      {type === 'partial' && <WarningGlyph className={'size-6 text-warning'} />}
    </div>
  )
}
