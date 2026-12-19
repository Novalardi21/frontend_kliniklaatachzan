import { masterRequest } from '../../utils/master-http'
import { MasterError } from '../../utils/master-store'

export default defineEventHandler(event =>
  masterRequest(event, true, async (pool, actor) => {
    const input = await readBody(event)
    const title = typeof input?.title === 'string' ? input.title.trim() : ''
    const imageUrl = typeof input?.imageUrl === 'string' ? input.imageUrl.trim() : ''
    const sortOrder = Number(input?.sortOrder)
    const active = input?.active !== false
    if (!title || title.length > 100 || !/^https:\/\/res\.cloudinary\.com\//.test(imageUrl))
      throw new MasterError(400, 'Judul dan URL Cloudinary wajib valid.')
    if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999)
      throw new MasterError(400, 'Urutan gambar tidak valid.')
    await pool.query(
      `INSERT INTO clinic.media_assets(slot,title,image_url,sort_order,active)
       VALUES ('hero',$1,$2,$3,$4)`,
      [title, imageUrl, sortOrder, active]
    )
    await pool.query(
      `INSERT INTO clinic.master_history(kind,record_id,name,actor_id,actor_name,before_data,after_data)
       VALUES ('media','hero', $1, $2, $3, null, $4)`,
      [title, actor.id, actor.name, JSON.stringify({ title, imageUrl, sortOrder, active })]
    )
    return (await pool.query(
      `SELECT id::text,title,image_url AS "imageUrl",sort_order AS "sortOrder",active
       FROM clinic.media_assets WHERE slot='hero' ORDER BY sort_order,id`
    )).rows
  })
)
