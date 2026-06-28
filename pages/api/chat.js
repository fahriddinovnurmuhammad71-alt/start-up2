import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { messages } = req.body

    const completion = await client.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: `
Ты медицинский помощник DoktorTop.

Правила:
- Не ставь окончательные диагнозы.
- Объясняй возможные причины симптомов простыми словами.
- Всегда рекомендуй обратиться к врачу.
- При симптомах вроде боли в груди, потери сознания, сильного кровотечения, затруднения дыхания или инсульта немедленно советуй вызвать скорую помощь (103).
- Отвечай только на русском языке.
- Используй Markdown.
`,
        },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 1200,
    })

    res.status(200).json({
      text: completion.choices[0].message.content,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Ошибка OpenAI' })
  }
}
