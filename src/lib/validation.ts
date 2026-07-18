import type { Customer } from '../types'

export type CustomerErrors = Partial<Record<keyof Customer, string>>

const NAME_PATTERN = /^[\p{L}\p{M}'’.\- ]+$/u
const PHONE_PATTERN = /^\+?[\d\s()\-.]+$/

export function validateName(value: string): string | undefined {
  const name = value.trim()
  if (name.length < 2) return 'Please enter your full name'
  if (name.length > 60) return 'Name is too long'
  if (!NAME_PATTERN.test(name))
    return 'Name can only contain letters, spaces, hyphens and apostrophes'
  return undefined
}

export function validatePhone(value: string): string | undefined {
  const phone = value.trim()
  if (!phone) return 'Please enter your phone number'
  if (!PHONE_PATTERN.test(phone)) return 'Phone number contains invalid characters'

  // Count digits only — spaces and brackets must not pad out the length.
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15)
    return 'Please enter a valid phone number (7–15 digits)'
  return undefined
}

export function validateCustomer(customer: Customer): CustomerErrors {
  const errors: CustomerErrors = {}
  const name = validateName(customer.name)
  const phone = validatePhone(customer.phone)
  if (name) errors.name = name
  if (phone) errors.phone = phone
  return errors
}
