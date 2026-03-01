import { buildArticleMessages } from '~/server/utils/prompts'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ session_id: string }>(event)

  if (!body.session_id) {
    throw createError({ statusCode: 400, statusMessage: 'session_id is required' })
  }

  const db = useDB()
  const openai = useOpenAI()

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(body.session_id) as any
  if (!session) {
    throw createError({ statusCode: 404, statusMessage: 'Session not found' })
  }

  const messages = db.prepare(
    'SELECT role, content FROM messages WHERE session_id = ? ORDER BY created_at ASC'
  ).all(body.session_id) as { role: string; content: string }[]

  if (messages.length < 2) {
    throw createError({ statusCode: 400, statusMessage: 'Not enough conversation to generate an article' })
  }

  const chatMessages = buildArticleMessages(session.topic, messages)

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: chatMessages,
    max_tokens: 4000,
  })

  const content = completion.choices[0]?.message?.content || ''

  return { content }
})
