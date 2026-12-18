// Ein Konto wird von zwei Haushalten geteilt. Nur dort gibt es die Markierung „Für Konrad".
const SHARED_HOUSEHOLD_EMAIL = 'dinges@einkaufen.de'

export const isSharedHouseholdAccount = (email: string | null | undefined) =>
  email?.trim().toLowerCase() === SHARED_HOUSEHOLD_EMAIL
