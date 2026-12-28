import { useEffect, useMemo, useRef, useState } from 'react'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import Link from '@mui/material/Link'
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
  helperText?: string
  // Set when two items can have the same name, so that a name in the list can be added again
  allowSameName?: boolean
  // Tells apart items with the same name
  getDetail?: (item: T) => string | null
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
  helperText,
  allowSameName = false,
  getDetail,
  onChange,
  onAdd,
  nameOption,
}: PickerFieldProps<T>) {
  const [inputValue, setInputValue] = useState(value?.name ?? '')
  const [shownValue, setShownValue] = useState(value)
  // Autocomplete leaves the old name in the field when its value is removed from outside
  if (value !== shownValue) {
    setShownValue(value)
    if (value === null && inputValue === shownValue?.name) setInputValue('')
  }
  const ready = items.status === 'ready'
  const loaded = ready ? items.items : []

  // The same object between renders: Autocomplete erases what was typed whenever its value is a new object
  const selected = useMemo<PickerOption | null>(
    () => (value?.id === null ? { ...value, action: 'name' } : value),
    [value],
  )

  // A typed name that was not picked or added yet. FormDialog does not save the form with one.
  const typed = inputValue.trim()
  const unfinished = typed !== '' && typed !== value?.name.trim()
  const [showUnfinished, setShowUnfinished] = useState(false)
  const showProblem = unfinished && showUnfinished
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    inputRef.current?.setCustomValidity(unfinished ? 'unfinished' : '')
  }, [unfinished])

  const findByName = (name: string) =>
    loaded.filter((item) => item.name.toLowerCase() === name.toLowerCase())

  const handleBlur = () => {
    const [match, ...others] = unfinished ? findByName(typed) : []
    if (match && others.length === 0) onChange(match)
    setShowUnfinished(true)
  }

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
      value={selected}
      inputValue={inputValue}
      onInputChange={(_event, next) => {
        setInputValue(next)
        setShowUnfinished(false)
      }}
      onChange={(_event, option) => {
        if (option?.id !== null) onChange(option)
        else if (option.action === 'add') onAdd(option.name)
        else nameOption?.onPick({ id: null, name: option.name })
      }}
      // A picked name is an option too, because Autocomplete expects its value to be one
      options={selected?.id === null ? [...loaded, selected] : loaded}
      loading={items.status === 'loading'}
      autoHighlight
      // The typed name stays, for the user to finish
      clearOnBlur={false}
      onBlur={handleBlur}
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
          inputRef={inputRef}
          onInvalid={() => setShowUnfinished(true)}
          error={items.status === 'error' || showProblem}
          helperText={
            showProblem ? (
              <UnfinishedName
                actions={[
                  { label: addLabel, run: () => onAdd(typed) },
                  ...(nameOption
                    ? [
                        {
                          label: nameOption.label,
                          run: () => nameOption.onPick({ id: null, name: typed }),
                        },
                      ]
                    : []),
                ]}
              />
            ) : items.status === 'error' ? (
              loadErrorText
            ) : (
              helperText
            )
          }
          placeholder="בחירה מהרשימה או שם חדש"
        />
      )}
      noOptionsText="הרשימה ריקה. אפשר להקליד שם חדש."
    />
  )
}

interface UnfinishedNameProps {
  actions: { label: string; run: () => void }[]
}

// What to do with a name that is not in the list
function UnfinishedName({ actions }: UnfinishedNameProps) {
  return (
    <>
      השם עוד לא נבחר:{' '}
      {actions.map(({ label, run }, index) => (
        <span key={label}>
          {index > 0 && ' או '}
          <Link
            component="button"
            type="button"
            variant="caption"
            onClick={run}
            sx={{ fontWeight: 700 }}
          >
            {label}
          </Link>
        </span>
      ))}
    </>
  )
}
