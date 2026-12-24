import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CloseGlyph, SearchGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { useQueryState } from 'nuqs'
import { CountryCombobox } from '@/shared/ui/country-combobox/CountryCombobox'
import { useCompareUsersStore } from '@/features/compare-users/model/useCompareUsersStore'
import { usePeopleSearch } from '@/widgets/navigation-header/model/usePeopleSearch'
import { PageHeader } from '@/shared/ui/page-header/PageHeader'

interface PeoplePageHeaderProps {
  total?: number
  showing?: number
}

export default function PeoplePageHeader({ total, showing }: PeoplePageHeaderProps) {
  const t = useTranslations('Index.PeoplePage')
  const { searchTerm, setSearchTerm, clearSearch } = usePeopleSearch()
  const basketCount = useCompareUsersStore((state) => state.users.length)
  const [country, setCountry] = useQueryState('country')
  const [, setPage] = useQueryState('page')

  const handleCountryChange = async (code: string | null) => {
    await setCountry(code)
    await setPage(null)
  }

  return (
    <div className="flex flex-col justify-between gap-4 mb-4">
      <PageHeader
        title={t('find-cubers')}
        className="mb-0"
        meta={
          <p className="min-h-5 text-[13px]">
            {total !== undefined &&
              showing !== undefined &&
              t.rich('showing-members', {
                showing,
                total,
                b: (chunks) => <span className="font-semibold text-foreground">{chunks}</span>
              })}
            {basketCount > 0 && (
              <>
                {' · '}
                {t.rich('compare-basket', {
                  count: basketCount,
                  b: (chunks) => <span className="font-semibold text-primary">{chunks}</span>
                })}
              </>
            )}
          </p>
        }
      />

      <div className="flex items-center gap-2">
        <div className="group relative min-w-0 flex-1 sm:max-w-96">
          <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 z-[2] -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label={t('search')}
            placeholder={t('search-placeholder')}
            value={searchTerm || ''}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            className="h-10 w-full appearance-none pr-10 pl-9 pointer-coarse:h-12 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label={t('clear-search')}
              onClick={() => {
                setSearchTerm('')
                clearSearch()
              }}
              className="absolute right-1 top-1/2 z-[2] grid size-8 -translate-y-1/2 place-items-center text-muted-foreground transition-colors hover:text-foreground pointer-coarse:size-10"
            >
              <CloseGlyph className="size-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          <CountryCombobox
            value={country}
            onChange={handleCountryChange}
            placeholder={t('all-countries')}
            clearLabel={t('all-countries')}
            searchPlaceholder={t('search-country')}
            emptyText={t('no-country-found')}
            compact
            className="h-10 pointer-coarse:h-12 max-sm:w-10 max-sm:px-0 max-sm:pointer-coarse:w-12 sm:w-44"
          />
          {country && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('all-countries')}
              className="size-10 shrink-0 text-muted-foreground hover:text-foreground max-sm:hidden"
              onClick={() => handleCountryChange(null)}
            >
              <CloseGlyph className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
