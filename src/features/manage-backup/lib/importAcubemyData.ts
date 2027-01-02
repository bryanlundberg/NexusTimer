import { parse } from 'papaparse'
import * as z from 'zod'
import type { Cube } from '@/entities/cube/model/types'

const solveSchema = z.object({
  solve_id: z.number().int().nonnegative(),
  date: z.iso.datetime({ offset: true }),
  total_time: z.number().int().positive(),
  scramble: z.string(),
  session_name: z.string().trim().min(1)
})

const csvInteger = (value: string | undefined) => (/^[0-9]+$/.test(value?.trim() ?? '') ? Number(value) : undefined)

export function importAcubemyData(content: string): Cube[] | undefined {
  let data: unknown
  if (content.trimStart().startsWith('[')) {
    try {
      data = JSON.parse(content)
    } catch {
      return undefined
    }

    if (
      !Array.isArray(data) ||
      !data.some((row) => row && typeof row === 'object' && 'solve_id' in row && 'total_time' in row)
    ) {
      return undefined
    }
  } else {
    const options = { header: true, delimiter: ',', skipEmptyLines: 'greedy' as const }
    const { meta } = parse(content, { ...options, preview: 1 })
    if (!['solve_id', 'total_time'].every((name) => meta.fields?.includes(name))) return undefined
    if (!Object.keys(solveSchema.shape).every((name) => meta.fields?.includes(name))) {
      throw new Error('Incomplete Acubemy CSV headers')
    }

    const csv = parse<Record<string, string>>(content, options)
    if (csv.errors.length) throw new Error('Invalid Acubemy CSV')
    data = csv.data.map((row) => ({
      ...row,
      solve_id: csvInteger(row.solve_id),
      total_time: csvInteger(row.total_time)
    }))
  }

  const rows = z.array(solveSchema).parse(data)
  const cubes = new Map<string, Cube>()
  const ids = new Set<string>()
  for (const row of rows) {
    const endTime = Date.parse(row.date)
    const startTime = endTime - row.total_time
    if (!Number.isFinite(endTime) || startTime < 0) throw new Error('Invalid Acubemy timestamp')

    let cube = cubes.get(row.session_name)
    if (!cube) {
      cube = {
        id: `acubemy:${row.session_name}`,
        name: `Acubemy ${row.session_name}`,
        category: '3x3',
        solves: { session: [], all: [] },
        createdAt: startTime,
        favorite: false
      }
      cubes.set(row.session_name, cube)
    }

    const id = `${cube.id}:${row.solve_id}`
    if (ids.has(id)) throw new Error('Duplicate Acubemy solve ID')
    ids.add(id)
    cube.createdAt = Math.min(cube.createdAt, startTime)
    cube.solves.all.push({
      id,
      startTime,
      endTime,
      scramble: row.scramble,
      time: row.total_time,
      bookmark: false,
      dnf: false,
      plus2: false,
      rating: 0,
      cubeId: cube.id,
      comment: ''
    })
  }

  return [...cubes.values()]
}
