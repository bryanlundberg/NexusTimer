import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '../messages/en.json'
import { TimerMode } from '@/features/timer/model/enums'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import FullF2lTrainer from '@/features/trainer/ui/FullF2lTrainer'

const mocks = vi.hoisted(() => ({ requestScramble: vi.fn(), useTimer: vi.fn() }))
vi.mock('@/shared/lib/timer/tnoodleClient', () => ({ requestScramble: mocks.requestScramble }))
vi.mock('@/features/timer/model/useTimer', () => ({ default: mocks.useTimer }))
vi.mock('@/features/timer/model/useBackToCancel', () => ({ useBackToCancel: vi.fn() }))
vi.mock('@/shared/model/useSession', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }))
vi.mock('@/features/trainer/ui/TrainerMethodSelect', () => ({ default: () => null }))

afterEach(() => {
  useTrainerStore.getState().reset()
  useTimerStore.getState().reset()
  vi.restoreAllMocks()
})

it('blocks timing when scramble generation fails and enables it after retry', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  mocks.requestScramble.mockReset().mockResolvedValueOnce(null).mockResolvedValueOnce("R U R'")
  mocks.useTimer.mockReturnValue({ cancelAttempt: vi.fn() })

  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <FullF2lTrainer />
    </NextIntlClientProvider>
  )

  expect(await screen.findByText("Couldn't generate a scramble. Try again.")).toBeInTheDocument()
  expect(mocks.useTimer.mock.lastCall?.[0].timerMode).toBe(TimerMode.MANUAL)
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await waitFor(() => expect(mocks.useTimer.mock.lastCall?.[0].timerMode).toBe(TimerMode.NORMAL))
  expect(mocks.requestScramble).toHaveBeenCalledTimes(2)
})
