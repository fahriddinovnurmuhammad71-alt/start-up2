import Link from 'next/link'
import { DOCTORS } from '@/lib/data'
import DoctorCard from '@/components/DoctorCard'

const STATS = [
  { value: '24', label: 'Врачей на платформе' },
  { value: '14',     label: 'Регионов Узбекистана' },
  { value: '400 ~+',label: 'Пациентов' },
  { value: '4.9',    label: 'Средний рейтинг' },
]

const FEATURES = [
  { icon: '📹', title: 'Телемедицина',   desc: 'Видеоконсультация с врачом из любой точки страны. Без очередей и поездок.', href: '/telemedicine', bg: 'bg-teal-50 text-teal-700' },
  { icon: '📅', title: 'Онлайн-запись',  desc: 'Выберите врача, дату и время — запишитесь за 30 секунд в любое время суток.', href: '/booking', bg: 'bg-blue-50 text-blue-700' },
  { icon: '📋', title: 'Цифровая карта', desc: 'Вся история болезней, анализы, рецепты и снимки в одном защищённом месте.', href: '/card', bg: 'bg-purple-50 text-purple-700' },
  { icon: '🤖', title: 'ИИ-диагностика',desc: 'Опишите симптомы — ИИ поможет разобраться и направит к нужному специалисту.', href: '/ai', bg: 'bg-amber-50 text-amber-700' },
]

export default function HomePage() {
  return (
    <div className="space-y-12 anim-slide">
      {/* Hero */}
      <section
        className="rounded-3xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #085041 0%, #1D9E75 60%, #5DCAA5 100%)' }}
      >
        <div className="px-8 py-16 text-center">
          <p className="text-teal-200 text-xs tracking-widest uppercase mb-4">
            Телемедицина Узбекистана
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Врач в каждом регионе —<br />онлайн, быстро, надёжно
          </h1>
          <p className="text-teal-100 text-lg mb-10 max-w-xl mx-auto">
            Онлайн-запись, цифровые карты пациентов и телемедицина<br />для жителей всего Узбекистана
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/ai"
              className="px-8 py-3.5 bg-white text-teal-800 rounded-xl font-semibold hover:bg-teal-50 transition-colors shadow">
              🤖 ИИ-консультация
            </Link>
            <Link href="/doctors"
              className="px-8 py-3.5 border-2 border-white/40 text-white rounded-xl font-semibold hover:bg-white/10 transition-colors">
              Найти врача →
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map(s => (
          <div key={s.value} className="bg-white rounded-2xl p-5 text-center border border-gray-100">
            <p className="text-3xl font-bold text-teal-600">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Features */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Что умеет DoktorTop</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {FEATURES.map(f => (
            <Link key={f.title} href={f.href}
              className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow group">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${f.bg}`}>
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2 group-hover:text-teal-600 transition-colors">
                {f.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top doctors */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Лучшие врачи</h2>
          <Link href="/doctors" className="text-teal-600 text-sm font-medium hover:underline">
            Все врачи →
          </Link>
        </div>
        <div className="space-y-3">
          {DOCTORS.slice(0, 4).map(d => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-teal-600 rounded-3xl p-10 text-center text-white">
        <h2 className="text-2xl font-bold mb-3">Не можете приехать к врачу?</h2>
        <p className="text-teal-100 mb-6 max-w-md mx-auto">
          Телемедицина DoktorTop — консультация онлайн из Хорезма,
          Кашкадарьи или любого другого региона
        </p>
        <Link href="/telemedicine"
          className="inline-block px-8 py-3.5 bg-white text-teal-700 rounded-xl font-semibold hover:bg-teal-50 transition-colors">
          Начать консультацию
        </Link>
      </section>
    </div>
  )
}
