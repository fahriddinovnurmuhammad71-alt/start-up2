'use client'
import { useEffect, useState } from 'react'
import { PATIENT } from '@/lib/data'
import { formatCountdown } from '@/lib/utils'

const DOCS = [
  { name: 'ОАК 12.06.2025',       type: 'Анализ крови',  status: 'Норма',           icon: '🧪' },
  { name: 'ЭКГ 03.03.2025',       type: 'Кардиограмма',  status: 'Без патологий',   icon: '❤️' },
  { name: 'Рецепт Лозартан',      type: 'Рецепт',        status: 'Действителен',    icon: '💊' },
  { name: 'Флюорография 2024',     type: 'Рентген',       status: 'Норма',           icon: '🫁' },
]
const DOCS_STORAGE_KEY = 'doktorTopPatientDocs'

const VITALS = [
  { label: 'АД',          value: '125/82', unit: 'мм рт.ст.' },
  { label: 'Пульс',       value: '76',     unit: 'уд/мин' },
  { label: 'Температура', value: '36.6',   unit: '°C' },
  { label: 'Глюкоза',     value: '5.1',    unit: 'ммоль/л' },
  { label: 'Рост',        value: '178',    unit: 'см' },
  { label: 'Вес',         value: '74',     unit: 'кг' },
]

const PROFILE_STORAGE_KEY = 'doktorTopPatientProfile'
const VISITS_STORAGE_KEY = 'doktorTopVisits'

function getInitialProfile() {
  return {
    name: PATIENT.name,
    dob: PATIENT.dob,
    height: PATIENT.height,
    weight: PATIENT.weight,
    bloodType: PATIENT.bloodType,
    allergies: PATIENT.allergies.join(', '),
  }
}

function getStoredVisits() {
  if (typeof window === 'undefined') return []
  try {
    const saved = JSON.parse(localStorage.getItem(VISITS_STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function CardPage() {
  const [tab, setTab] = useState('info')
  const [profile, setProfile] = useState(getInitialProfile())
  const [visits, setVisits] = useState(PATIENT.visits.map((v, i) => ({ ...v, id: `seed-${i}` })))
  const [docs, setDocs] = useState(DOCS)
  const [showProfileForm, setShowProfileForm] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [plan, setPlan] = useState('free')
  const [trialEndsAt, setTrialEndsAt] = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const savedProfile = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '{}')
      if (savedProfile && Object.keys(savedProfile).length) {
        setProfile({ ...getInitialProfile(), ...savedProfile, allergies: savedProfile.allergies || getInitialProfile().allergies })
      } else {
        setShowProfileForm(true)
      }
    } catch {
      setShowProfileForm(true)
    }

    const savedVisits = getStoredVisits()
    if (savedVisits.length) {
      setVisits([...PATIENT.visits.map((v, i) => ({ ...v, id: `seed-${i}` })), ...savedVisits])
    }

    const savedDocs = JSON.parse(localStorage.getItem(DOCS_STORAGE_KEY) || '[]')
    if (Array.isArray(savedDocs) && savedDocs.length) {
      setDocs([...DOCS, ...savedDocs])
    }

    const savedPlan = localStorage.getItem('doktorTopPlan') || 'free'
    const savedTrialEndsAt = Number(localStorage.getItem('doktorTopTrialEndsAt') || 0)
    const now = Date.now()

    if (savedPlan === 'premium' && savedTrialEndsAt && savedTrialEndsAt > now) {
      setPlan('premium')
      setTrialEndsAt(savedTrialEndsAt)
      setTimeLeft(Math.max(0, Math.ceil((savedTrialEndsAt - now) / 1000)))
    } else {
      setPlan(savedPlan)
      setTrialEndsAt(null)
      setTimeLeft(0)
      if (savedPlan === 'premium' && savedTrialEndsAt && savedTrialEndsAt <= now) {
        localStorage.setItem('doktorTopPlan', 'free')
        localStorage.removeItem('doktorTopTrialEndsAt')
      }
    }
  }, [])

  useEffect(() => {
    if (!trialEndsAt) return

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((trialEndsAt - Date.now()) / 1000))
      setTimeLeft(remaining)
      if (remaining === 0) {
        setTrialEndsAt(null)
        setPlan('free')
        localStorage.setItem('doktorTopPlan', 'free')
        localStorage.removeItem('doktorTopTrialEndsAt')
      }
    }

    tick()
    const intervalId = window.setInterval(tick, 1000)
    return () => window.clearInterval(intervalId)
  }, [trialEndsAt])

  const handleProfileSave = (e) => {
    e.preventDefault()
    if (typeof window !== 'undefined') {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    }
    setShowProfileForm(false)
  }

  const handleDeleteVisit = (id) => {
    const nextVisits = visits.filter(v => v.id !== id)
    setVisits(nextVisits)
    if (typeof window !== 'undefined') {
      localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(nextVisits.filter(v => v.id && !String(v.id).startsWith('seed-'))))
    }
    setPendingDelete(null)
  }

  const handleDocsUpload = (files) => {
    const nextDocs = Array.from(files).map(file => ({
      id: `doc-${Date.now()}-${file.name}`,
      name: file.name,
      type: file.type || 'Документ',
      size: `${(file.size / 1024).toFixed(1)} КБ`,
      status: 'Загружен',
      icon: file.type.includes('pdf') ? '📄' : file.type.includes('image') ? '🖼️' : '📁',
    }))
    const merged = [...docs, ...nextDocs]
    setDocs(merged)
    if (typeof window !== 'undefined') {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify([...merged.filter(doc => String(doc.id).startsWith('doc-'))]))
    }
  }

  const handleRemoveDoc = (id) => {
    const nextDocs = docs.filter(doc => doc.id !== id)
    setDocs(nextDocs)
    if (typeof window !== 'undefined') {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(nextDocs.filter(doc => String(doc.id).startsWith('doc-'))))
    }
  }

  const d = profile
  const confirmedVisits = visits.filter(v => v.status === 'confirmed')
  const pendingVisits = visits.filter(v => v.status !== 'confirmed')

  return (
    <div className="max-w-2xl mx-auto anim-slide">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Цифровая карта пациента</h1>

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 flex gap-4 items-center">
        <div className="w-16 h-16 rounded-full bg-teal-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
          НА
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-900">{d.name}</h2>
          <p className="text-sm text-gray-400">Дата рождения: {d.dob}</p>
          <div className="flex gap-2 mt-2 flex-wrap">
            <span className="text-xs bg-teal-50 text-teal-700 px-3 py-0.5 rounded-full font-medium">✅ Активная карта</span>
            <span className="text-xs bg-red-50 text-red-700 px-3 py-0.5 rounded-full font-medium">🩸 {d.bloodType}</span>
            <span className="text-xs bg-blue-50 text-blue-700 px-3 py-0.5 rounded-full font-medium">📦 {plan === 'free' ? 'Free' : plan === 'standard' ? 'Standard' : plan === 'premium' ? 'Premium' : 'Clinic'}</span>
            {plan === 'premium' && trialEndsAt && timeLeft > 0 && (
              <span className="text-xs bg-amber-50 text-amber-700 px-3 py-0.5 rounded-full font-medium">⏱ {formatCountdown(timeLeft)}</span>
            )}
          </div>
        </div>
        <div className="text-center shrink-0">
          <p className="text-xs text-gray-400">ИМТ</p>
          <p className="text-2xl font-bold text-gray-800">
            {(d.weight / (d.height / 100) ** 2).toFixed(1)}
          </p>
          <p className="text-xs text-green-600 font-medium">Норма</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        {[['info','📋 Данные'],['visits','🏥 История визитов'],['docs','📄 Документы']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === v ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'
            }`}>{l}</button>
        ))}
      </div>

      {/* Info */}
      {tab === 'info' && (
        <div className="space-y-4 anim-fade">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-50 rounded-2xl p-4 border border-red-100">
              <p className="text-xs text-red-500 font-semibold mb-2">⚠️ АЛЛЕРГИИ</p>
              <p className="text-sm font-medium text-red-800">{d.allergies}</p>
            </div>
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
              <p className="text-xs text-amber-500 font-semibold mb-2">🔄 ХРОНИЧЕСКИЕ</p>
              <p className="text-sm font-medium text-amber-800">{PATIENT.chronic.join(', ')}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Показатели здоровья</h3>
            <div className="grid grid-cols-3 gap-3">
              {VITALS.map(v => (
                <div key={v.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">{v.label}</p>
                  <p className="font-bold text-gray-800 text-lg">{v.value}</p>
                  <p className="text-xs text-gray-400">{v.unit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Visits */}
      {tab === 'visits' && (
        <div className="space-y-4 anim-fade">
          <div className="rounded-2xl border border-teal-100 bg-teal-50 p-4">
            <p className="text-sm font-semibold text-teal-800">Подтверждённые записи</p>
            <p className="text-xs text-teal-700 mt-1">Сюда попадают записи, которые врач уже подтвердил.</p>
          </div>

          {confirmedVisits.length > 0 && (
            <div className="space-y-3">
              {confirmedVisits.map((v) => (
                <div key={v.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex justify-between items-start mb-3 gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{v.doctor}</p>
                      <p className="text-sm text-gray-400">{v.spec}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs px-2 py-1 rounded-lg bg-teal-50 text-teal-700">Подтверждено врачом</span>
                      <p className="text-xs text-gray-500 mt-1">{v.date}{v.time ? ` · ${v.time}` : ''}</p>
                    </div>
                  </div>
                  <p className="text-sm mb-1">
                    <span className="text-gray-400">Диагноз: </span>
                    <span className="font-medium text-gray-800">{v.diagnosis}</span>
                  </p>
                  <p className="text-sm text-gray-500">💊 {v.prescription}</p>
                  {v.notes && (
                    <p className="text-sm mt-2 bg-blue-50 text-blue-700 rounded-lg px-3 py-2">📝 {v.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {pendingVisits.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-600">Ожидают подтверждения</p>
              {pendingVisits.map((v) => (
                <div key={v.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex justify-between items-start mb-3 gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{v.doctor}</p>
                      <p className="text-sm text-gray-400">{v.spec}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs px-2 py-1 rounded-lg bg-amber-50 text-amber-700">Ожидает подтверждения</span>
                      <p className="text-xs text-gray-500 mt-1">{v.date}{v.time ? ` · ${v.time}` : ''}</p>
                    </div>
                  </div>
                  <p className="text-sm mb-1">
                    <span className="text-gray-400">Диагноз: </span>
                    <span className="font-medium text-gray-800">{v.diagnosis}</span>
                  </p>
                  <p className="text-sm text-gray-500">💊 {v.prescription}</p>
                  {v.notes && (
                    <p className="text-sm mt-2 bg-blue-50 text-blue-700 rounded-lg px-3 py-2">📝 {v.notes}</p>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    {pendingDelete === v.id ? (
                      <>
                        <span className="text-sm text-red-600">Удалить запись?</span>
                        <button onClick={() => handleDeleteVisit(v.id)} className="text-sm px-3 py-1.5 rounded-lg bg-red-500 text-white">Да</button>
                        <button onClick={() => setPendingDelete(null)} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600">Нет</button>
                      </>
                    ) : (
                      <button onClick={() => setPendingDelete(v.id)} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600 transition-colors">Удалить</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {confirmedVisits.length === 0 && pendingVisits.length === 0 && (
            <div className="text-center py-10 text-gray-400">Записей пока нет</div>
          )}
        </div>
      )}

      {/* Docs */}
      {showProfileForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Заполните данные перед использованием карты</h3>
            <form onSubmit={handleProfileSave} className="space-y-3">
              <input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Имя" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input value={profile.height} onChange={e => setProfile({ ...profile, height: e.target.value })} placeholder="Рост (см)" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
                <input value={profile.weight} onChange={e => setProfile({ ...profile, weight: e.target.value })} placeholder="Вес (кг)" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
              </div>
              <input value={profile.bloodType} onChange={e => setProfile({ ...profile, bloodType: e.target.value })} placeholder="Группа крови" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
              <textarea value={profile.allergies} onChange={e => setProfile({ ...profile, allergies: e.target.value })} placeholder="Аллергия на что?" rows={3} className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
              <button type="submit" className="w-full rounded-xl bg-teal-500 px-4 py-2.5 text-white font-semibold">Сохранить</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'docs' && (
        <div className="space-y-2 anim-fade">
          {docs.map((f) => (
            <div key={f.id || f.name} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
              <span className="text-2xl">{f.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-gray-900 text-sm">{f.name}</p>
                <p className="text-xs text-gray-400">{f.type} · {f.size || ''}</p>
              </div>
              <span className="text-xs bg-teal-50 text-teal-700 px-2 py-1 rounded-lg font-medium">{f.status}</span>
              <button onClick={() => handleRemoveDoc(f.id)} className="text-gray-500 hover:text-red-600 transition-colors text-sm px-3 py-1 rounded-lg border border-gray-200">
                Удалить
              </button>
            </div>
          ))}
          <label className="flex items-center justify-center w-full cursor-pointer rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 py-4 text-sm text-gray-500 hover:border-teal-300 hover:text-teal-600 transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-teal-300">
            + Загрузить документ
            <input type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) handleDocsUpload(e.target.files) }} />
          </label>
        </div>
      )}
    </div>
  )
}
