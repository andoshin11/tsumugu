import { randomUUID } from 'crypto'
import { buildInterviewerMessages } from '~/server/utils/prompts'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ session_id: string; message: string }>(event)

  if (!body.session_id || !body.message?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'session_id and message are required' })
  }

  const db = useDB()
  const openai = useOpenAI()

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(body.session_id) as any
  if (!session) {
    throw createError({ statusCode: 404, statusMessage: 'Session not found' })
  }

  // Save user message
  const userMessageId = randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(userMessageId, body.session_id, 'user', body.message.trim(), now)

  // Update session timestamp
  db.prepare('UPDATE sessions SET updated_at = ? WHERE id = ?').run(now, body.session_id)

  // Get recent messages for context (last 20 to manage token usage)
  const recentMessages = db.prepare(
    'SELECT role, content FROM messages WHERE session_id = ? ORDER BY created_at ASC'
  ).all(body.session_id) as { role: string; content: string }[]

  const messagesToSend = recentMessages.slice(-20)
  const chatMessages = buildInterviewerMessages(session.topic, messagesToSend)

  // Stream response
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: chatMessages,
    stream: true,
    max_tokens: 1000,
  })

  // Set SSE headers
  setResponseHeaders(event, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })

  const responseWriter = event.node.res
  let fullContent = ''

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content
    if (delta) {
      fullContent += delta
      responseWriter.write(`data: ${JSON.stringify({ content: delta })}\n\n`)
    }
  }

  // Save assistant message
  if (fullContent) {
    const assistantMessageId = randomUUID()
    db.prepare(
      'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(assistantMessageId, body.session_id, 'assistant', fullContent, new Date().toISOString())
  }

  responseWriter.write('data: [DONE]\n\n')
  responseWriter.end()
})
