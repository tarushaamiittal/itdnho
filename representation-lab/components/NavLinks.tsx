'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname()
  return (
    <ul className="nav-list">
      {items.map((it) => {
        const active = pathname === it.href || (it.href.split('/').length > 2 && pathname?.startsWith(it.href + '/'))
        return (
          <li key={it.href}>
            <Link href={it.href} aria-current={active ? 'page' : undefined}>{it.label}</Link>
          </li>
        )
      })}
    </ul>
  )
}
