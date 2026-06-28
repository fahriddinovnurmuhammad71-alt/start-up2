'use client'
import { useState } from 'react'

const USERS = [
  { id:1,  name:'Алишер Назаров',   email:'alisher@mail.uz',  region:'Ташкент',   plan:'Premium',  joined:'10.01.2025', visits:12, status:'active' },
  { id:2,  name:'Малика Юсупова',   email:'malika@gmail.com', region:'Самарканд', plan:'Standard', joined:'15.02.2025', visits:5,  status:'active' },
  { id:3,  name:'Дилором Рашидова', email:'dilorom@mail.uz',  region:'Фергана',   plan:'Free',     joined:'01.03.2025', visits:2,  status:'active' },
  { id:4,  name:'Отабек Камалов',   email:'otabek@mail.uz',   region:'Бухара',    plan:'Clinic',   joined:'20.01.2025', visits:28, status:'active' },
  { id:5,  name:'Зарина Ахмедова',  email:'zarina@gmail.com', region:'Наманган',  plan:'Free',     joined:'05.04.2025', visits:1,  status:'inactive' },
  { id:6,  name:'Бобур Исмоилов',   email:'bobur@mail.uz',    region:'Андижан',   plan:'Standard', joined:'18.03.2025', visits:7,  status:'active' },
  { id:7,  name:'Нигора Тошматова', email:'nigora@gmail.com', region:'Ташкент',   plan:'Premium',  joined:'02.02.2025', visits:19, status:'active' },
  { id:8,  name:'Санжар Умаров',    email:'sanjarbek@mail.uz',region:'Хорезм',    plan:'Free',     joined:'14.05.2025', visits:3,  status:'active' },
]

const PLAN_STYLE = {
  Free:     'bg-gray-100 text-gray-600',
  Standard: 'bg-blue-50 text-blue-700',
  Premium:  'bg-amber-50 text-amber-700',
  Clinic:   'bg-purple-50 text-purple-700',
}

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [plan, setPlan]     = useState('')
  const [users, setUsers]   = useState(USERS)

  const filtered = users.filter(u =>
    (!plan || u.plan === plan) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) ||
     u.email.toLowerCase().includes(search.toLowerCase()))
  )

  const toggle = (id) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Пользователи</h2>
          <p className="text-sm text-gray-400">{users.length} зарегистрированных</p>
        </div>
        <div className="flex gap-3 text-sm">
          {['Free','Standard','Premium','Clinic'].map(p => (
            <div key={p} className="text-center">
              <p className="font-bold text-gray-800">{users.filter(u => u.plan === p).length}</p>
              <p className="text-xs text-gray-400">{p}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по имени или email..."
          className="flex-1 px-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300" />
        <select value={plan} onChange={e => setPlan(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
          <option value="">Все планы</option>
          {['Free','Standard','Premium','Clinic'].map(p => <option key={p}>{p}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-xs text-gray-400">
                {['Пользователь','Регион','Подписка','Визитов','Зарегистрирован','Статус',''].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-bold shrink-0">
                        {u.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{u.name}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">{u.region}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${PLAN_STYLE[u.plan]}`}>{u.plan}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800">{u.visits}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{u.joined}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                      u.status === 'active' ? 'bg-teal-50 text-teal-700' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {u.status === 'active' ? 'Активен' : 'Неактивен'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggle(u.id)}
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                      {u.status === 'active' ? 'Заблок' : 'Разблок'}
                    </button>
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
