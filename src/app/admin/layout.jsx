'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Navbar from '@/components/Navbar'

const NAV = [
  { href: '/admin',            icon: '📊', label: 'Дашборд' },
  { href: '/admin/analytics',  icon: '📈', label: 'Аналитика' },
  { href: '/admin/doctors',    icon: '👨‍⚕️', label: 'Врачи' },
  { href: '/admin/users',      icon: '👥', label: 'Пользователи' },
  { href: '/admin/bookings',   icon: '📅', label: 'Записи' },
]

const ADMIN_AUTH_KEY = 'doktorTopAdminAuth'
const ADMIN_USERS_KEY = 'doktorTopAdminUsers'

function getStoredAdmins() {
  if (typeof window === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(ADMIN_USERS_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function isAuthorizedAdmin() {
  if (typeof window === 'undefined') return false
  const email = localStorage.getItem(ADMIN_AUTH_KEY)
  const admins = getStoredAdmins()
  return Boolean(email && admins.some(user => user === email || user?.email === email))
}

export default function AdminLayout({ children }) {
  const path = usePathname()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    setAuthorized(isAuthorizedAdmin())
  }, [])

  const locked = !authorized && path !== '/admin'

  const showBanner = path !== '/admin'

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
        {showBanner && (
          <div className="mb-6 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-3 dark:border-slate-700 dark:bg-slate-900">
            <div>
              <p className="text-sm text-teal-600 font-semibold dark:text-teal-300">Скрытая админ-панель</p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Панель управления DoktorTop</h1>
            </div>
            <div className="text-sm text-gray-500 dark:text-slate-400">{new Date().toLocaleDateString('ru', { day:'numeric', month:'long', year:'numeric' })}</div>
          </div>
        )}

        <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {locked ? (
            <div className="max-w-2xl mx-auto rounded-3xl border border-gray-200 bg-gray-50 p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm text-gray-500 mb-4 dark:text-slate-400">Доступ в админ-панель закрыт.</p>
              <p className="text-base text-gray-900 font-semibold dark:text-slate-100">Чтобы попасть в систему, используйте скрытую страницу входа:</p>
              <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">/admin</p>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  )
}
