'use client'

import { ReactNode, useRef } from 'react'
import { LazyMotion } from 'motion/react'
import { ReducedMotionContext, useMotionPreference } from '../model/useLandingMotion'
import { useSky } from '../model/useSky'
import { useSmoothScroll } from '../model/useSmoothScroll'
import LandingHeader from './LandingHeader'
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
import { LandingScrollContext, LandingScrollToTopContext } from '../model/landingScroll'
import ScrollProgress from './ScrollProgress'
import VelocityMarquee from './VelocityMarquee'
import AssemblyScene from './AssemblyScene'

const loadMotionFeatures = () => import('../model/motionFeatures').then((mod) => mod.default)

export default function LandingShell({ footer }: { footer: ReactNode }) {
  const reduce = useMotionPreference()
  const skyRef = useSky()
  const containerRef = useRef<HTMLDivElement>(null)

  const scrollToTop = useSmoothScroll(containerRef, reduce)

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <ReducedMotionContext value={reduce}>
        <LandingScrollContext value={containerRef}>
          <LandingScrollToTopContext value={scrollToTop}>
            <div ref={skyRef} className="lp-root lp-landing relative h-dvh w-dvw overflow-hidden text-foreground">
              <ScrollProgress />
              <div ref={containerRef} className="relative h-full overflow-y-auto overflow-x-hidden scroll-pt-16">
                <div className="flex min-h-full flex-col">
                  <div className={frame}>
                    <LandingHeader />

                    <main>
                      <HeroPanel key={reduce ? 'static' : 'animated'} />
                      <RailFrame>
                        <AssemblyScene key={reduce ? 'static' : 'animated'} />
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
                        <FaqSection />
                        <SectionBand />
                        <ClosingPanel />
                      </RailFrame>
                    </main>

                    {footer}
                  </div>
                </div>
              </div>
            </div>
          </LandingScrollToTopContext>
        </LandingScrollContext>
      </ReducedMotionContext>
    </LazyMotion>
  )
}
