import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'DoktorTop — Телемедицина Узбекистана',
  description: 'Онлайн-запись к врачу, телемедицина, цифровые карты пациентов для всех регионов Узбекистана',
  icons: {
    icon: '/favicon.ico',
  },
  manifest: '/manifest.json',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className="bg-gray-50 dark:bg-slate-950 min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{const theme=localStorage.getItem('doktorTopTheme')|| (window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'); document.documentElement.classList.toggle('dark', theme==='dark');}catch(e){}})();` }} />
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-6 anim-slide">
          {children}
        </main>
        <footer className="border-t border-gray-100 dark:border-slate-800 mt-16 py-8 text-center text-sm text-gray-400 dark:text-slate-400">
          <p>© 2025 DoktorTop · Телемедицина для всего Узбекистана</p>
          <p className="mt-1">Не заменяет очный визит при неотложных состояниях · Скорая: 103</p>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            <a href="/admin" className="text-xs text-gray-500 dark:text-slate-300 hover:text-teal-600 transition-colors">Скрытая админ-панель</a>
          </div>
        </footer>
      </body>
    </html>
  )
}
