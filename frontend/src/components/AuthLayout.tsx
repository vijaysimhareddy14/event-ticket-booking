import type { ReactNode } from 'react'
import { Logo } from './Logo'

/** Split-screen layout for the login and register pages. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-stone-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div className="relative z-10">
          <p className="font-display text-5xl leading-[1.05] font-extrabold">
            Every great night
            <br />
            starts with a <span className="text-[#ff5a36]">stub.</span>
          </p>
          <p className="mt-4 max-w-sm text-stone-400">Concerts, conferences, matches and plays. Find them, book them, and keep every ticket in one place.</p>
        </div>
        <div aria-hidden className="absolute -right-24 bottom-24 rotate-[-12deg] space-y-4 opacity-90">
          {['bg-rose-500', 'bg-sky-600', 'bg-amber-500'].map((color, i) => (
            <div key={color} className="flex h-24 w-96 overflow-hidden rounded-2xl bg-white/95 shadow-2xl" style={{ marginLeft: i * 40 }}>
              <div className="flex-1 space-y-2 p-4">
                <div className="h-3 w-24 rounded-full bg-stone-200" />
                <div className="h-5 w-48 rounded-full bg-stone-300" />
                <div className="h-3 w-32 rounded-full bg-stone-200" />
              </div>
              <div className={`w-20 ${color}`} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-stone-900">{title}</h1>
          <p className="mt-1 mb-8 text-stone-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
