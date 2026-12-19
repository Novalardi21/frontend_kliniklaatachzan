import { createHash } from 'node:crypto'
import { requireClinicAdmin } from '../../utils/require-clinic-admin'
import { requireSameOrigin } from '../../utils/auth-http'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  await requireClinicAdmin(event)
  const config = useRuntimeConfig()
  if (!config.cloudinary.cloudName || !config.cloudinary.apiKey || !config.cloudinary.apiSecret)
    throw createError({ statusCode: 503, statusMessage: 'Konfigurasi Cloudinary belum lengkap di Railway.' })
  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'laatachzan'
  const signature = createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${config.cloudinary.apiSecret}`)
    .digest('hex')
  return { timestamp, folder, signature, apiKey: config.cloudinary.apiKey, cloudName: config.cloudinary.cloudName }
})
