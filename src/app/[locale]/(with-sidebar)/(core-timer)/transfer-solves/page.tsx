'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import EmptyGrid from '@/features/solves-grid/ui/EmptyGrid'
import { Link } from '@/shared/config/i18n/navigation'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import useTransferSolves from '@/widgets/transfer-solves/model/useTransferSolves'
import CubeSelect from '@/widgets/transfer-solves/ui/CubeSelect'
import TransferSolvesList from '@/widgets/transfer-solves/ui/TransferSolvesList'

export default function TransferSolvesPage() {
  const t = useTranslations('Index.TransferSolvesPage')
  const tRail = useTranslations('Index.SolvesRail')
  const tCubes = useTranslations('Index.PageAside')
  const {
    cubes,
    sourceCube,
    destinations,
    destinationCube,
    changeSource,
    changeDestination,
    selectedSolves,
    setSelectedSolves,
    isTransferring,
    displaySolves,
    handleTransfer
  } = useTransferSolves()

  const count = selectedSolves.length
  const allSelected = displaySolves.length > 0 && count === displaySolves.length
  const hasNoDestination = !!sourceCube && destinations.length === 0

  return (
    <div className="flex h-dvh min-h-0 flex-col">
      <CoreHeader breadcrumbs={[{ label: t('title'), href: '/transfer-solves' }]} />
      <BackBar href="/solves" title={t('title')} />

      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
        <div className="flex flex-col gap-3 px-3 pt-2 sm:flex-row md:pt-4">
          <CubeSelect
            id="transfer-source"
            label={t('collection-origin')}
            cubes={cubes}
            value={sourceCube?.id ?? ''}
            onChange={changeSource}
          />
          <CubeSelect
            id="transfer-destination"
            label={t('collection-destination')}
            cubes={destinations}
            value={destinationCube?.id ?? ''}
            disabled={destinations.length === 0}
            onChange={changeDestination}
          />
        </div>

        {hasNoDestination && (
          <p className="flex flex-wrap items-center gap-x-2 px-3 pt-2 text-base">
            {t('no-destination')}
            <Link
              href="/cubes"
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 active:opacity-70"
            >
              {tCubes('new-cube')}
            </Link>
          </p>
        )}

        {!sourceCube && (
          <EmptyGrid title={t('no-source-title')} description={t('no-source-description')} nexiState="hello" />
        )}
        {sourceCube && displaySolves.length === 0 && (
          <EmptyGrid title={t('no-solves')} description={t('empty-vault')} />
        )}

        {displaySolves.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-3 px-3 pt-3">
              <span className="text-base tabular-nums">{tRail('solves', { count: displaySolves.length })}</span>
              <Button
                variant="ghost"
                className="-mr-3 h-11 text-base"
                onClick={() => setSelectedSolves(allSelected ? [] : displaySolves.map((solve) => solve.id))}
              >
                {allSelected ? t('deselect-all') : t('select-all')}
              </Button>
            </div>

            <TransferSolvesList solves={displaySolves} selected={selectedSolves} onChange={setSelectedSolves} />

            {count > 0 && (
              <div className="border-t p-3">
                <Button
                  size="lg"
                  className="h-12 w-full gap-2 text-base"
                  onClick={handleTransfer}
                  disabled={!destinationCube || isTransferring}
                  aria-busy={isTransferring}
                >
                  {isTransferring && <SpinnerGlyph className="size-5 animate-spin" />}
                  <span className="truncate">
                    {destinationCube ? t('transfer-to', { count, name: destinationCube.name }) : t('pick-destination')}
                  </span>
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
