import importDataFromFile from '@/features/manage-backup/lib/importDataFromFile'

const older = {
  solve_id: 7,
  date: '2025-06-16T16:30:00.000Z',
  total_time: 12450,
  scramble: "R U2 F'",
  session_name: 'Practice, "June"'
}
const newer = { ...older, solve_id: 8, date: '2025-06-16T16:30:30.000Z', total_time: 10100 }
const daily = { ...older, solve_id: 9, session_name: 'Daily Scramble' }
const rows = [older, newer, daily]
const columns = ['solve_id', 'date', 'total_time', 'scramble', 'session_name'] as const
const toCsv = (data: typeof rows) =>
  [
    columns.join(','),
    ...data.map((row) => columns.map((key) => `"${String(row[key]).replaceAll('"', '""')}"`).join(','))
  ].join('\r\n')
const importBackup = (content: string) => importDataFromFile({ text: async () => content } as File)

describe('Acubemy backup import', () => {
  it('groups JSON solves by session and preserves their measured milliseconds and dates', async () => {
    const cubes = await importBackup(JSON.stringify(rows.map((row) => ({ ...row, move_times: [0, 37] }))))
    expect(cubes).not.toBe(false)
    if (!cubes) return
    expect(cubes).toHaveLength(2)
    const practice = cubes.find((cube) => cube.name === 'Acubemy Practice, "June"')!
    expect(practice.category).toBe('3x3')
    expect(practice.solves.session).toEqual([])
    expect(practice.solves.all.map((solve) => solve.time)).toEqual([10100, 12450])
    expect(practice.solves.all[1]).toMatchObject({
      startTime: Date.parse(older.date) - older.total_time,
      endTime: Date.parse(older.date),
      scramble: older.scramble,
      plus2: false,
      dnf: false,
      cubeId: practice.id
    })
    expect(new Set(cubes.flatMap((cube) => cube.solves.all.map((solve) => solve.id))).size).toBe(3)
  })

  it('maps CSV with quoted fields, a BOM and trailing blank lines identically to JSON', async () => {
    const json = await importBackup(JSON.stringify(rows))
    expect(json).not.toBe(false)
    expect(await importBackup('\uFEFF' + toCsv(rows) + '\r\n\r\n')).toEqual(json)
  })

  it.each([
    { date: 'not a timestamp' },
    { date: '2025-06-16T16:30:00' },
    { total_time: 0 },
    { total_time: -1 },
    { scramble: null }
  ])('rejects the whole backup if a recognized record is invalid: %j', async (patch) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(await importBackup(JSON.stringify([older, { ...newer, ...patch }]))).toBe(false)
    } finally {
      error.mockRestore()
    }
  })

  it.each([
    '99,bad-date,-1,R,Practice',
    ',2025-06-16T16:30:00Z,12000,R,Practice',
    '99,2025-06-16T16:30:00Z,12000,R,Practice,Unexpected',
    '7,2025-06-16T16:30:00Z,12000,R,"Practice, ""June"""'
  ])('rejects a malformed recognized CSV instead of importing it as another timer format: %s', async (row) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(await importBackup(toCsv([older]) + '\r\n' + row)).toBe(false)
    } finally {
      error.mockRestore()
    }
  })

  it.each([
    'solve_id,session,total_time,date,scramble,penalty\n7,Practice,12000,1750161600000,R U,0',
    'solve_id,total_time,session_name,scramble\n7,12000,Practice,R U',
    'solve_id,total_time,session_name,date\n7,12000,Practice,2025-06-16T16:30:00Z'
  ])('rejects incomplete Acubemy headers instead of falling back: %s', async (csv) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(await importBackup(csv)).toBe(false)
    } finally {
      error.mockRestore()
    }
  })
})
