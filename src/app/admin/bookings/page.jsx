'use client'
import { useState } from 'react'
import { DOCTORS } from '@/lib/data'
import { formatPrice } from '@/lib/utils'

function genBookings() {
  const patients = ['Алишер Назаров','Малика Юсупова','Дилором Рашидова','Отабек Камалов','Зарина Ахмедова','Бобур Исмоилов','Нигора Тошматова','Санжар Умаров','Феруза Каримова','Шерзод Юлдашев']
  const statuses = ['confirmed','confirmed','confirmed','pending','cancelled']
  const types = ['online','online','offline']
  const times = ['09:00','09:30','10:00','10:30','11:00','14:00','14:30','15:00','15:30']
  const dates = ['25.06.2025','24.06.2025','23.06.2025','22.06.2025','21.06.2025']
  return Array.from({ length: 20 }, (_, i) => {
    const doc = DOCTORS[i % DOCTORS.length]
    return {
      id: `#${4800 + i}`,
      patient: patients[i % patients.length],
      doctor: doc.name,
      spec: doc.spec,
      date: dates[i % dates.length],
      time: times[i % times.length],
      type: types[i % types.length],
      status: statuses[i % statuses.length],
      price: doc.price,
    }
  })
}

const BOOKINGS = genBookings()

const STATUS_STYLE = {
  confirmed: 'bg-teal-50 text-teal-700',
  pending:   'bg-amber-50 text-amber-700',
  cancelled: 'bg-red-50 text-red-600',
}
const STATUS_LABEL = { confirmed:'Подтверждена', pending:'Ожидает', cancelled:'Отменена' }

export default function AdminBookings() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [bookings, setBookings] = useState(BOOKINGS)

  const filtered = bookings.filter(b =>
    (!status || b.status === status) &&
    (b.patient.toLowerCase().includes(search.toLowerCase()) ||
     b.doctor.toLowerCase().includes(search.toLowerCase()))
  )

  const total = filtered.reduce((s, b) => b.status !== 'cancelled' ? s + b.price : s, 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Записи к врачам</h2>
          <p className="text-sm text-gray-400">{bookings.length} записей всего</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Выручка (фильтр)</p>
          <p className="font-bold text-teal-600">{formatPrice(total)}</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label:'Подтверждены', count: bookings.filter(b=>b.status==='confirmed').length, style:'bg-teal-50 text-teal-700 border-teal-100' },
          { label:'Ожидают',      count: bookings.filter(b=>b.status==='pending').length,   style:'bg-amber-50 text-amber-700 border-amber-100' },
          { label:'Отменены',     count: bookings.filter(b=>b.status==='cancelled').length, style:'bg-red-50 text-red-600 border-red-100' },
        ].map(c => (
          <div key={c.label} className={`rounded-2xl border p-4 text-center ${c.style}`}>
            <p className="text-2xl font-bold">{c.count}</p>
            <p className="text-sm font-medium">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по пациенту или врачу..."
          className="flex-1 px-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300" />
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
          <option value="">Все статусы</option>
          <option value="confirmed">Подтверждены</option>
          <option value="pending">Ожидают</option>
          <option value="cancelled">Отменены</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[750px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-xs text-gray-400">
                {['ID','Пациент','Врач','Дата','Формат','Сумма','Статус',''].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">{b.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{b.patient}</td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800">{b.doctor}</p>
                    <p className="text-xs text-gray-400">{b.spec}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    <p>{b.date}</p>
                    <p className="text-xs text-gray-400">{b.time}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg ${b.type === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                      {b.type === 'online' ? '📹 Онлайн' : '🏥 Очно'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{formatPrice(b.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${STATUS_STYLE[b.status]}`}>
                      {STATUS_LABEL[b.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {b.status === 'pending' && (
                      <button
                        onClick={() => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, status: 'confirmed' } : x))}
                        className="text-xs px-2 py-1 bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 transition-colors">
                        Подтвердить
                      </button>
                    )}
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
