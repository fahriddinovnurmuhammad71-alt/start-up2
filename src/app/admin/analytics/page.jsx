'use client'
import { useState } from 'react'

const MONTHLY = [
  { month:'Янв', revenue:18500000, bookings:280, users:320 },
  { month:'Фев', revenue:22100000, bookings:340, users:410 },
  { month:'Мар', revenue:25600000, bookings:390, users:520 },
  { month:'Апр', revenue:29800000, bookings:445, users:680 },
  { month:'Май', revenue:34200000, bookings:510, users:890 },
  { month:'Июн', revenue:42800000, bookings:620, users:1240 },
]

const REGIONS_DATA = [
  { name:'Ташкент',     users:18400, share:38 },
  { name:'Самарканд',   users:7200,  share:15 },
  { name:'Фергана',     users:5800,  share:12 },
  { name:'Андижан',     users:4900,  share:10 },
  { name:'Наманган',    users:3600,  share:7  },
  { name:'Бухара',      users:2900,  share:6  },
  { name:'Прочие',      users:5491,  share:12 },
]

const SPECS_DATA = [
  { spec:'Терапевт',    count:1840, pct:38 },
  { spec:'Педиатр',     count:920,  pct:19 },
  { spec:'Кардиолог',   count:620,  pct:13 },
  { spec:'Гинеколог',   count:480,  pct:10 },
  { spec:'Невролог',    count:340,  pct:7  },
  { spec:'Прочие',      count:620,  pct:13 },
]

const COLORS = ['#1D9E75','#378ADD','#D85A30','#BA7517','#533AB7','#0F6E56','#D4537E']

export default function AdminAnalytics() {
  const [metric, setMetric] = useState('revenue')
  const max = Math.max(...MONTHLY.map(d => d[metric]))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Аналитика</h2>
        <p className="text-sm text-gray-400">Данные за 2025 год</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label:'Выручка (всего)',    value:'172.6M', unit:'сум',   icon:'💰', bg:'bg-teal-50 text-teal-700' },
          { label:'Всего записей',      value:'2 585',  unit:'',      icon:'📅', bg:'bg-blue-50 text-blue-700' },
          { label:'Новых пользователей',value:'4 060',  unit:'',      icon:'👥', bg:'bg-purple-50 text-purple-700' },
          { label:'Средний чек',        value:'66 800', unit:'сум',   icon:'💳', bg:'bg-amber-50 text-amber-700' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.bg.split(' ')[0]} border-opacity-50`} style={{ borderColor: 'currentColor', borderWidth: 0.5 }}>
            <div className={`text-2xl mb-1`}>{s.icon}</div>
            <p className="text-xl font-bold text-gray-900">{s.value} <span className="text-sm font-normal text-gray-500">{s.unit}</span></p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Monthly chart */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800">Динамика по месяцам</h3>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {[['revenue','Выручка'],['bookings','Записи'],['users','Пользователи']].map(([v,l]) => (
              <button key={v} onClick={() => setMetric(v)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${metric === v ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-400'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-end gap-4 h-40">
          {MONTHLY.map((d, i) => (
            <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs text-gray-400">
                {metric === 'revenue' ? (d[metric]/1000000).toFixed(1)+'M' : d[metric]}
              </span>
              <div className="w-full rounded-t-xl transition-all"
                style={{ height: `${(d[metric]/max)*120}px`, minHeight:4, background: `hsl(${155 - i*5}, 65%, 45%)` }} />
              <span className="text-xs text-gray-400">{d.month}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Regions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">По регионам</h3>
          <div className="space-y-3">
            {REGIONS_DATA.map((r, i) => (
              <div key={r.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{r.name}</span>
                  <span className="text-gray-400">{r.users.toLocaleString()} · {r.share}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="h-2 rounded-full transition-all"
                    style={{ width: `${r.share}%`, background: COLORS[i] }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Specialties */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">По специальностям</h3>
          <div className="space-y-3">
            {SPECS_DATA.map((s, i) => (
              <div key={s.spec}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{s.spec}</span>
                  <span className="text-gray-400">{s.count} · {s.pct}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="h-2 rounded-full transition-all"
                    style={{ width: `${s.pct}%`, background: COLORS[i] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conversion */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Воронка конверсии</h3>
        <div className="flex items-end gap-3">
          {[
            { label:'Посетители', value:124000, pct:100, color:'#E1F5EE' },
            { label:'Регистрация', value:48000,  pct:39,  color:'#9FE1CB' },
            { label:'Первая запись',value:12800,  pct:27,  color:'#5DCAA5' },
            { label:'Подписка',    value:1284,    pct:10,  color:'#1D9E75' },
            { label:'Реферал',     value:340,     pct:26,  color:'#085041' },
          ].map(s => (
            <div key={s.label} className="flex-1 text-center">
              <p className="text-xs text-gray-400 mb-1">{s.value.toLocaleString()}</p>
              <div className="rounded-xl mx-auto" style={{ height:`${Math.max(s.pct * 1.2, 20)}px`, background: s.color }} />
              <p className="text-xs text-gray-500 mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
