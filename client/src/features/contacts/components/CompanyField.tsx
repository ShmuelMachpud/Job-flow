import { useState } from 'react'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import type { Company } from '../../companies/types/companies.types.ts'

export interface SelectedCompany {
  id: number
  name: string
}

// The last option in the list has no id: it adds a company with the typed name
type CompanyOption = SelectedCompany | { id: null; name: string }

const filterByName = createFilterOptions<CompanyOption>()

interface CompanyFieldProps {
  value: SelectedCompany | null
  companies: CollectionState<Company>
  onChange: (company: SelectedCompany | null) => void
  onAddCompany: (name: string) => void
}

export function CompanyField({ value, companies, onChange, onAddCompany }: CompanyFieldProps) {
  const [inputValue, setInputValue] = useState(value?.name ?? '')
  const options: CompanyOption[] = companies.status === 'ready' ? companies.items : []

  return (
    <Autocomplete<CompanyOption>
      value={value}
      inputValue={inputValue}
      onInputChange={(_event, next) => setInputValue(next)}
      onChange={(_event, option) => {
        if (option?.id === null) onAddCompany(option.name)
        else onChange(option)
      }}
      options={options}
      loading={companies.status === 'loading'}
      autoHighlight
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => option.id ?? 'new'}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      filterOptions={(all, params) => {
        const typed = params.inputValue.trim()
        const exists = all.some((option) => option.name.toLowerCase() === typed.toLowerCase())
        const matches = filterByName(all, params)
        return typed === '' || exists || companies.status !== 'ready'
          ? matches
          : [...matches, { id: null, name: typed }]
      }}
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          {option.id === null ? (
            <span>
              הוספת חברה: <bdi>{option.name}</bdi>
            </span>
          ) : (
            <bdi>{option.name}</bdi>
          )}
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label="חברה"
          error={companies.status === 'error'}
          helperText={
            companies.status === 'error'
              ? 'לא הצלחנו לטעון את החברות'
              : 'אפשר לבחור מהרשימה או להקליד שם חדש'
          }
        />
      )}
      noOptionsText="אין חברות. אפשר להקליד שם חדש."
    />
  )
}
