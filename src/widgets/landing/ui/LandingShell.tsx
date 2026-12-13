'use client'

import { Fragment, ReactNode, useRef, useState } from 'react'
import { LazyMotion } from 'motion/react'
import { ReducedMotionContext, useMotionPreference } from '../model/useLandingReducedMotion'
import { useSmoothScroll } from '../model/useSmoothScroll'
import LandingHeader from './LandingHeader'
import PinnedBar from './PinnedBar'
import HeroPanel from './HeroPanel'
import PlatformSection from './PlatformSection'
import UnifiedSection from './UnifiedSection'
import TestimonialRotator from './TestimonialRotator'
import FeatureGrid from './FeatureGrid'
import OpenSourceSection from './OpenSourceSection'
import FaqSection from './FaqSection'
import ClosingPanel from './ClosingPanel'
import RailFrame from './RailFrame'
import SectionBand from './SectionBand'
import { frame } from '../lib/rails'
import { LandingScrollContext } from '../model/landingScroll'
import ScrollProgress from './ScrollProgress'
import VelocityMarquee from './VelocityMarquee'
import AssemblyScene from './AssemblyScene'

const loadMotionFeatures = () => import('../model/motionFeatures').then((mod) => mod.default)

export default function LandingShell({ footer }: { footer: ReactNode }) {
  const reduce = useMotionPreference()
  const motionKey = reduce ? 'static' : 'animated'
  const [pastHero, setPastHero] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useSmoothScroll(containerRef, reduce)

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <ReducedMotionContext value={reduce}>
        <LandingScrollContext value={containerRef}>
          <div className="lp-root lp-night relative h-dvh w-dvw overflow-hidden text-foreground">
            <ScrollProgress />
            <div
              ref={containerRef}
              onScroll={(e) => setPastHero(e.currentTarget.scrollTop > e.currentTarget.clientHeight - 64)}
              className="relative h-full overflow-y-auto overflow-x-hidden"
            >
              <div className="flex min-h-full flex-col">
                <div className={frame}>
                  <PinnedBar showAction={pastHero} />
                  <LandingHeader />

                  <main>
                    <HeroPanel key={`hero-${motionKey}`} />
                    <RailFrame>
                      {/* Reset motion styles without remounting the FAQ accordion. */}
                      <Fragment key={motionKey}>
                        <AssemblyScene />
                        <SectionBand />
                        <PlatformSection />
                        <SectionBand variant="hatch" />
                        <UnifiedSection />
                        <SectionBand />
                        <VelocityMarquee />
                        <FeatureGrid />
                        <SectionBand variant="hatch" />
                        <OpenSourceSection />
                        <SectionBand />
                        <TestimonialRotator />
                        <SectionBand variant="hatch" />
                      </Fragment>
                      <FaqSection />
                      <SectionBand />
                    </RailFrame>
                    <ClosingPanel key={`closing-${motionKey}`} />
                  </main>

                  {footer}
                </div>
              </div>
            </div>
          </div>
        </LandingScrollContext>
      </ReducedMotionContext>
    </LazyMotion>
  )
}
