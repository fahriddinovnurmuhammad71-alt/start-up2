'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'навсегда',
    desc: 'Для первого знакомства с платформой',
    color: 'border-gray-200',
    badge: '',
    cta: 'Начать бесплатно',
    ctaStyle: 'bg-gray-800 hover:bg-gray-900 text-white',
    features: [
      { t:'2 консультации в месяц',          ok: true  },
      { t:'Поиск врачей',                    ok: true  },
      { t:'Цифровая карта (полная)',         ok: true  },
      { t:'ИИ-чат (5 запросов/день)',          ok: true  },
      { t:'Онлайн-видеозвонок',              ok: false },
      { t:'Электронные рецепты',             ok: true  },
      { t:'Приоритетная запись',             ok: false },
      { t:'Семейный доступ',                 ok: false },
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 89000,
    period: 'месяц',
    desc: 'Для активных семейных пользователей',
    color: 'border-blue-300',
    badge: '',
    cta: 'Выбрать Standard',
    ctaStyle: 'bg-blue-500 hover:bg-blue-600 text-white',
    features: [
      { t:'8 консультаций в месяц',          ok: true  },
      { t:'Поиск врачей',                    ok: true  },
      { t:'Цифровая карта (полная)',          ok: true  },
      { t:'ИИ-чат (неограниченно)',           ok: true  },
      { t:'Онлайн-видеозвонок',              ok: true  },
      { t:'Электронные рецепты',             ok: true  },
      { t:'Приоритетная запись',             ok: true  },
      { t:'Семейный доступ (до 2 человек)', ok: true  },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 189000,
    period: 'месяц',
    desc: 'Всё без ограничений для вас и семьи',
    color: 'border-teal-500',
    badge: '⭐ Популярный',
    cta: 'Выбрать Premium',
    ctaStyle: 'bg-teal-500 hover:bg-teal-600 text-white',
    highlighted: true,
    features: [
      { t:'Неограниченные консультации',     ok: true  },
      { t:'Поиск врачей',                   ok: true  },
      { t:'Цифровая карта (полная)',         ok: true  },
      { t:'ИИ-чат (неограниченно)',          ok: true  },
      { t:'Онлайн-видеозвонок',             ok: true  },
      { t:'Электронные рецепты',            ok: true  },
      { t:'Приоритетная запись',            ok: true  },
      { t:'Семейный доступ (до 5 человек)', ok: true  },
    ],
  },
  {
    id: 'clinic',
    name: 'Clinic',
    price: 890000,
    period: 'месяц',
    desc: 'Для клиник и медицинских учреждений',
    color: 'border-purple-400',
    badge: '🏥 Для бизнеса',
    cta: 'Связаться с нами',
    ctaStyle: 'bg-purple-500 hover:bg-purple-600 text-white',
    features: [
      { t:'Неограниченные консультации',     ok: true  },
      { t:'До 50 врачей в профиле',          ok: true  },
      { t:'Карты всех пациентов',            ok: true  },
      { t:'ИИ-аналитика клиники',            ok: true  },
      { t:'Видеоконсультации HD',            ok: true  },
      { t:'Интеграция с МИС',               ok: true  },
      { t:'Выделенный менеджер',             ok: true  },
      { t:'API-доступ',                      ok: true  },
    ],
  },
]

const FAQ = [
  { q:'Можно ли отменить подписку?', a:'Да, вы можете отменить подписку в любое время. Деньги за текущий период не возвращаются, но доступ сохраняется до конца оплаченного периода.' },
  { q:'Как работает семейный доступ?', a:'В плане Premium вы можете добавить до 5 членов семьи. Standard включает семейный доступ до 2 человек.' },
  { q:'Какие способы оплаты принимаются?', a:'Мы принимаем Humo, UzCard, Visa, MasterCard и платежи через Click и Payme.' },
  { q:'Есть ли пробный период?', a:'Да, Premium можно попробовать 7 минут бесплатно один раз. Пробный доступ доступен без привязки карты и автоматически прекращается по истечении времени.' },
]

export default function PricingPage() {
  const [billing, setBilling] = useState('monthly')
  const [openFaq, setOpenFaq] = useState(null)
  const [chosen, setChosen]   = useState(null)
  const [trialUsed, setTrialUsed] = useState(false)
  const [trialActive, setTrialActive] = useState(false)
  const [trialEndsAt, setTrialEndsAt] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const savedPlan = localStorage.getItem('doktorTopPlan')
    const used = localStorage.getItem('doktorTopTrialUsed') === 'true'
    const endsAt = Number(localStorage.getItem('doktorTopTrialEndsAt') || 0)
    const now = Date.now()

    setTrialUsed(used)
    if (savedPlan === 'premium' && endsAt && endsAt > now) {
      setTrialActive(true)
      setTrialEndsAt(endsAt)
      setChosen('premium')
    } else {
      if (savedPlan === 'premium' && endsAt && endsAt <= now) {
        localStorage.setItem('doktorTopPlan', 'free')
        localStorage.removeItem('doktorTopTrialEndsAt')
        setChosen('free')
      } else if (savedPlan) {
        setChosen(savedPlan)
      }
    }
  }, [])

  const discount = billing === 'yearly' ? 0.8 : 1
  const savedLabel = billing === 'yearly' ? ' −20%' : ''

  useEffect(() => {
    if (!trialEndsAt) {
      setTrialActive(false)
      return
    }

    const tick = () => {
      if (trialEndsAt <= Date.now()) {
        setTrialActive(false)
        setTrialEndsAt(null)
        if (typeof window !== 'undefined') {
          localStorage.removeItem('doktorTopTrialEndsAt')
          if (localStorage.getItem('doktorTopPlan') === 'premium') {
            localStorage.setItem('doktorTopPlan', 'free')
          }
        }
      }
    }
    tick()
    const intervalId = window.setInterval(tick, 1000)
    return () => window.clearInterval(intervalId)
  }, [trialEndsAt])

  return (
    <div className="max-w-5xl mx-auto py-6 anim-slide px-4">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Выберите подходящий план</h1>
        <p className="text-gray-500 text-lg mb-8">Доступная медицина для каждого региона Узбекистана</p>

        {/* Billing toggle */}
        <div className="inline-flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          <button onClick={() => setBilling('monthly')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${billing === 'monthly' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}>
            Ежемесячно
          </button>
          <button onClick={() => setBilling('yearly')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${billing === 'yearly' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}>
            Ежегодно <span className="text-teal-600 font-bold">−20%</span>
          </button>
        </div>
      </div>

      {/* Plans grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
        {PLANS.map(plan => (
          <div key={plan.id}
            className={`bg-white rounded-2xl border-2 p-5 flex flex-col relative transition-shadow hover:shadow-lg ${plan.color} ${plan.highlighted ? 'shadow-lg' : ''}`}>
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${plan.highlighted ? 'bg-teal-500 text-white' : 'bg-purple-500 text-white'}`}>
                  {plan.badge}
                </span>
              </div>
            )}

            <div className="mb-4 mt-2">
              <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{plan.desc}</p>
            </div>

            <div className="mb-5">
              {plan.price === 0 ? (
                <p className="text-3xl font-bold text-gray-900">Бесплатно</p>
              ) : (
                <>
                  <p className="text-3xl font-bold text-gray-900">
                    {Math.round(plan.price * discount).toLocaleString()}
                    <span className="text-base font-normal text-gray-400 ml-1">сум</span>
                  </p>
                  <p className="text-xs text-gray-400">/ {plan.period}{savedLabel}</p>
                  {billing === 'yearly' && (
                    <p className="text-xs text-teal-600 font-medium mt-0.5">
                      Экономия {Math.round(plan.price * 12 * 0.2).toLocaleString()} сум/год
                    </p>
                  )}
                </>
              )}
            </div>

            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map(f => (
                <li key={f.t} className="flex items-start gap-2 text-sm">
                  <span className={f.ok ? 'text-teal-500 mt-0.5 shrink-0' : 'text-gray-300 mt-0.5 shrink-0'}>
                    {f.ok ? '✓' : '✗'}
                  </span>
                  <span className={f.ok ? 'text-gray-700' : 'text-gray-300'}>{f.t}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => {
                setChosen(plan.id)
                if (typeof window !== 'undefined') {
                  localStorage.setItem('doktorTopPlan', plan.id)
                  if (plan.id !== 'premium') {
                    localStorage.removeItem('doktorTopTrialEndsAt')
                    setTrialEndsAt(null)
                    setTrialActive(false)
                  }
                }
              }}
              className={`w-full py-3 rounded-xl text-sm font-bold transition-colors ${plan.ctaStyle} ${chosen === plan.id ? 'ring-2 ring-offset-2 ring-teal-400' : ''}`}>
              {chosen === plan.id ? '✓ Выбрано' : plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Features comparison */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-12">
        <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">Сравнение планов</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead>
              <tr>
                <th className="text-left pb-3 font-medium text-gray-500 w-48">Функция</th>
                {PLANS.map(p => (
                  <th key={p.id} className={`text-center pb-3 font-bold ${p.highlighted ? 'text-teal-600' : 'text-gray-700'}`}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Консультаций в месяц', ['1','5','∞','∞'],],
                ['Цифровая карта',       ['Базовая','Полная','Полная','Для всех пациентов'],],
                ['ИИ-консультант',       ['3/день','∞','∞','∞'],],
                ['Видеозвонок',          [false,true,true,true],],
                ['Рецепты онлайн',       [false,true,true,true],],
                ['Семейный доступ',      [false,false,'До 5 чел.','Для клиники'],],
                ['Поддержка',           ['Email','Email','Приоритет','Выделенный менеджер'],],
              ].map(([label, vals]) => (
                <tr key={label} className="border-t border-gray-50">
                  <td className="py-3 text-gray-600">{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="py-3 text-center">
                      {v === true  ? <span className="text-teal-500 text-base">✓</span>
                      : v === false ? <span className="text-gray-200 text-base">—</span>
                      : <span className="text-gray-700 text-xs font-medium">{v}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Частые вопросы</h2>
        <div className="space-y-3">
          {FAQ.map((f, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full text-left px-5 py-4 flex items-center justify-between text-sm font-semibold text-gray-800">
                {f.q}
                <span className={`text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}>▾</span>
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-50">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-teal-600 rounded-3xl p-10 text-center text-white">
        <h2 className="text-2xl font-bold mb-3">Попробуйте Premium бесплатно 7 минут</h2>
        <p className="text-teal-100 mb-6 max-w-md mx-auto">
          Без привязки карты. Полный доступ ко всем функциям платформы для вас и вашей семьи
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button
            disabled={trialUsed && !trialActive}
            onClick={() => {
              if (trialUsed && !trialActive) return
              const trialEndsAt = Date.now() + 7 * 60 * 1000
              setChosen('premium')
              setTrialUsed(true)
              setTrialActive(true)
              if (typeof window !== 'undefined') {
                localStorage.setItem('doktorTopPlan', 'premium')
                localStorage.setItem('doktorTopTrialEndsAt', String(trialEndsAt))
                localStorage.setItem('doktorTopTrialUsed', 'true')
              }
            }}
            className={`px-8 py-3.5 rounded-xl font-bold transition-colors ${trialUsed && !trialActive ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-white text-teal-700 hover:bg-teal-50'}`}>
            {trialActive ? 'Пробный период активен' : trialUsed ? 'Пробный уже использован' : 'Начать бесплатно на 7 минут'}
          </button>
          <Link href="/doctors"
            className="px-8 py-3.5 border-2 border-white/40 text-white rounded-xl font-semibold hover:bg-white/10 transition-colors">
            Посмотреть врачей
          </Link>
        </div>
      </div>
    </div>
  )
}
