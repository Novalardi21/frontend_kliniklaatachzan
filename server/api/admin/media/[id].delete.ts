import { masterRequest } from '../../../utils/master-http'
import { MasterError } from '../../../utils/master-store'

export default defineEventHandler(event =>
  masterRequest(event, true, async pool => {
    const id = getRouterParam(event, 'id')
    if (!id || !/^\d+$/.test(id)) throw new MasterError(400, 'ID gambar tidak valid.')
    const result = await pool.query('DELETE FROM clinic.media_assets WHERE id=$1', [id])
    if (!result.rowCount) throw new MasterError(404, 'Gambar tidak ditemukan.')
    return { deleted: true }
  })
)
