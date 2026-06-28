'use client'
import { useState, useEffect, useRef } from 'react'
import { DOCTORS } from '@/lib/data'
import { formatTime } from '@/lib/utils'
import Link from 'next/link'

const FEATURES = [
  { icon: '🔒', title: 'Конфиденциально', desc: 'Шифрование данных' },
  { icon: '⚡', title: 'Быстро',           desc: 'Подключение за 30 сек' },
  { icon: '📱', title: 'Любое устройство', desc: 'Браузер или приложение' },
  { icon: '💊', title: 'Рецепт онлайн',   desc: 'Электронный рецепт сразу' },
]

export default function TelemedicinePage() {
  const [status, setStatus]   = useState('idle')      // idle | connecting | active | ended
  const [activeDoc, setDoc]   = useState(null)
  const [seconds, setSeconds] = useState(0)
  const [muted, setMuted]     = useState(false)
  const [camOff, setCam]      = useState(false)
  const [chat, setChat]       = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { id: 1, role: 'assistant', text: 'Здравствуйте! Я готов помочь. Напишите, что беспокоит.' }
  ])
  const [draft, setDraft]     = useState('')
  const timerRef = useRef(null)

  useEffect(() => {
    if (status === 'active') {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [status])

  const startCall = (doc) => {
    setDoc(doc)
    setStatus('connecting')
    setTimeout(() => setStatus('active'), 2500)
  }

  const endCall = () => setStatus('ended')

  const reset = () => {
    setStatus('idle')
    setDoc(null)
    setSeconds(0)
    setMuted(false)
    setCam(false)
    setChat(false)
    setDraft('')
    setChatMessages([{ id: 1, role: 'assistant', text: 'Здравствуйте! Я готов помочь. Напишите, что беспокоит.' }])
  }

  const sendMessage = () => {
    const text = draft.trim()
    if (!text) return
    setChatMessages(prev => [...prev, { id: Date.now(), role: 'user', text }])
    setDraft('')
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: 'Спасибо. Я записал ваше сообщение и передам врачу после консультации.'
      }])
    }, 600)
  }

  const onlineDocs = DOCTORS.filter(d => d.online)

  return (
    <div className="max-w-2xl mx-auto anim-slide">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">📹 Телемедицина</h1>
      <p className="text-gray-500 mb-8">Видеоконсультация с врачом из любого региона Узбекистана</p>

      {/* ── IDLE ── */}
      {status === 'idle' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {FEATURES.map(f => (
              <div key={f.title} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
                <div className="text-2xl mb-2">{f.icon}</div>
                <p className="text-sm font-semibold text-gray-800">{f.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Врачи онлайн сейчас</h2>
            <span className="text-sm text-teal-600 font-medium">{onlineDocs.length} доступны</span>
          </div>

          <div className="space-y-3">
            {onlineDocs.map(d => (
              <div key={d.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ background: d.color }}>{d.avatar}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{d.name}</p>
                  <p className="text-sm text-gray-400">{d.spec} · ⭐ {d.rating}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  <button onClick={() => startCall(d)}
                    className="px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-semibold hover:bg-teal-600 transition-colors">
                    📹 Позвонить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── CONNECTING ── */}
      {status === 'connecting' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center">
          <div className="text-5xl mb-6">📞</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Подключение...</h2>
          <p className="text-gray-400 mb-8">Соединяем вас с {activeDoc?.name}</p>
          <div className="flex justify-center gap-2">
            {[0, 1, 2].map(i => (
              <span key={i} className="w-3 h-3 rounded-full bg-teal-400 inline-block"
                style={{ animation: `pulseDot 1.4s ${i * 0.25}s ease-in-out infinite` }} />
            ))}
          </div>
        </div>
      )}

      {/* ── ACTIVE ── */}
      {status === 'active' && activeDoc && (
        <div className="space-y-4">
          {/* Video */}
          <div className="bg-gray-900 rounded-3xl overflow-hidden relative flex items-center justify-center"
            style={{ aspectRatio: '16/9' }}>
            <div className="text-center">
              <div className="w-24 h-24 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3"
                style={{ background: activeDoc.color }}>{activeDoc.avatar}</div>
              <p className="text-white font-semibold text-lg">{activeDoc.name}</p>
              <p className="text-gray-400 text-sm">{activeDoc.spec}</p>
            </div>
            {/* Live badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 rounded-xl px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-sm font-mono">{formatTime(seconds)}</span>
            </div>
            {/* Self-view */}
            <div className="absolute bottom-4 right-4 w-24 h-16 bg-gray-700 rounded-xl flex items-center justify-center">
              {camOff
                ? <span className="text-gray-400 text-xs text-center px-1">Камера выкл</span>
                : <span className="text-3xl">🤳</span>
              }
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="grid grid-cols-4 gap-3 mb-4">
              {[
                { icon: muted  ? '🔇' : '🎤', label: muted  ? 'Вкл звук'  : 'Выкл звук',  fn: () => setMuted(m => !m),  on: muted },
                { icon: camOff ? '📵' : '📷', label: camOff ? 'Вкл камеру': 'Выкл камеру',fn: () => setCam(c => !c),    on: camOff },
                { icon: '💬',                  label: 'Чат',                                fn: () => setChat(c => !c),   on: chat },
                { icon: '📎',                  label: 'Файлы',                              fn: () => {},                 on: false },
              ].map(b => (
                <button key={b.label} onClick={b.fn}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-xl text-center transition-colors ${
                    b.on ? 'bg-teal-50 text-teal-700' : 'hover:bg-gray-50 text-gray-600'
                  }`}>
                  <span className="text-xl">{b.icon}</span>
                  <span className="text-xs">{b.label}</span>
                </button>
              ))}
            </div>
            <button onClick={endCall}
              className="w-full py-4 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors text-base">
              📵 Завершить звонок
            </button>
          </div>

          {/* Inline chat */}
          {chat && (
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-sm font-semibold text-gray-700 mb-3">💬 Чат с врачом</p>
              <div className="bg-gray-50 rounded-xl p-3 space-y-2 mb-3 max-h-40 overflow-y-auto">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-teal-500 text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); sendMessage() } }} className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                  placeholder="Сообщение..." />
                <button onClick={sendMessage} className="px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-medium">→</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── ENDED ── */}
      {status === 'ended' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Консультация завершена</h2>
          <p className="text-gray-400 mb-1">Длительность: {formatTime(seconds)}</p>
          <p className="text-gray-400 mb-1">Врач: {activeDoc?.name}</p>
          <div className="bg-teal-50 rounded-2xl p-4 mt-6 text-sm text-teal-700">
            📋 Запись консультации и рекомендации врача сохранены в вашу цифровую карту
          </div>
          <div className="flex gap-3 mt-6 justify-center">
            <button onClick={reset}
              className="px-6 py-3 bg-teal-500 text-white rounded-xl font-semibold hover:bg-teal-600 transition-colors">
              Новая консультация
            </button>
            <Link href="/card"
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
              Моя карта
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
