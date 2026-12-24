import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { QuickFriendButton } from '@/features/friends/ui/QuickFriendButton'
import type { Friendship } from '@/entities/friendship/lib/friendshipOf'

const actions = vi.hoisted(() => ({ add: vi.fn(), remove: vi.fn(), pendingId: null }))
const openChatWith = vi.hoisted(() => vi.fn())

vi.mock('@/features/friends/model/useFriendActions', () => ({ useFriendActions: () => actions }))
vi.mock('@/features/chat/model/useOpenChat', () => ({ useOpenChat: () => ({ openChatWith }) }))

const show = (status: Friendship['status']) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QuickFriendButton userId="u1" name="Ana" status={status} />
    </NextIntlClientProvider>
  )

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('QuickFriendButton', () => {
  it('sends a request to a stranger', () => {
    show('none')
    fireEvent.click(screen.getByRole('button', { name: 'Add friend' }))
    expect(actions.add).toHaveBeenCalledWith('u1')
  })

  it('accepts a request that was received', () => {
    show('pending_in')
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }))
    expect(actions.add).toHaveBeenCalledWith('u1')
  })

  it('asks before cancelling a sent request', () => {
    show('pending_out')
    fireEvent.click(screen.getByRole('button', { name: 'Request sent' }))
    expect(actions.remove).not.toHaveBeenCalled()
    fireEvent.click(screen.getAllByRole('button', { name: 'Cancel request' }).at(-1)!)
    expect(actions.remove).toHaveBeenCalledWith('u1')
  })

  it('opens the chat with a friend', () => {
    show('friends')
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    expect(openChatWith).toHaveBeenCalledWith('u1')
  })
})
