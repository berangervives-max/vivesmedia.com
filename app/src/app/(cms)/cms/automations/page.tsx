import { AUTOMATIONS } from '@/lib/automations'
import AutomationsBoard from '@/components/cms/AutomationsBoard'

// Aucune donnée n'est lue ici : le journal passe par /api/cms/automations/journal,
// réservé à l'administrateur.
export default function AutomationsPage() {
  const meta = AUTOMATIONS.map(({ id, onglet, cible, label, desc, cadence }) => ({ id, onglet, cible, label, desc, cadence }))
  return <AutomationsBoard meta={meta} />
}
