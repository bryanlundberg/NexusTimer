import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { BadgeFamily } from '@/entities/achievement/model/useUserBadges'
import { AchievementDetail } from './achievement-detail'

interface AchievementDetailDialogProps {
  family: BadgeFamily | null
  rarity: Record<string, number> | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AchievementDetailDialog({ family, rarity, open, onOpenChange }: AchievementDetailDialogProps) {
  if (!family) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 px-3 pt-8 pb-7 md:px-5 md:pt-10 sm:max-w-md">
        <AchievementDetail key={family.id} family={family} rarity={rarity} />
      </DialogContent>
    </Dialog>
  )
}
