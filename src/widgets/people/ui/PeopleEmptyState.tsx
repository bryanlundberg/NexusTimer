'use client'

import { Button } from '@/components/ui/button'
import { CloseGlyph } from '@/components/ui/glyph-icons'
import { Nexi } from '@/shared/ui/nexi'
import { useTranslations } from 'next-intl'
import { useQueryState } from 'nuqs'
import { usePeopleSearch } from '@/widgets/navigation-header/model/usePeopleSearch'

export default function PeopleEmptyState() {
  const t = useTranslations('Index.PeoplePage')
  const { search, clearSearch } = usePeopleSearch()
  const [country, setCountry] = useQueryState('country')

  const clearFilters = () => {
    clearSearch()
    setCountry(null)
  }

  if (!search) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
        <Nexi state="think" size={88} />
        <p className="text-[15px] text-muted-foreground">{t('no-users-found')}</p>
        {country && (
          <Button variant="outline" size="sm" className="gap-1.5 pointer-coarse:h-11" onClick={clearFilters}>
            <CloseGlyph className="size-4" />
            {t('clear-filters')}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <Nexi state="think" size={88} />
      <p className="text-[15px] text-muted-foreground">
        {t.rich('no-results-for', {
          query: search,
          b: (chunks) => <span className="font-semibold text-foreground">{chunks}</span>
        })}
      </p>
      <Button variant="outline" size="sm" className="gap-1.5 pointer-coarse:h-11" onClick={clearFilters}>
        <CloseGlyph className="size-4" />
        {t(country ? 'clear-filters' : 'clear-search')}
      </Button>
    </div>
  )
}
