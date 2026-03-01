export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  const db = useDB()

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id)
  if (!session) {
    throw createError({ statusCode: 404, statusMessage: 'Session not found' })
  }

  return session
})
