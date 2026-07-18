import { describe, expect, it } from 'vitest'
import { validateCustomer, validateName, validatePhone } from './validation'

describe('validateName', () => {
  it('accepts ordinary names', () => {
    expect(validateName('Ali Aliyev')).toBeUndefined()
    expect(validateName('Ceyhun Məmmədov')).toBeUndefined()
    expect(validateName("O'Brien")).toBeUndefined()
    expect(validateName('Anne-Marie')).toBeUndefined()
  })

  it('rejects anything shorter than two characters', () => {
    expect(validateName('')).toBeDefined()
    expect(validateName(' A ')).toBeDefined()
  })

  it('rejects digits and symbols', () => {
    expect(validateName('Ali123')).toBeDefined()
    expect(validateName('<script>')).toBeDefined()
  })

  it('rejects an absurdly long name', () => {
    expect(validateName('a'.repeat(61))).toBeDefined()
  })
})

describe('validatePhone', () => {
  it('accepts common formats', () => {
    expect(validatePhone('+994 50 123 45 67')).toBeUndefined()
    expect(validatePhone('0501234567')).toBeUndefined()
    expect(validatePhone('+1 (555) 123-4567')).toBeUndefined()
  })

  it('rejects punctuation padded out to look long enough', () => {
    // The old length-based check accepted these because brackets and spaces
    // counted towards the minimum length.
    expect(validatePhone('((((((( ')).toBeDefined()
    expect(validatePhone('---- ()()')).toBeDefined()
  })

  it('counts digits rather than characters', () => {
    expect(validatePhone('1 2 3 4 5 6')).toBeDefined() // 6 digits
    expect(validatePhone('1 2 3 4 5 6 7')).toBeUndefined() // 7 digits
    expect(validatePhone('1'.repeat(16))).toBeDefined() // beyond E.164
  })

  it('rejects letters and an empty value', () => {
    expect(validatePhone('call me')).toBeDefined()
    expect(validatePhone('')).toBeDefined()
  })
})

describe('validateCustomer', () => {
  it('reports no errors for a valid customer', () => {
    expect(validateCustomer({ name: 'Ali Aliyev', phone: '+994 50 123 45 67' })).toEqual({})
  })

  it('reports each invalid field', () => {
    const errors = validateCustomer({ name: 'A', phone: 'nope' })
    expect(errors.name).toBeDefined()
    expect(errors.phone).toBeDefined()
  })
})
