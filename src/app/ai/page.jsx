'use client'
import { useState, useRef, useEffect } from 'react'

const SUGGESTIONS = [
  'Болит голова и температура 37.5°C',
  'Боль в груди при физической нагрузке',
  'Ребёнок не ест и выглядит вялым',
  'Сыпь на коже появилась 3 дня назад',
  'Постоянная усталость и сонливость',
  'Боль в животе после еды',
]

export default function AIPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Здравствуйте! Я ИИ-консультант DoktorTop 🩺\n\nОпишите ваши симптомы или задайте вопрос о здоровье. Я помогу разобраться и направлю к нужному специалисту на нашей платформе.',
    },
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const endRef  = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const content = (text || input).trim()
    if (!content || loading) return
    setInput('')

    const userMsg = { role: 'user', content }
  const nextMessages = [...messages, userMsg]
  setMessages(nextMessages)
  setLoading(true)

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: nextMessages }),
    })
      const data = await res.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.text || data.error || 'Произошла ошибка. Попробуйте ещё раз.',
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Ошибка подключения. Проверьте интернет и попробуйте снова.',
      }])
    }
    setLoading(false)
    inputRef.current?.focus()
  }

  return (
    <div className="max-w-2xl mx-auto anim-slide">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">🤖 ИИ-консультант</h1>
        <p className="text-sm text-gray-400 mt-1">На основе ChatGPT · Не заменяет очный визит к врачу</p>
      </div>

      {/* Chat window */}
      <div className="bg-white rounded-2xl border border-gray-100 flex flex-col" style={{ height: 500 }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-sm mr-2 shrink-0 mt-0.5">
                  🤖
                </div>
              )}
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-teal-500 text-white rounded-br-sm'
                  : 'bg-gray-50 text-gray-800 rounded-bl-sm border border-gray-100'
              }`}>
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-sm mr-2 shrink-0">🤖</div>
              <div className="bg-gray-50 rounded-2xl rounded-bl-sm border border-gray-100 px-4 py-4 flex gap-1.5 items-center">
                {[0, 1, 2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full bg-gray-400 inline-block"
                    style={{ animation: `pulseDot 1.4s ${i * 0.2}s ease-in-out infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length === 1 && (
          <div className="px-4 pb-3">
            <p className="text-xs text-gray-400 mb-2">Примеры запросов:</p>
            <div className="flex gap-2 flex-wrap">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-500 hover:border-teal-300 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-gray-100 p-3 flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Опишите симптомы... (Enter для отправки)"
            rows={2}
            className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none"
          />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            className={`px-5 rounded-xl font-semibold text-white transition-colors text-lg ${
              input.trim() && !loading ? 'bg-teal-500 hover:bg-teal-600' : 'bg-gray-200 cursor-not-allowed'
            }`}>
            →
          </button>
        </div>
      </div>

      <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-100">
        <p className="text-xs text-amber-700">
          ⚠️ <strong>Важно:</strong> ИИ-консультант не ставит диагнозы и не заменяет врача.
          При острых симптомах немедленно звоните в скорую помощь: <strong>103</strong>
        </p>
      </div>
    </div>
  )
}
