import type { SubmitMethod } from '../types/submissions.types.ts'

export const SUBMIT_METHOD_LABELS: Record<SubmitMethod, string> = {
  email: 'מייל',
  website: 'אתר או קישור',
  linkedin_message: 'הודעה ב-LinkedIn',
  easy_apply: 'Easy Apply',
  whatsapp_or_phone: 'וואטסאפ או טלפון',
  referral: 'דרך היכרות',
  other: 'אחר',
}

// What to ask for with each method, or null when there is nothing to add
export const SUBMIT_TO_LABELS: Record<SubmitMethod, string | null> = {
  email: 'כתובת המייל',
  website: 'קישור להגשה',
  linkedin_message: 'למי שולחים',
  easy_apply: null,
  whatsapp_or_phone: 'מספר או שם',
  referral: 'דרך מי',
  other: 'פירוט',
}

// The channels that a message can go through
export const MESSAGE_METHOD_LABELS = {
  linkedin_message: SUBMIT_METHOD_LABELS.linkedin_message,
  whatsapp_or_phone: SUBMIT_METHOD_LABELS.whatsapp_or_phone,
  email: SUBMIT_METHOD_LABELS.email,
  other: SUBMIT_METHOD_LABELS.other,
} satisfies Partial<Record<SubmitMethod, string>>
