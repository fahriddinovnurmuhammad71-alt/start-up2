import Link from 'next/link'

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="text-[7rem] font-black text-teal-700 leading-none">404</div>
      <div className="w-24 h-1 bg-teal-500 rounded-full my-6" />
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Ой, страница не найдена</h1>
      <p className="max-w-xl text-gray-500 text-sm md:text-base mb-8">
        Похоже, вы попали на страницу, которой нет в нашей системе. Вернитесь на главную или посмотрите доступные услуги.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link href="/" className="px-6 py-3 rounded-full bg-teal-600 text-white font-semibold shadow-lg shadow-teal-200/40 hover:bg-teal-700 transition">
          На главную
        </Link>
        <Link href="/pricing" className="px-6 py-3 rounded-full border border-teal-600 text-teal-700 font-semibold hover:bg-teal-50 transition">
          Тарифы и подписка
        </Link>
      </div>

      <div className="mt-12 bg-teal-50 border border-teal-100 rounded-3xl p-6 max-w-2xl text-left">
        <p className="text-sm text-teal-700 font-semibold mb-2">Что можно сделать дальше:</p>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Посмотреть доступные планы и предложение Premium на 7 минут.</li>
          <li>• Записаться к врачу через раздел “Онлайн-запись”.</li>
          <li>• Открыть свою цифровую карту пациента.</li>
        </ul>
      </div>
    </div>
  )
}
