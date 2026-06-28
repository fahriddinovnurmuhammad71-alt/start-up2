'use client'
import { useState } from 'react'
import { DOCTORS, SPECIALTIES, REGIONS } from '@/lib/data'
import DoctorCard from '@/components/DoctorCard'

export default function DoctorsPage() {
  const [spec, setSpec]         = useState('')
  const [region, setRegion]     = useState('')
  const [onlineOnly, setOnline] = useState(false)
  const [search, setSearch]     = useState('')

  const filtered = DOCTORS.filter(d =>
    (!spec       || d.spec   === spec) &&
    (!region     || d.region === region) &&
    (!onlineOnly || d.online) &&
    (!search     || d.name.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="anim-slide">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Найти врача</h1>
      <p className="text-gray-500 mb-6">{DOCTORS.length} специалистов по всему Узбекистану</p>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6">
        <div className="grid md:grid-cols-4 gap-3">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Поиск по имени..."
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <select value={spec} onChange={e => setSpec(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
            <option value="">Все специальности</option>
            {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={region} onChange={e => setRegion(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300">
            <option value="">Все регионы</option>
            {REGIONS.map(r => <option key={r}>{r}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={onlineOnly} onChange={e => setOnline(e.target.checked)}
              className="w-4 h-4 accent-teal-500" />
            Только онлайн
          </label>
        </div>
        {(spec || region || onlineOnly || search) && (
          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs text-gray-400">Найдено: {filtered.length}</span>
            <button onClick={() => { setSpec(''); setRegion(''); setOnline(false); setSearch('') }}
              className="text-xs text-teal-600 hover:underline">
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="font-medium text-lg">Врачи не найдены</p>
            <p className="text-sm mt-1">Попробуйте изменить фильтры</p>
          </div>
        ) : (
          filtered.map(d => <DoctorCard key={d.id} doctor={d} />)
        )}
      </div>
    </div>
  )
}
