import { useMemo } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import { useJobs } from '../../jobs/hooks/useJobs.ts'
import { isClosed } from '../../jobs/utils/jobStatus.ts'
import type { TaskLink } from '../types/tasks.types.ts'

interface LinkOption extends TaskLink {
  // Tells apart options with the same name
  detail?: string | null
}

interface TaskLinkFieldProps {
  value: TaskLink | null
  onChange: (link: TaskLink | null) => void
}

// Picks the job or the contact that a task belongs to
export function TaskLinkField({ value, onChange }: TaskLinkFieldProps) {
  const jobs = useJobs().state
  const contacts = useContacts().state
  const failed = jobs.status === 'error' || contacts.status === 'error'

  const options = useMemo(() => {
    const loaded: LinkOption[] = [
      ...(jobs.status === 'ready' ? jobs.items : [])
        .filter((job) => !isClosed(job))
        .map((job) => ({
          type: 'job' as const,
          id: job.id,
          name: job.role,
          detail: job.companyName ?? job.viaCompanyName,
        })),
      ...(contacts.status === 'ready' ? contacts.items : []).map((contact) => ({
        type: 'contact' as const,
        id: contact.id,
        name: contact.name,
        detail: contact.companyName,
      })),
    ]
    return loaded
  }, [jobs, contacts])

  const isSame = (a: TaskLink, b: TaskLink) => a.type === b.type && a.id === b.id
  // Autocomplete expects its value to be an option, and a closed job is not one
  const allOptions =
    value && !options.some((option) => isSame(option, value)) ? [value, ...options] : options

  return (
    <Autocomplete<LinkOption>
      value={value}
      options={allOptions.toSorted((a, b) => Number(a.type === 'contact') - Number(b.type === 'contact'))}
      loading={jobs.status === 'loading' || contacts.status === 'loading'}
      groupBy={(option) => (option.type === 'job' ? 'משרות' : 'אנשי קשר')}
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => `${option.type}-${option.id}`}
      isOptionEqualToValue={isSame}
      onChange={(_event, option) => onChange(option)}
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          <span>
            <bdi>{option.name}</bdi>
            {option.detail && (
              <>
                {' · '}
                <bdi>{option.detail}</bdi>
              </>
            )}
          </span>
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label="משרה או איש קשר"
          error={failed}
          helperText={failed ? 'לא הצלחנו לטעון את הרשימה' : 'לא חובה'}
        />
      )}
      noOptionsText="לא נמצאו משרות או אנשי קשר"
    />
  )
}
