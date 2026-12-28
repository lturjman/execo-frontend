'use client'

import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { updateList } from '@/lib/store/slices/lists'

export default function ListUpdate ({ groupId, list, onDone }) {
  const dispatch = useDispatch()
  const [title, setTitle] = useState(list.title)

  async function handleUpdateList (e) {
    e.preventDefault()
    if (!title.trim()) {
      onDone()
      return
    }
    await dispatch(
      updateList({
        groupId,
        list: { _id: list._id, title: title.trim() }
      })
    )
    onDone()
  }

  return (
    <form
      onSubmit={handleUpdateList}
      onClick={(e) => e.stopPropagation()}
      className='flex items-center gap-2 grow min-w-0'
    >
      <input
        type='text'
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={handleUpdateList}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onDone()
          }
        }}
        autoFocus
        className='grow min-w-0 px-3 py-1.5 text-base font-bold rounded-lg border border-purple-200 dark:border-purple-500/50 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-400 dark:focus:ring-purple-500/60'
      />
    </form>
  )
}
