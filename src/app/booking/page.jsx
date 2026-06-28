'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { DOCTORS, TIMES } from '@/lib/data'
import { formatCountdown, formatPrice, getNextDays } from '@/lib/utils'

function Row({ label, value, bold }) {
  return (
    <div className="flex justify-between items-center text-sm py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-gray-400">{label}</span>
      <span className={bold ? 'font-bold text-teal-700 text-base' : 'font-medium text-gray-800'}>{value}</span>
    </div>
  )
}

function BookingContent() {
  const params    = useSearchParams()
  const initId    = Number(params.get('doctorId')) || DOCTORS[0].id
  const [step, setStep]           = useState(1)
  const [doctor, setDoctor]       = useState(DOCTORS.find(d => d.id === initId) || DOCTORS[0])
  const [date, setDate]           = useState('')
  const [time, setTime]           = useState('')
  const [type, setType]           = useState('offline')
  const [complaint, setComplaint] = useState('')
  const [done, setDone]           = useState(false)
  const [plan, setPlan]           = useState('free')
  const [trialEndsAt, setTrialEndsAt] = useState(null)
  const [timeLeft, setTimeLeft]   = useState(0)
  const [slotError, setSlotError] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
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

  const days = getNextDays(7)
  const canUseVideo = plan !== 'free'
  const selectedDateLabel = date ? new Date(date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Не выбрано'
  const selectedDateShort = date ? new Date(date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) : ''

  const isSlotTaken = (chosenDate, chosenTime) => {
    if (typeof window === 'undefined') return false
    try {
      const saved = JSON.parse(localStorage.getItem('doktorTopVisits') || '[]')
      return saved.some(visit =>
        visit.doctor === doctor.name &&
        visit.date === new Date(chosenDate).toLocaleDateString('ru-RU') &&
        visit.time === chosenTime
      )
    } catch {
      return false
    }
  }

  if (done) return (
    <div className="max-w-md mx-auto text-center py-12 anim-slide">
      <div className="text-6xl mb-4">✅</div>
      <h2 className="text-2xl font-bold mb-1">Запись подтверждена!</h2>
      <p className="text-gray-400 text-sm mb-6">Напоминание придёт за 1 час до приёма</p>
      <div className="bg-teal-50 rounded-2xl p-5 text-left space-y-1 mb-6">
        <Row label="Врач"         value={doctor.name} />
        <Row label="Специальность" value={doctor.spec} />
        <Row label="Дата"         value={selectedDateLabel} />
        <Row label="Время"        value={time || 'Не выбрано'} />
        <Row label="Формат"       value={type === 'online' ? 'Онлайн (видео)' : 'Очный приём'} />
        <Row label="Статус"       value="Подтверждено врачом" />
        <Row label="Стоимость"    value={formatPrice(doctor.price)} bold />
      </div>
      <button onClick={() => { setDone(false); setStep(1); setDate(''); setTime(''); setComplaint('') }}
        className="px-6 py-3 bg-teal-500 text-white rounded-xl font-medium hover:bg-teal-600 transition-colors">
        Записаться ещё раз
      </button>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto anim-slide">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Онлайн-запись</h1>
      <p className="text-sm text-gray-500 mb-6">
        Подписка: {plan === 'free' ? 'Free' : plan === 'standard' ? 'Standard' : plan === 'premium' ? 'Premium' : 'Clinic'}
        {plan === 'premium' && trialEndsAt && timeLeft > 0 ? ` · осталось ${formatCountdown(timeLeft)}` : ''}
      </p>

      {/* Step indicator */}
      <div className="flex gap-1 mb-8 bg-gray-100 rounded-xl p-1">
        {['1. Врач', '2. Дата и время', '3. Подтверждение'].map((s, i) => (
          <div key={s} className={`flex-1 text-center py-2 rounded-lg text-sm font-medium transition-colors ${
            step === i + 1 ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-400'
          }`}>{s}</div>
        ))}
      </div>

      {/* Step 1 — Doctor */}
      {step === 1 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-400 mb-3">Выберите врача для консультации</p>
          {DOCTORS.map(d => (
            <button key={d.id} onClick={() => setDoctor(d)}
              className={`w-full text-left flex gap-3 items-center p-4 rounded-xl border transition-all bg-white dark:bg-slate-900 dark:border-slate-700 dark:hover:border-slate-600 ${
                doctor.id === d.id ? 'border-teal-400 bg-teal-50 dark:bg-slate-800' : 'border-gray-200 hover:border-gray-300'
              }`}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: d.color }}>{d.avatar}</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{d.name}</p>
                <p className="text-xs text-gray-400">{d.spec} · {d.region}</p>
                <p className="text-xs text-gray-400 mt-1">🏅 {d.certificates} сертификатов · {d.exp} лет опыта</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-gray-800">{formatPrice(d.price)}</p>
                {d.online && <span className="text-xs text-teal-500">онлайн</span>}
              </div>
            </button>
          ))}
          <button onClick={() => setStep(2)}
            className="w-full py-3.5 bg-teal-500 text-white rounded-xl font-semibold hover:bg-teal-600 transition-colors mt-2">
            Далее →
          </button>
        </div>
      )}

      {/* Step 2 — Date & Time */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">Выберите дату</p>
            <div className="flex gap-2 flex-wrap">
              {days.map(d => (
                <button key={d} onClick={() => setDate(d)}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                    date === d ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}>
                  {new Date(d).toLocaleDateString('ru', { day:'numeric', month:'short' })}
                </button>
              ))}
            </div>
          </div>

          {date && (
            <>
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Выберите время</p>
                <div className="grid grid-cols-4 gap-2">
                  {TIMES.map(t => {
                    const taken = date && isSlotTaken(date, t)
                    return (
                      <button key={t} onClick={() => {
                        if (taken) {
                          setSlotError('Вы уже записаны на это время к этому врачу.')
                          return
                        }
                        setSlotError('')
                        setTime(t)
                      }}
                        disabled={taken}
                        className={`py-2 rounded-xl border text-sm font-medium transition-all ${
                          time === t ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        } ${taken ? 'opacity-60 cursor-not-allowed bg-red-50 border-red-200 text-red-600' : ''}`}>
                        {t}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Формат приёма</p>
                <div className="grid grid-cols-2 gap-3">
                  {[{ v:'online', icon:'📹', l:'Онлайн (видео)' }, { v:'offline', icon:'🏥', l:'Очный приём' }].map(o => (
                    <button key={o.v} onClick={() => canUseVideo || o.v === 'offline' ? setType(o.v) : null} disabled={o.v === 'online' && !canUseVideo}
                      className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                        type === o.v ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      } ${o.v === 'online' && !canUseVideo ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {o.icon} {o.l}
                    </button>
                  ))}
                </div>
                {!canUseVideo && (
                  <p className="text-sm text-amber-700 mt-2">Видеозвонки доступны в Standard, Premium и Clinic. Обновите план для онлайн-консультаций.</p>
                )}
              </div>

              {slotError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {slotError}
                </div>
              )}

              {date && time && (
                <div className="rounded-2xl border border-teal-100 bg-teal-50 p-4">
                  <p className="text-sm font-semibold text-teal-800">Выбранная запись</p>
                  <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
                    <span>Дата</span>
                    <span className="font-medium text-gray-900">{selectedDateShort}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm text-gray-700">
                    <span>Время</span>
                    <span className="font-medium text-gray-900">{time}</span>
                  </div>
                  <p className="mt-3 text-xs text-teal-700">Статус: ожидает подтверждения врача</p>
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Жалобы <span className="text-gray-400 font-normal">(необязательно)</span></p>
                <textarea value={complaint} onChange={e => setComplaint(e.target.value)}
                  placeholder="Опишите, что беспокоит..." rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none" />
              </div>
            </>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(1)}
              className="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">
              ← Назад
            </button>
            <button onClick={() => date && time && setStep(3)} disabled={!date || !time}
              className={`flex-[2] py-3.5 rounded-xl font-semibold text-white transition-colors ${
                date && time ? 'bg-teal-500 hover:bg-teal-600' : 'bg-gray-300 cursor-not-allowed'
              }`}>
              Далее →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Confirm */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Проверьте данные перед подтверждением</p>
          <div className="bg-gray-50 rounded-2xl p-5 space-y-0">
            <Row label="Врач"         value={doctor.name} />
            <Row label="Специальность" value={doctor.spec} />
            <Row label="Регион"       value={doctor.region} />
            <Row label="Дата"         value={selectedDateLabel} />
            <Row label="Время"        value={time || 'Не выбрано'} />
            <Row label="Формат"       value={type === 'online' ? 'Онлайн (видеозвонок)' : 'Очный приём'} />
            <Row label="Статус"       value="Подтверждено врачом" />
            <Row label="Стоимость"    value={formatPrice(doctor.price)} bold />
          </div>
          {complaint && (
            <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-800">
              💬 <strong>Жалобы:</strong> {complaint}
            </div>
          )}
          <div className="flex gap-3">
            <button onClick={() => setStep(2)}
              className="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">
              ← Назад
            </button>
            <button onClick={() => {
              if (isSlotTaken(date, time)) {
                setSlotError('Вы уже записаны на это время к этому врачу.')
                setStep(2)
                return
              }

              const visit = {
                id: `visit-${Date.now()}`,
                date: new Date(date).toLocaleDateString('ru-RU'),
                time,
                status: 'confirmed',
                doctor: doctor.name,
                spec: doctor.spec,
                diagnosis: complaint || 'Запись на консультацию',
                prescription: type === 'online' ? 'Онлайн-консультация' : 'Очный приём',
                notes: `Время: ${time} · Формат: ${type === 'online' ? 'видеозвонок' : 'очный приём'} · Подтверждено врачом`,
              }
              const saved = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('doktorTopVisits') || '[]') : []
              if (typeof window !== 'undefined') {
                localStorage.setItem('doktorTopVisits', JSON.stringify([visit, ...saved]))
              }
              setDone(true)
            }}
              className="flex-[2] py-3.5 bg-teal-500 text-white rounded-xl font-bold hover:bg-teal-600 transition-colors">
              ✅ Подтвердить запись
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="text-center py-16 text-gray-400">Загрузка...</div>}>
      <BookingContent />
    </Suspense>
  )
}
