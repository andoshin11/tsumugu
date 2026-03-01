export default defineEventHandler(() => {
  const db = useDB()
  const sessions = db.prepare(
    'SELECT * FROM sessions ORDER BY updated_at DESC'
  ).all()
  return sessions
})
