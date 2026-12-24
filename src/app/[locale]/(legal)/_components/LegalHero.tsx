interface LegalHeroProps {
  title: string
  intro?: string
}

export default function LegalHero({ title, intro }: LegalHeroProps) {
  return (
    <header className="mx-auto flex max-w-5xl flex-col gap-4 pt-8 pb-10 md:pt-14">
      <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-[-0.02em] text-balance md:text-6xl">
        {title}
      </h1>
      {intro && <p className="max-w-2xl text-lg leading-relaxed text-pretty">{intro}</p>}
    </header>
  )
}
