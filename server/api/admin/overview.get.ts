import { getOverview } from '../../services/admin-overview'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return getOverview(await useDatabase(event))
})
