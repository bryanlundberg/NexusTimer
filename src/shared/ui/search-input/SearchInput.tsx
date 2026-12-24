'use client'

import { useTranslations } from 'next-intl'
import { CloseGlyph, SearchGlyph } from '@/components/ui/glyph-icons'
import { Input } from '@/components/ui/input'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
}

export default function SearchInput({ value, onChange }: SearchInputProps) {
  const t = useTranslations('Index.Inputs')

  return (
    <div className="group relative min-w-0 flex-1">
      <SearchGlyph className="pointer-events-none absolute top-1/2 left-3 z-[2] size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
      <Input
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label={t('search')}
        placeholder={t('search')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape' && value) {
            event.preventDefault()
            event.stopPropagation()
            onChange('')
          }
        }}
        className="w-full appearance-none pr-11 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          aria-label={t('clear')}
          onClick={() => onChange('')}
          className="absolute top-1/2 right-0 z-[2] grid size-10 -translate-y-1/2 cursor-pointer place-items-center text-muted-foreground transition-colors hover:text-foreground pointer-coarse:size-11"
        >
          <CloseGlyph className="size-4" />
        </button>
      )}
    </div>
  )
}
