'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

const STORAGE_KEY_AUTH = 'doktorTopAdminAuth'
const STORAGE_KEY_ADMINS = 'doktorTopAdminUsers'
const ACCESS_CODE = process.env.NEXT_PUBLIC_ADMIN_ACCESS_CODE || '20082012jam'

const KPI = [
  { label: 'Выручка (месяц)',   value: '233 800 000',  unit: 'сум',  change: '+18%', up: true,  icon: '💰' },
  { label: 'Активных врачей',   value: '24',       unit: '',     change: '+12',  up: true,  icon: '👨‍⚕️' },
  { label: 'Записей сегодня',   value: '212',         unit: '',     change: '+12%', up: true,  icon: '📅' },
  { label: 'Активных подписок', value: '150',       unit: '',     change: '+67',  up: true,  icon: '⭐' },
  { label: 'Пациентов всего',   value: '1 345',      unit: '',     change: '+891', up: true,  icon: '👥' },
  { label: 'Жалобы',           value: '3',           unit: '',     change: '-2',   up: false, icon: '⚠️' },
]

const RECENT_BOOKINGS = [
  { id:'#4821', patient:'Алишер Назаров',   doctor:'Азиза Каримова', spec:'Терапевт',   time:'09:00', status:'confirmed', price:'50 000' },
  { id:'#4820', patient:'Малика Юсупова',   doctor:'Бахром Юсупов',  spec:'Кардиолог',  time:'09:30', status:'pending',   price:'80 000' },
  { id:'#4819', patient:'Дилором Рашидова', doctor:'Санжар Мирзаев', spec:'Невролог',   time:'10:00', status:'confirmed', price:'70 000' },
  { id:'#4818', patient:'Отабек Камалов',   doctor:'Дилноза Хасанова',spec:'Дерматолог',time:'10:30', status:'cancelled', price:'55 000' },
  { id:'#4817', patient:'Зарина Ахмедова',  doctor:'Улугбек Назаров', spec:'Эндокринолог',time:'11:00',status:'confirmed', price:'75 000' },
]

const RECENT_SUBS = [
  { user:'Алишер Назаров',   plan:'Premium', date:'25.06.2025', status:'active' },
  { user:'Малика Юсупова',   plan:'Standard',date:'24.06.2025', status:'active' },
  { user:'Дилором Рашидова', plan:'Clinic',  date:'23.06.2025', status:'active' },
  { user:'Отабек Камалов',   plan:'Standard',date:'22.06.2025', status:'cancelled' },
]

const STATUS_STYLE = {
  confirmed: 'bg-teal-50 text-teal-700',
  pending:   'bg-amber-50 text-amber-700',
  cancelled: 'bg-red-50 text-red-600',
  active:    'bg-teal-50 text-teal-700',
}
const STATUS_LABEL = {
  confirmed: 'Подтверждена',
  pending:   'Ожидает',
  cancelled: 'Отменена',
  active:    'Активна',
}

const PRIVILEGES = [
  'Управление врачами',
  'Управление пользователями',
  'Подтверждение и отмена записей',
  'Просмотр аналитики',
  'Управление администраторами',
]

const ROLE_PRIVILEGES = {
  'Супер-админ': [...PRIVILEGES],
  'Администратор': [
    'Управление врачами',
    'Управление пользователями',
    'Подтверждение и отмена записей',
    'Просмотр аналитики',
  ],
  'Модератор': [
    'Просмотр аналитики',
    'Подтверждение и отмена записей',
  ],
}

// Simple bar chart using divs
const CHART_DATA = [
  { day: 'Пн', bookings: 42, revenue: 5930000 },
  { day: 'Вт', bookings: 58, revenue: 8120000 },
  { day: 'Ср', bookings: 68, revenue: 9520000 },
  { day: 'Чт', bookings: 54, revenue: 7300000 },
  { day: 'Пт', bookings: 89, revenue: 12300000 },
  { day: 'Сб', bookings: 63, revenue: 8820000 },
  { day: 'Вс', bookings: 48, revenue: 6700000 },
]

function makeAdmin(email, role = 'Администратор') {
  const login = email.split('@')[0].replace(/[\.\-_]/g, ' ')
  const name = login
    .split(' ')
    .map(word => word ? word[0].toUpperCase() + word.slice(1) : '')
    .join(' ')
  const joined = new Date().toLocaleDateString('ru', { day:'numeric', month:'long', year:'numeric' })
  return {
    email,
    name: name || email,
    role,
    joined,
    permissions: ROLE_PRIVILEGES[role] || ROLE_PRIVILEGES['Администратор'],
  }
}

function normalizeAdmins(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(item => {
    if (typeof item === 'string') {
      return makeAdmin(item)
    }
    return {
      email: item.email || '',
      name: item.name || item.email || 'Администратор',
      role: item.role || 'Администратор',
      joined: item.joined || new Date().toLocaleDateString('ru', { day:'numeric', month:'long', year:'numeric' }),
      permissions: item.permissions || PRIVILEGES,
    }
  })
}

function getStoredAdmins() {
  if (typeof window === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMINS) || '[]')
    return normalizeAdmins(raw)
  } catch {
    return []
  }
}

export default function AdminDashboard() {
  const [chartMode, setChartMode] = useState('bookings')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminRole, setAdminRole] = useState('Администратор')
  const [viewAdmin, setViewAdmin] = useState(null)
  const [error, setError] = useState('')
  const [authorizedEmail, setAuthorizedEmail] = useState('')
  const [admins, setAdmins] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const storedAdmins = getStoredAdmins()
    setAdmins(storedAdmins)
    const savedAuth = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_AUTH) : ''
    if (savedAuth && storedAdmins.some(a => a.email === savedAuth)) {
      setAuthorizedEmail(savedAuth)
    }
    setLoaded(true)
  }, [])

  const isAuthorized = useMemo(() => Boolean(authorizedEmail), [authorizedEmail])
  const max = Math.max(...CHART_DATA.map(d => d[chartMode]))
  const isFirstRun = loaded && admins.length === 0

  const saveAdmins = (list) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(STORAGE_KEY_ADMINS, JSON.stringify(list))
    setAdmins(list)
  }

  const handleLogin = () => {
    setError('')
    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !code.trim()) {
      setError('Введите email и код доступа.')
      return
    }
    if (code !== ACCESS_CODE) {
      setError('Неверный код доступа.')
      return
    }

    if (admins.length === 0) {
      const nextAdmins = [makeAdmin(trimmedEmail, 'Супер-админ')]
      saveAdmins(nextAdmins)
      localStorage.setItem(STORAGE_KEY_AUTH, trimmedEmail)
      setAuthorizedEmail(trimmedEmail)
      return
    }

    if (!admins.some(a => a.email === trimmedEmail)) {
      setError('Email не найден в списке администраторов.')
      return
    }

    localStorage.setItem(STORAGE_KEY_AUTH, trimmedEmail)
    setAuthorizedEmail(trimmedEmail)
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY_AUTH)
    }
    setAuthorizedEmail('')
    setError('')
  }

  const handleAddAdmin = () => {
    setError('')
    const trimmed = adminEmail.trim().toLowerCase()
    if (!trimmed) {
      setError('Введите email для добавления.')
      return
    }
    if (admins.some(a => a.email === trimmed)) {
      setError('Пользователь уже имеет доступ.')
      return
    }
    const nextAdmins = [...admins, makeAdmin(trimmed, adminRole)]
    saveAdmins(nextAdmins)
    setAdminEmail('')
  }

  const handleRemoveAdmin = (removeEmail) => {
    const nextAdmins = admins.filter(admin => admin.email !== removeEmail)
    saveAdmins(nextAdmins)
    if (authorizedEmail === removeEmail) {
      handleLogout()
    }
  }

  if (!loaded) {
    return <div className="py-16 text-center text-gray-500 dark:text-slate-400">Загрузка...</div>
  }

  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto space-y-6 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm dark:bg-slate-900 dark:border-slate-700">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-slate-100">Секретный вход в админ-панель</h2>
          <p className="text-sm text-gray-500 mt-2">
            Введите email и секретный код доступа. Сайт не содержит публичных ссылок на админ-панель.
          </p>
        </div>

        <div className="space-y-4">
          <label className="block text-sm text-gray-600">Email администратора</label>
          <input value={email} onChange={e => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
            placeholder="admin@example.com" />

          <label className="block text-sm text-gray-600">Секретный код доступа</label>
          <input value={code} onChange={e => setCode(e.target.value)}
            type="password"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
            placeholder="Код доступа" />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button onClick={handleLogin}
            className="w-full rounded-2xl bg-teal-500 px-5 py-3 text-white font-semibold hover:bg-teal-600 transition-colors">
            Войти
          </button>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-500">
          <p>
            Если администраторов ещё нет, первый успешный вход автоматически создаст первого администратора.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">Вход выполнен как</p>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-slate-100">{authorizedEmail}</h2>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleLogout}
            className="rounded-2xl border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
            Выйти
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-teal-100 bg-teal-50 p-6">
          <p className="text-sm text-teal-700 font-semibold mb-4">Привилегии администратора</p>
          <ul className="space-y-3 text-sm text-gray-700">
            {PRIVILEGES.map(item => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Управление доступом</h2>
              <p className="text-sm text-gray-500">Добавляйте и удаляйте администраторов, которые могут открыть скрытую панель.</p>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <input value={adminEmail} onChange={e => setAdminEmail(e.target.value)}
              className="rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
              placeholder="Email для доступа" />
            <select value={adminRole} onChange={e => setAdminRole(e.target.value)}
              className="rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
              <option>Администратор</option>
              <option>Супер-админ</option>
              <option>Модератор</option>
            </select>
            <button onClick={handleAddAdmin}
              className="rounded-2xl bg-teal-500 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-600 transition-colors">
              Добавить администратора
            </button>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs uppercase text-gray-400">
                <th className="px-4 py-3 font-medium">Имя</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Роль</th>
                <th className="px-4 py-3 font-medium">Действие</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((item) => (
                <tr key={item.email} className="border-t border-gray-100">
                  <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{item.email}</td>
                  <td className="px-4 py-3 text-gray-500">{item.role}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setViewAdmin(item)}
                        className="rounded-2xl border border-gray-200 px-3 py-2 text-xs text-teal-700 hover:bg-teal-50 transition-colors">
                        Просмотреть
                      </button>
                      <button onClick={() => handleRemoveAdmin(item.email)}
                        className="rounded-2xl border border-gray-200 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 transition-colors">
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-sm text-gray-500">Список администраторов пуст. Выполните вход первым, чтобы создать администратора.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {viewAdmin && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-teal-700 font-semibold">Профиль администратора</p>
                <h2 className="text-2xl font-bold text-gray-900">{viewAdmin.name}</h2>
              </div>
              <button onClick={() => setViewAdmin(null)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-xs uppercase text-gray-400 mb-2">Email</p>
                <p className="font-medium text-gray-900">{viewAdmin.email}</p>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-xs uppercase text-gray-400 mb-2">Роль</p>
                <p className="font-medium text-gray-900">{viewAdmin.role}</p>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-xs uppercase text-gray-400 mb-2">Дата добавления</p>
                <p className="font-medium text-gray-900">{viewAdmin.joined}</p>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-xs uppercase text-gray-400 mb-2">Привилегии</p>
                <ul className="space-y-2 text-sm text-gray-700">
                  {viewAdmin.permissions.map((perm) => (
                    <li key={perm} className="flex items-center gap-2">
                      <span className="text-teal-600">•</span> {perm}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setViewAdmin(null)}
                className="rounded-2xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600 transition-colors">
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing dashboard content */}
      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {KPI.map(k => (
          <div key={k.label} className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="flex items-start justify-between mb-2">
              <span className="text-xl">{k.icon}</span>
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-lg ${k.up ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-500'}`}>
                {k.change}
              </span>
            </div>
            <p className="text-xl font-bold text-gray-900">{k.value} <span className="text-sm font-normal text-gray-400">{k.unit}</span></p>
            <p className="text-xs text-gray-400 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-800">Активность за неделю</h2>
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {[['bookings','Записи'],['revenue','Выручка']].map(([v,l]) => (
                <button key={v} onClick={() => setChartMode(v)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${chartMode === v ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-400'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-3 h-36">
            {CHART_DATA.map(d => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-400">
                  {chartMode === 'bookings' ? d.bookings : (d.revenue/1000000).toFixed(1)+'M'}
                </span>
                <div className="w-full rounded-t-lg bg-teal-500 transition-all"
                  style={{ height: `${(d[chartMode] / max) * 100}px`, minHeight: 4 }} />
                <span className="text-xs text-gray-400">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent subscriptions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Новые подписки</h2>
            <Link href="/pricing" className="text-xs text-teal-600 hover:underline">Все планы</Link>
          </div>
          <div className="space-y-3">
            {RECENT_SUBS.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-bold shrink-0">
                  {s.user[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{s.user}</p>
                  <p className="text-xs text-gray-400">{s.date}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-gray-700">{s.plan}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-md ${STATUS_STYLE[s.status]}`}>
                    {s.status === 'active' ? 'Активна' : 'Отменена'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-800">Последние записи</h2>
          <Link href="/admin/bookings" className="text-xs text-teal-600 hover:underline">Все записи</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="text-xs text-gray-400 border-b border-gray-100">
                <th className="text-left pb-2 font-medium">ID</th>
                <th className="text-left pb-2 font-medium">Пациент</th>
                <th className="text-left pb-2 font-medium">Врач</th>
                <th className="text-left pb-2 font-medium">Время</th>
                <th className="text-left pb-2 font-medium">Сумма</th>
                <th className="text-left pb-2 font-medium">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {RECENT_BOOKINGS.map(b => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 text-gray-400 font-mono text-xs">{b.id}</td>
                  <td className="py-2.5 font-medium text-gray-800">{b.patient}</td>
                  <td className="py-2.5">
                    <p className="text-gray-800">{b.doctor}</p>
                    <p className="text-xs text-gray-400">{b.spec}</p>
                  </td>
                  <td className="py-2.5 text-gray-600">{b.time}</td>
                  <td className="py-2.5 font-medium text-gray-800">{b.price} сум</td>
                  <td className="py-2.5">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${STATUS_STYLE[b.status]}`}>
                      {STATUS_LABEL[b.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
