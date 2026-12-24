import { useMemo } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Cube } from '@/entities/cube/model/types'
import { getCategoryOrder } from '@/shared/const/cube-categories'
import CubeOption from '@/widgets/transfer-solves/ui/CubeOption'

interface CubeSelectProps {
  id: string
  label: string
  cubes: Cube[]
  value: string
  disabled?: boolean
  onChange: (id: string) => void
}

export default function CubeSelect({ id, label, cubes, value, disabled, onChange }: CubeSelectProps) {
  const sorted = useMemo(
    () =>
      cubes.toSorted(
        (a, b) => getCategoryOrder(a.category) - getCategoryOrder(b.category) || a.name.localeCompare(b.name)
      ),
    [cubes]
  )

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-medium">
        {label}
      </label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full text-base">
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent>
          {sorted.map((cube) => (
            <SelectItem key={cube.id} value={cube.id}>
              <CubeOption cube={cube} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
