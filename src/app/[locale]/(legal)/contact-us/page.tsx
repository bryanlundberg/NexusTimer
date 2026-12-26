import type { Metadata } from 'next'
import { englishPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { Link } from '@/shared/config/i18n/navigation'
import { ArrowUpRightGlyph, BugGlyph, BulbGlyph, MessagesGlyph } from '@/components/ui/glyph-icons'
import LegalHero from '@/app/[locale]/(legal)/_components/LegalHero'
import { SUPPORT_EMAIL } from '@/shared/config/support'

const REPO_URL = 'https://github.com/bryanlundberg/NexusTimer'
const DISCORD_URL = 'https://discord.gg/eCgTKcavec'

export const metadata: Metadata = englishPageMetadata(
  '/contact-us',
  'Contact Us - Nexus Timer',
  'Get in touch with the Nexus Timer team by email, on Discord, or through GitHub.'
)

const ELSEWHERE = [
  {
    icon: BugGlyph,
    title: 'Found a bug',
    text: 'Open an issue on GitHub so it can be tracked and you get notified when it is fixed.',
    href: `${REPO_URL}/issues/new?template=bug_report.yml`,
    action: 'Report a bug'
  },
  {
    icon: BulbGlyph,
    title: 'Missing a feature',
    text: 'Feature requests go on GitHub too, where other cubers can add to them.',
    href: `${REPO_URL}/issues/new?template=feature_request.yml`,
    action: 'Request a feature'
  },
  {
    icon: MessagesGlyph,
    title: 'Just want to talk',
    text: 'The Discord is the fastest way to reach us and the rest of the community.',
    href: DISCORD_URL,
    action: 'Join the Discord'
  }
]

export default function ContactUsPage() {
  return (
    <>
      <LegalHero
        title="Get in touch"
        intro="Nexus Timer is run by a very small team, so email is read by an actual person. Expect a reply within a few days."
      />

      <div className="mx-auto max-w-5xl">
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="font-display text-xl font-bold break-all underline decoration-2 underline-offset-4 hover:decoration-4 active:opacity-70 md:text-3xl"
        >
          {SUPPORT_EMAIL}
        </a>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-pretty">
          Account questions, data or privacy requests, press, or anything you would rather not post in public. If you
          are writing about your account, send it from the address you signed up with so we can verify it.
        </p>

        <h2 className="mt-12 mb-2 font-display text-2xl font-bold tracking-[-0.01em] md:text-3xl">
          Other ways to reach us
        </h2>

        <ul className="divide-y border-y">
          {ELSEWHERE.map((item) => (
            <li key={item.title}>
              <Link
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start gap-4 py-5 active:bg-foreground/5"
              >
                <item.icon className="mt-0.5 size-6 shrink-0" aria-hidden />
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-[17px] leading-relaxed text-pretty">{item.text}</p>
                  <span className="mt-1 inline-block text-[17px] font-semibold underline-offset-4 group-hover:underline">
                    {item.action}
                  </span>
                </div>
                <ArrowUpRightGlyph className="mt-1 size-5 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-[17px] leading-relaxed text-pretty">
          To delete your account and its data, follow the steps on the{' '}
          <Link href="/account-deletion" className="underline underline-offset-4">
            account deletion
          </Link>{' '}
          page.
        </p>
      </div>
    </>
  )
}
