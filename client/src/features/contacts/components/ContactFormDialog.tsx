import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { PickerField, type PickedItem } from '../../../shared/components/PickerField.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import { CompanyFormDialog } from '../../companies/components/CompanyFormDialog.tsx'
import { useCompanies } from '../../companies/hooks/useCompanies.ts'
import type { CompanyInput } from '../../companies/types/companies.types.ts'
import type { Contact, ContactInput, ContactType, LinkedinStatus } from '../types/contacts.types.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { CONTACT_TYPE_LABELS, LINKEDIN_STATUS_LABELS } from '../utils/contactLabels.ts'

const TYPE_OPTIONS: Record<ContactType | '', string> = { '': 'לא נבחר', ...CONTACT_TYPE_LABELS }

interface ContactFormDialogProps {
  // The contact to edit, or null to add a new one
  contact: Contact | null
  // The name to start a new contact with
  initialName?: string
  onSave: (input: ContactInput) => Promise<unknown>
  onClose: () => void
}

function getCompany(contact: Contact | null): PickedItem | null {
  if (contact?.companyId == null) return null
  return { id: contact.companyId, name: contact.companyName ?? '' }
}

export function ContactFormDialog({
  contact,
  initialName = '',
  onSave,
  onClose,
}: ContactFormDialogProps) {
  const companies = useCompanies()
  const [newCompanyName, setNewCompanyName] = useState<string | null>(null)

  const [name, setName] = useState(contact?.name ?? initialName)
  const [company, setCompany] = useState(() => getCompany(contact))
  const [jobTitle, setJobTitle] = useState(contact?.jobTitle ?? '')
  const [type, setType] = useState<ContactType | ''>(contact?.type ?? '')
  const [phone, setPhone] = useState(contact?.phone ?? '')
  const [email, setEmail] = useState(contact?.email ?? '')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [linkedinUrl, setLinkedinUrl] = useState(contact?.linkedinUrl ?? '')
  const [linkedinUrlInvalid, setLinkedinUrlInvalid] = useState(false)
  const [linkedinStatus, setLinkedinStatus] = useState<LinkedinStatus>(
    contact?.linkedinStatus ?? 'not_connected',
  )
  const [followUpDate, setFollowUpDate] = useState(contact?.followUpDate ?? '')

  const handleSubmit = async () => {
    const typedEmail = email.trim()
    const typedUrl = linkedinUrl.trim()
    const normalizedUrl = typedUrl ? normalizeUrl(typedUrl) : null
    const emailOk = typedEmail === '' || /^[^\s@]+@[^\s@]+$/.test(typedEmail)
    const urlOk = typedUrl === '' || normalizedUrl !== null
    setEmailInvalid(!emailOk)
    setLinkedinUrlInvalid(!urlOk)
    if (!emailOk || !urlOk) return false

    await onSave({
      name: name.trim(),
      companyId: company?.id ?? null,
      jobTitle: jobTitle.trim() || null,
      type: type || null,
      phone: phone.trim() || null,
      email: typedEmail || null,
      linkedinUrl: normalizedUrl,
      linkedinStatus,
      followUpDate: followUpDate || null,
    })
    return true
  }

  const addCompany = async (input: CompanyInput) => {
    setCompany(await companies.add(input))
  }

  return (
    <>
      <FormDialog
        title={contact ? 'עריכת איש קשר' : 'איש קשר חדש'}
        canSave={name.trim() !== ''}
        getErrorText={getErrorText}
        onSubmit={handleSubmit}
        onClose={onClose}
      >
        <TextField
          label="שם"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <PickerField
          label="חברה"
          value={company}
          items={companies.state}
          addLabel="הוספת חברה"
          loadErrorText="לא הצלחנו לטעון את החברות"
          onChange={setCompany}
          onAdd={setNewCompanyName}
        />
        <TextField
          label="תפקיד"
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <SelectField label="סוג" value={type} labels={TYPE_OPTIONS} onChange={setType} />
        <TextField
          label="טלפון"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', maxLength: 50 } }}
        />
        <TextField
          label="אימייל"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setEmailInvalid(false)
          }}
          error={emailInvalid}
          helperText={emailInvalid ? 'כתובת האימייל לא תקינה' : undefined}
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'email', maxLength: 254 } }}
        />
        <TextField
          label="קישור ל-LinkedIn"
          value={linkedinUrl}
          onChange={(event) => {
            setLinkedinUrl(event.target.value)
            setLinkedinUrlInvalid(false)
          }}
          error={linkedinUrlInvalid}
          helperText={linkedinUrlInvalid ? 'הקישור לא תקין' : undefined}
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
        />
        <SelectField
          label="חיבור ב-LinkedIn"
          value={linkedinStatus}
          labels={LINKEDIN_STATUS_LABELS}
          onChange={setLinkedinStatus}
        />
        <TextField
          label="תאריך לחזרה"
          type="date"
          value={followUpDate}
          onChange={(event) => setFollowUpDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
        />
      </FormDialog>
      {/* Outside the contact's form, because React passes a submit in a dialog up to the form around it */}
      {newCompanyName !== null && (
        <CompanyFormDialog
          company={null}
          initialName={newCompanyName}
          onSave={addCompany}
          onClose={() => setNewCompanyName(null)}
        />
      )}
    </>
  )
}
