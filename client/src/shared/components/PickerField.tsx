import { useMemo, useState } from 'react'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import type { CollectionState } from '../hooks/useCollection.ts'

export interface PickedItem {
  id: number
  name: string
}

// A name that is not one of the items
export interface PickedName {
  id: null
  name: string
}

// The last options in the list have no id: they add an item with the typed name, or pick the name itself
type PickerOption = PickedItem | (PickedName & { action: 'add' | 'name' })

const filterByName = createFilterOptions<PickerOption>()

interface PickerFieldProps<T extends PickedItem> {
  label: string
  value: PickedItem | PickedName | null
  items: CollectionState<T>
  // Such as "הוספת חברה", shown before the typed name
  addLabel: string
  loadErrorText: string
  // Set when two items can have the same name, so that a name in the list can be added again
  allowSameName?: boolean
  // Tells apart items with the same name
  getDetail?: (item: T) => string | null
  small?: boolean
  onChange: (item: PickedItem | null) => void
  onAdd: (name: string) => void
  // Set when a name that is not one of the items can be picked too
  nameOption?: {
    // Shown before the typed name
    label: string
    onPick: (name: PickedName) => void
  }
}

// Picks one item by name, or starts adding a new one
export function PickerField<T extends PickedItem>({
  label,
  value,
  items,
  addLabel,
  loadErrorText,
  allowSameName = false,
  small = false,
  getDetail,
  onChange,
  onAdd,
  nameOption,
}: PickerFieldProps<T>) {
  const [inputValue, setInputValue] = useState(value?.name ?? '')
  const ready = items.status === 'ready'
  const loaded = ready ? items.items : []

  // The same object between renders: Autocomplete erases what was typed whenever its value is a new object
  const selected = useMemo<PickerOption | null>(
    () => (value?.id === null ? { ...value, action: 'name' } : value),
    [value],
  )
  const optionLabels = { add: addLabel, name: nameOption?.label }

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
      size={small ? 'small' : 'medium'}
      value={selected}
      inputValue={inputValue}
      onInputChange={(_event, next) => setInputValue(next)}
      onChange={(_event, option) => {
        if (option?.id !== null) onChange(option)
        else if (option.action === 'add') onAdd(option.name)
        else nameOption?.onPick({ id: null, name: option.name })
      }}
      // A picked name is an option too, because Autocomplete expects its value to be one
      options={selected?.id === null ? [...loaded, selected] : loaded}
      loading={items.status === 'loading'}
      autoHighlight
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => option.id ?? option.action}
      isOptionEqualToValue={(option, current) =>
        option.id === current.id && (option.id !== null || option.name === current.name)
      }
      filterOptions={(all, params) => {
        const typed = params.inputValue.trim()
        const existing = all.filter((option) => option.id !== null)
        const exists = existing.some((option) => option.name.toLowerCase() === typed.toLowerCase())
        const matches = filterByName(existing, params)
        if (typed === '' || !ready) return matches
        const added: PickerOption[] = []
        if (!exists || allowSameName) added.push({ id: null, name: typed, action: 'add' })
        if (nameOption) added.push({ id: null, name: typed, action: 'name' })
        return [...matches, ...added]
      }}
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          {option.id === null ? (
            <span>
              {optionLabels[option.action]}: <bdi>{option.name}</bdi>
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
