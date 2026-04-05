'use client'

import Link from 'next/link'
import { FlowButton } from '@/components/ui/flow-button'

export default function KookiNavbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex items-center justify-between px-4 md:px-8 h-16 md:h-24">

        {/* Logo */}
        <Link href="/">
          <img src="/logo.png" alt="Kooki" className="h-12 md:h-20 w-auto" />
        </Link>

        {/* Boutons auth */}
        <div className="flex items-center gap-2 md:gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-white/90 hover:text-white transition-colors"
          >
            Se connecter
          </Link>
          <FlowButton
            href="/register"
            text={
              <>
                <span className="hidden sm:inline">Commencer gratuitement</span>
                <span className="sm:hidden">Commencer</span>
              </>
            }
            className="px-5 py-2 text-xs"
          />
        </div>
      </div>
    </nav>
  )
}
