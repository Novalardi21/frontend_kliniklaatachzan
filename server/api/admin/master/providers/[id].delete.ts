import { masterRequest } from '../../../../utils/master-http'
import { MasterError, readMaster } from '../../../../utils/master-store'

export default defineEventHandler(event =>
  masterRequest(event, true, async (pool, actor) => {
    const id = getRouterParam(event, 'id')
    if (!id || !/^\d+$/.test(id)) throw new MasterError(400, 'ID tenaga medis tidak valid.')
    const db = await pool.connect()
    try {
      await db.query('BEGIN')
      const previous = (await db.query(
        'SELECT * FROM clinic.providers WHERE id=$1 FOR UPDATE', [id]
      )).rows[0]
      if (!previous) throw new MasterError(404, 'Tenaga medis tidak ditemukan.')
      await db.query('DELETE FROM clinic.providers WHERE id=$1', [id])
      await db.query(
        `INSERT INTO clinic.master_history(kind,record_id,name,actor_id,actor_name,before_data,after_data)
         VALUES ('providers',$1,$2,$3,$4,$5,$6)`,
        [
          id,
          previous.full_name,
          actor.id,
          actor.name,
          JSON.stringify(previous),
          JSON.stringify({ deleted: true })
        ]
      )
      await db.query('COMMIT')
      return readMaster(db)
    } catch (error) {
      await db.query('ROLLBACK')
      // Keep PostgreSQL's foreign-key code so masterRequest can return the
      // standard 409 conflict response instead of masking it as a 503.
      throw error
    } finally {
      db.release()
    }
  })
)
