export default defineEventHandler(async (event) => {
  const body = await readBody<{ text: string }>(event)

  if (!body.text?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'text is required' })
  }

  const openai = useOpenAI()

  const response = await openai.audio.speech.create({
    model: 'gpt-4o-mini-tts',
    voice: 'coral',
    input: body.text,
    instructions: '自然で流暢な日本語で話してください。親しみやすく丁寧なトーンで、日本語ネイティブスピーカーのように発音してください。テンポよく、少し早めのペースで話してください。',
    speed: 1.15,
  })

  const buffer = Buffer.from(await response.arrayBuffer())

  setResponseHeaders(event, {
    'Content-Type': 'audio/mpeg',
    'Content-Length': String(buffer.length),
  })

  return buffer
})
