interface LegalIndexProps {
  sections: { id: string; title: string }[]
}

export function LegalIndex({ sections }: LegalIndexProps) {
  const links = (
    <ul className="flex flex-col">
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className="flex min-h-11 items-center py-1.5 text-base leading-snug underline-offset-4 hover:underline active:opacity-70 lg:min-h-9 lg:text-[15px]"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <details className="mb-8 border-y lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center text-base font-semibold">On this page</summary>
        <nav aria-label="On this page" className="pb-3">
          {links}
        </nav>
      </details>
      <nav
        aria-label="On this page"
        className="scrollbar-hide sticky top-8 hidden max-h-[calc(100dvh-4rem)] self-start overflow-y-auto lg:block"
      >
        <p className="mb-2 text-base font-semibold">On this page</p>
        {links}
      </nav>
    </>
  )
}
