import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { useCubeActions } from '@/features/manage-cubes/model/useCubeActions'
import { PlusGlyph, SearchGlyph } from '@/components/ui/glyph-icons'
import { Nexi } from '@/shared/ui/nexi'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { lastUsedAt, orderCubes } from '@/features/select-collection/lib/orderCubes'
import { CubeListItem } from '@/features/select-collection/ui/CubeListItem'
import CubeCategoryFilter, {
  CubeCategoryFilterValue as Filter
} from '@/features/filter-cube-category/ui/CubeCategoryFilter'

export default function SelectCollection() {
  const close = useOverlayStore((state) => state.close)
  const isOpen = useOverlayStore((state) => state.isOpen)
  const cubes = useTimerStore((state) => state.cubes)
  const selectedCube = useTimerStore((state) => state.selectedCube)
  const t = useTranslations('Index')
  const format = useFormatter()
  const now = useNow()
  const { handleCreate } = useCubeActions(undefined)
  const setSelectedCube = useTimerStore((state) => state.setSelectedCube)
  const setNewScramble = useTimerStore((state) => state.setNewScramble)
  const setLastSolve = useTimerStore((state) => state.setLastSolve)

  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  // While the category dropdown is open, swallow any outside pointer/escape at
  // the capture phase so it only closes the dropdown, never the whole dialog.
  useEffect(() => {
    if (!filterOpen) return

    const onPointerDown = (e: PointerEvent) => {
      const insideDropdown = (e.target as Element | null)?.closest?.('[data-slot="dropdown-menu-content"]')
      if (insideDropdown) return
      e.preventDefault()
      e.stopPropagation()
      setFilterOpen(false)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      setFilterOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [filterOpen])

  const allCubes = useMemo(() => cubes ?? [], [cubes])

  const lastUsed = useMemo(() => new Map(allCubes.map((cube) => [cube.id, lastUsedAt(cube)])), [allCubes])

  const { recent, others } = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = allCubes
      .filter((c) => (filter === 'all' ? true : c.category === filter))
      .filter((c) => (q ? c.name.toLowerCase().includes(q) : true))
    return orderCubes(matches, lastUsed)
  }, [allCubes, filter, query, lastUsed])
  const visibleCubes = useMemo(() => [...recent, ...others], [recent, others])
  const showsSections = recent.length > 0 && others.length > 0

  const [activeId, setActiveId] = useState<string | null>(null)
  const activeIndex = (() => {
    const current = visibleCubes.findIndex((cube) => cube.id === activeId)
    if (current >= 0) return current
    return Math.max(
      0,
      visibleCubes.findIndex((cube) => cube.id === selectedCube?.id)
    )
  })()

  useEffect(() => {
    if (!isOpen || filterOpen) return

    const typeIntoSearch = (update: (q: string) => string) => {
      setQuery(update)
      const input = searchRef.current
      if (!input) return
      input.focus()
      requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length))
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      if (document.activeElement !== searchRef.current) {
        if (typeof e.key === 'string' && e.key.length === 1 && e.key !== ' ') {
          e.preventDefault()
          typeIntoSearch((q) => q + e.key)
          return
        }
        if (e.key === 'Backspace') {
          e.preventDefault()
          typeIntoSearch((q) => q.slice(0, -1))
          return
        }
      }
      if (visibleCubes.length === 0) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const step = e.key === 'ArrowDown' ? 1 : -1
        const next = (activeIndex + step + visibleCubes.length) % visibleCubes.length
        setActiveId(visibleCubes[next].id)
      } else if (e.key === 'Enter') {
        const target = e.target as Element | null
        if (target?.closest('[data-slot="dialog-content"] button')) return
        e.preventDefault()
        onSelect(visibleCubes[activeIndex].id)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, filterOpen, visibleCubes, activeIndex])

  const onSelect = (id: string) => {
    const choseCube = allCubes.find((cube) => cube.id === id)
    if (!choseCube) return
    setSelectedCube(choseCube)
    setNewScramble(choseCube)
    setLastSolve(null)
    close()
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DialogContent className="overflow-hidden p-0 sm:max-w-md" showCloseButton={false}>
        <VisuallyHidden>
          <DialogTitle>{t('HomePage.select-cube')}</DialogTitle>
          <DialogDescription></DialogDescription>
        </VisuallyHidden>

        <div className="flex h-[70dvh] max-h-112 min-w-0 flex-col overflow-hidden sm:h-104 sm:max-h-none">
          {/* Search + category filter */}
          <div className="flex items-center gap-2 border-b p-2">
            <div className="field group flex flex-1 items-center gap-2 px-3">
              <SearchGlyph className="size-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Inputs.search')}
                className="relative z-[1] h-9 w-full min-w-0 border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground pointer-coarse:h-11 sm:text-sm"
              />
            </div>

            <CubeCategoryFilter
              value={filter}
              onChange={setFilter}
              cubes={allCubes}
              modal={false}
              open={filterOpen}
              onOpenChange={setFilterOpen}
              className="pointer-coarse:h-11"
              contentClassName="z-[60]"
            />
          </div>

          {/* Cube list */}
          <div className="flex-1 space-y-1 overflow-y-auto p-2">
            {visibleCubes.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 py-4">
                <Nexi state="solving" size={72} aria-label={t('Inputs.no-results')} />
                <p className="text-sm text-muted-foreground">
                  {t('Inputs.no-results')}
                  {query.trim() && <span className="ml-1 font-medium text-foreground">&quot;{query.trim()}&quot;</span>}
                </p>
              </div>
            ) : (
              <>
                {showsSections && (
                  <p className="px-3 pt-1 pb-0.5 text-[13px] font-medium text-muted-foreground">
                    {t('PageAside.recent')}
                  </p>
                )}
                {visibleCubes.map((cube, index) => (
                  <Fragment key={cube.id}>
                    {showsSections && index === recent.length && (
                      <div aria-hidden className="mx-3 my-2 h-px bg-border" />
                    )}
                    <CubeListItem
                      cube={cube}
                      onSelect={onSelect}
                      isSelected={selectedCube?.id === cube.id}
                      isActive={activeId !== null && index === activeIndex}
                      lastUsed={index < recent.length ? format.relativeTime(lastUsed.get(cube.id)!, now) : undefined}
                    />
                  </Fragment>
                ))}
              </>
            )}
          </div>

          {/* Create collection (fixed footer) */}
          <div className="border-t p-2">
            <Button variant="outline" onClick={handleCreate} className="w-full justify-center gap-2">
              <PlusGlyph className="size-4" />
              {t('CubesPage.new-collection')}
            </Button>
            <div className="flex items-center justify-center gap-4 pt-2 text-[11px] text-muted-foreground pointer-coarse:hidden">
              <span className="flex items-center gap-1.5">
                <span className="flex gap-0.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                </span>
                {t('Inputs.navigate')}
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd>↵</Kbd>
                {t('Inputs.select')}
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd>Esc</Kbd>
                {t('Inputs.close')}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
