'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/doctors',      label: 'Врачи' },
  { href: '/booking',      label: 'Запись' },
  { href: '/card',         label: 'Моя карта' },
  { href: '/ai',           label: '🤖 ИИ-консультант' },
  { href: '/telemedicine', label: '📹 Телемедицина' },
  { href: '/pricing',      label: '⭐ Подписки' },
]

export default function Navbar() {
  const path = usePathname()
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem('doktorTopTheme')
    const preferred = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    setTheme(preferred)
    document.documentElement.classList.toggle('dark', preferred === 'dark')
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem('doktorTopTheme', next)
      document.documentElement.classList.toggle('dark', next === 'dark')
    }
  }

  return (
    <header className="bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-1 overflow-x-auto">
        <Link href="/" className="flex items-center gap-2 mr-4 shrink-0">
          <span className="text-xl">🩺</span>
          <span className="font-bold text-teal-600 dark:text-teal-300 text-lg">DoktorTop</span>
        </Link>
        {links.map(l => (
          <Link
            key={l.href}
            href={l.href}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              path === l.href
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-teal-200'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            {l.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={toggleTheme}
          className="ml-auto rounded-2xl border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? '☀️ Светлая' : '🌙 Тёмная'}
        </button>
      </div>
    </header>
  )
}
