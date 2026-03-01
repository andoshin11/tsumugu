import { randomUUID } from 'crypto'
import { buildInterviewerMessages } from '~/server/utils/prompts'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ topic: string }>(event)

  if (!body.topic?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Topic is required' })
  }

  const db = useDB()
  const openai = useOpenAI()
  const sessionId = randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO sessions (id, topic, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(sessionId, body.topic.trim(), now, now)

  // Generate initial greeting from AI
  const messages = buildInterviewerMessages(body.topic.trim(), [])
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 500,
  })

  const greeting = completion.choices[0]?.message?.content || 'こんにちは！このトピックについて教えてください。'
  const messageId = randomUUID()

  db.prepare(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(messageId, sessionId, 'assistant', greeting, now)

  return {
    id: sessionId,
    topic: body.topic.trim(),
    created_at: now,
    updated_at: now,
  }
})
