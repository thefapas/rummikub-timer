import { DEFAULT_CONFIG, isConfig, withDefaults } from './config'

describe('isConfig', () => {
  it('accepts the default config', () => {
    expect(isConfig(DEFAULT_CONFIG)).toBe(true)
  })

  it('accepts legacy configs without rounds', () => {
    expect(isConfig({ turnSeconds: 90, keepAwake: false })).toBe(true)
  })

  it('rejects an out-of-range rounds value', () => {
    expect(isConfig({ ...DEFAULT_CONFIG, rounds: 0 })).toBe(false)
    expect(isConfig({ ...DEFAULT_CONFIG, rounds: 11 })).toBe(false)
    expect(isConfig({ ...DEFAULT_CONFIG, rounds: '3' })).toBe(false)
  })
})

describe('withDefaults', () => {
  it('keeps saved values and fills the missing rounds', () => {
    const legacy = { turnSeconds: 90, keepAwake: false } as never
    expect(withDefaults(legacy)).toEqual({ turnSeconds: 90, keepAwake: false, rounds: 3 })
  })
})
