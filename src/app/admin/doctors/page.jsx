'use client'
import { useState } from 'react'
import { DOCTORS } from '@/lib/data'
import { formatPrice } from '@/lib/utils'

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState(
    DOCTORS.map(d => ({ ...d, status: 'active', totalBookings: Math.floor(Math.random()*300)+50, revenue: d.price * (Math.floor(Math.random()*200)+50) }))
  )
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.spec.toLowerCase().includes(search.toLowerCase())
  )

  const toggleStatus = (id) => {
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, status: d.status === 'active' ? 'blocked' : 'active' } : d))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Управление врачами</h2>
          <p className="text-sm text-gray-400">{doctors.length} врачей на платформе</p>
        </div>
        <button onClick={() => { setSelected(null); setShowModal(true) }}
          className="px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-semibold hover:bg-teal-600 transition-colors">
          + Добавить врача
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по имени или специальности..."
          className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-xs text-gray-400">
                <th className="text-left px-5 py-3 font-medium">Врач</th>
                <th className="text-left px-4 py-3 font-medium">Регион</th>
                <th className="text-left px-4 py-3 font-medium">Записей</th>
                <th className="text-left px-4 py-3 font-medium">Выручка</th>
                <th className="text-left px-4 py-3 font-medium">Рейтинг</th>
                <th className="text-left px-4 py-3 font-medium">Статус</th>
                <th className="text-left px-4 py-3 font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(d => (
                <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ background: d.color }}>{d.avatar}</div>
                      <div>
                        <p className="font-medium text-gray-800">{d.name}</p>
                        <p className="text-xs text-gray-400">{d.spec} · {d.exp} лет</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{d.region}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{d.totalBookings}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{(d.revenue/1000000).toFixed(1)}M сум</td>
                  <td className="px-4 py-3">
                    <span className="text-amber-600 font-medium">⭐ {d.rating}</span>
                    <span className="text-xs text-gray-400 ml-1">({d.reviews})</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                      d.status === 'active' ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-600'
                    }`}>
                      {d.status === 'active' ? '✓ Активен' : '✗ Заблокирован'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setSelected(d); setShowModal(true) }}
                        className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                        Изменить
                      </button>
                      <button onClick={() => toggleStatus(d.id)}
                        className={`text-xs px-2 py-1 rounded-lg transition-colors ${
                          d.status === 'active'
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                        }`}>
                        {d.status === 'active' ? 'Блок' : 'Разблок'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 text-lg mb-4">
              {selected ? 'Редактировать врача' : 'Добавить врача'}
            </h3>
            <div className="space-y-3">
              {[
                ['ФИО', selected?.name || '', 'text'],
                ['Специальность', selected?.spec || '', 'text'],
                ['Регион', selected?.region || '', 'text'],
                ['Стаж (лет)', selected?.exp || '', 'number'],
                ['Цена (сум)', selected?.price || '', 'number'],
              ].map(([label, val, type]) => (
                <div key={label}>
                  <label className="text-xs text-gray-500 font-medium block mb-1">{label}</label>
                  <input defaultValue={val} type={type}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300" />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-500 font-medium block mb-1">Онлайн-консультации</label>
                <select defaultValue={selected?.online ? 'true' : 'false'}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
                  <option value="true">Доступен онлайн</option>
                  <option value="false">Только очно</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">
                Отмена
              </button>
              <button onClick={() => setShowModal(false)}
                className="flex-[2] py-2.5 bg-teal-500 text-white rounded-xl text-sm font-semibold hover:bg-teal-600 transition-colors">
                {selected ? 'Сохранить' : 'Добавить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
