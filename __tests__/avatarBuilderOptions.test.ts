import { DEFAULT_SCENE_AVATAR } from '@nexustimer/avatars'
import { withOption } from '@/features/avatar-builder/model/withOption'

describe('withOption', () => {
  it('swaps the sun and the moon with the time of day', () => {
    const night = withOption(DEFAULT_SCENE_AVATAR, 'time', 'night')
    expect(night).toEqual({ ...DEFAULT_SCENE_AVATAR, time: 'night', orb: 'moon' })
    expect(withOption(night, 'time', 'dawn').orb).toBe('sun')
  })

  it('keeps an empty sky empty', () => {
    expect(withOption({ ...DEFAULT_SCENE_AVATAR, orb: 'none' }, 'time', 'night').orb).toBe('none')
  })

  it('lets people choose the sun at night', () => {
    const night = withOption(DEFAULT_SCENE_AVATAR, 'time', 'night')
    expect(withOption(night, 'orb', 'sun')).toEqual({ ...night, orb: 'sun' })
  })
})
