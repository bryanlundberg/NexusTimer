import DiscordIcon from '@/components/ui/discord-icon'
import GithubIcon from '@/components/ui/github-icon'

const LINKS = [
  { label: 'Discord', href: 'https://discord.gg/eCgTKcavec', Icon: DiscordIcon },
  { label: 'GitHub', href: 'https://github.com/bryanlundberg/NexusTimer', Icon: GithubIcon }
]

export function MobileMoreLinks() {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {LINKS.map(({ label, href, Icon }) => (
        <li key={label} className="flex">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground outline-none active:bg-foreground/10 active:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Icon size={18} />
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}
