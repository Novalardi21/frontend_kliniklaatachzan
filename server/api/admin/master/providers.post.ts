import { masterRequest } from '../../../utils/master-http'
import { saveMaster } from '../../../utils/master-store'

export default defineEventHandler(event =>
  masterRequest(event, true, async (pool, actor) =>
    saveMaster(pool, 'providers', await readBody(event), actor)
  )
)
