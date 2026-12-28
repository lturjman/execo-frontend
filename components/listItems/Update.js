'use client'

import { CheckIcon } from '@heroicons/react/24/solid'
import { useDispatch } from 'react-redux'
import { updateItem } from '@/lib/store/slices/lists'

export default function ItemUpdate ({
  groupId,
  listId,
  item,
  isEditing,
  editText,
  onEditTextChange,
  onStartEdit,
  onCancelEdit,
  colors
}) {
  const dispatch = useDispatch()

  function handleToggle (e) {
    e.stopPropagation()
    dispatch(
      updateItem({
        groupId,
        listId,
        item: { _id: item._id, checked: !item.checked }
      })
    )
  }

  async function handleUpdateItem (e) {
    if (e) e.preventDefault()
    if (!editText.trim()) {
      onCancelEdit()
      return
    }
    await dispatch(
      updateItem({
        groupId,
        listId,
        item: { _id: item._id, text: editText.trim() }
      })
    )
    onCancelEdit()
  }

  if (isEditing) {
    return (
      <form
        onSubmit={handleUpdateItem}
        onClick={(e) => e.stopPropagation()}
        className='flex items-center gap-2 grow min-w-0'
      >
        <input
          type='text'
          value={editText}
          onChange={(e) => onEditTextChange(e.target.value)}
          onBlur={handleUpdateItem}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              onCancelEdit()
            }
          }}
          autoFocus
          className='grow min-w-0 px-2.5 py-1.5 text-sm rounded-lg border border-purple-200 dark:border-purple-500/60 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-400 dark:focus:ring-purple-500/50'
        />
      </form>
    )
  }

  return (
    <>
      <button
        type='button'
        onClick={handleToggle}
        aria-label={item.checked ? 'Décocher' : 'Cocher'}
        aria-pressed={item.checked}
        className={`shrink-0 size-6 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all ${
          item.checked
            ? `${colors.check} border-current bg-current/10`
            : 'border-zinc-300 dark:border-zinc-500 hover:border-purple-400 dark:hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 bg-white dark:bg-zinc-900'
        }`}
      >
        {item.checked && <CheckIcon className='size-3.5 stroke-[3]' />}
      </button>

      <span
        onClick={(e) => {
          e.stopPropagation()
          onStartEdit(item)
        }}
        title='Cliquer pour modifier'
        className={`grow text-sm leading-6 break-words cursor-text ${
          item.checked
            ? 'line-through text-zinc-400 dark:text-zinc-400'
            : 'text-zinc-800 dark:text-zinc-100'
        }`}
      >
        {item.text}
      </span>
    </>
  )
}
