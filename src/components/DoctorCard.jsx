import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

export default function DoctorCard({ doctor, showBooking = true }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex gap-4 items-start hover:shadow-sm transition-shadow">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
        style={{ background: doctor.color }}
      >
        {doctor.avatar}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <h3 className="font-semibold text-gray-900 text-base">{doctor.name}</h3>
            <p className="text-sm text-gray-500">{doctor.spec} · {doctor.region} · {doctor.exp} лет опыта</p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-gray-900">{formatPrice(doctor.price)}</p>
            <p className="text-xs text-gray-400">за консультацию</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <span className="text-sm text-amber-600">⭐ {doctor.rating}</span>
          <span className="text-xs text-gray-400">{doctor.reviews} отзывов</span>
          <span className="text-xs text-gray-400">🏅 {doctor.certificates} сертификатов</span>
          {doctor.online && (
            <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">
              онлайн сейчас
            </span>
          )}
        </div>
        <p className="text-sm text-gray-400 mt-2 line-clamp-2">{doctor.bio}</p>
        {showBooking && (
          <div className="flex gap-2 mt-3 flex-wrap">
            <Link
              href={`/booking?doctorId=${doctor.id}`}
              className="px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
            >
              Записаться
            </Link>
            {doctor.online && (
              <Link
                href="/telemedicine"
                className="px-4 py-2 border border-teal-200 text-teal-700 rounded-xl text-sm font-medium hover:bg-teal-50 transition-colors"
              >
                📹 Видеозвонок
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
