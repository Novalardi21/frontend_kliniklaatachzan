import { masterRequest } from '../../utils/master-http'

export default defineEventHandler(event =>
  masterRequest(event, false, async pool => {
    const { rows } = await pool.query(
      `SELECT id::text,title,image_url AS "imageUrl",sort_order AS "sortOrder",active
       FROM clinic.media_assets WHERE slot='hero' ORDER BY sort_order,id`
    )
    return rows
  })
)
