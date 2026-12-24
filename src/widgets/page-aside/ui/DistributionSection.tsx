'use client'

import { useTranslations } from 'next-intl'
import { Solve } from '@/entities/solve/model/types'
import { PageAsideSection } from '@/shared/ui/page-aside/PageAsideSection'
import DistributionChart from '@/widgets/page-aside/ui/DistributionChart'

interface DistributionSectionProps {
  solves: Solve[]
}

export default function DistributionSection({ solves }: DistributionSectionProps) {
  const t = useTranslations('Index.PageAside')

  return (
    <PageAsideSection title={t('distribution')}>
      <DistributionChart solves={solves} />
    </PageAsideSection>
  )
}
