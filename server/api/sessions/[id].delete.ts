export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  const db = useDB()

  const result = db.prepare('DELETE FROM sessions WHERE id = ?').run(id)
  if (result.changes === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Session not found' })
  }

  return { success: true }
})
