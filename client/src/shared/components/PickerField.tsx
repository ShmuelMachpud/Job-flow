import { useState } from 'react'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import type { CollectionState } from '../hooks/useCollection.ts'

export interface PickedItem {
  id: number
  name: string
}

// The last option in the list has no id: it adds an item with the typed name
type PickerOption = PickedItem | { id: null; name: string }

const filterByName = createFilterOptions<PickerOption>()

interface PickerFieldProps<T extends PickedItem> {
  label: string
  value: PickedItem | null
  items: CollectionState<T>
  // Such as "הוספת חברה", shown before the typed name
  addLabel: string
  loadErrorText: string
  // Set when two items can have the same name, so that a name in the list can be added again
  allowSameName?: boolean
  // Tells apart items with the same name
  getDetail?: (item: T) => string | null
  onChange: (item: PickedItem | null) => void
  onAdd: (name: string) => void
}

// Picks one item by name, or starts adding a new one
export function PickerField<T extends PickedItem>({
  label,
  value,
  items,
  addLabel,
  loadErrorText,
  allowSameName = false,
  getDetail,
  onChange,
  onAdd,
}: PickerFieldProps<T>) {
  const [inputValue, setInputValue] = useState(value?.name ?? '')
  const loaded = items.status === 'ready' ? items.items : []

  const renderDetail = (id: number) => {
    const item = getDetail && loaded.find((other) => other.id === id)
    const detail = item && getDetail(item)
    return detail ? (
      <>
        {' · '}
        <bdi>{detail}</bdi>
      </>
    ) : null
  }

  return (
    <Autocomplete<PickerOption>
      value={value}
      inputValue={inputValue}
      onInputChange={(_event, next) => setInputValue(next)}
      onChange={(_event, option) => {
        if (option?.id === null) onAdd(option.name)
        else onChange(option)
      }}
      options={loaded}
      loading={items.status === 'loading'}
      autoHighlight
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => option.id ?? 'new'}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      filterOptions={(all, params) => {
        const typed = params.inputValue.trim()
        const exists = all.some((option) => option.name.toLowerCase() === typed.toLowerCase())
        const matches = filterByName(all, params)
        return typed === '' || (exists && !allowSameName) || items.status !== 'ready'
          ? matches
          : [...matches, { id: null, name: typed }]
      }}
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          {option.id === null ? (
            <span>
              {addLabel}: <bdi>{option.name}</bdi>
            </span>
          ) : (
            <span>
              <bdi>{option.name}</bdi>
              {renderDetail(option.id)}
            </span>
          )}
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={items.status === 'error'}
          helperText={items.status === 'error' ? loadErrorText : undefined}
          placeholder="בחירה מהרשימה או שם חדש"
        />
      )}
      noOptionsText="הרשימה ריקה. אפשר להקליד שם חדש."
    />
  )
}
