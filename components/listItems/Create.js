'use client'

import { PlusIcon } from '@heroicons/react/24/solid'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addItem } from '@/lib/store/slices/lists'

export default function ItemCreate ({ groupId, listId, colors }) {
  const dispatch = useDispatch()
  const [text, setText] = useState('')

  async function handleAddItem (e) {
    e.preventDefault()
    if (!text.trim() || !listId) return
    const value = text.trim()
    await dispatch(addItem({ groupId, listId, text: value }))
    setText('')
  }

  return (
    <form
      onSubmit={handleAddItem}
      className='flex items-center gap-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-purple-400 dark:focus-within:ring-purple-500/40 focus-within:border-purple-300 dark:focus-within:border-purple-500/60 transition-shadow'
    >
      <div className='pl-2.5 shrink-0 text-purple-500 dark:text-purple-400'>
        <PlusIcon className='size-5' />
      </div>
      <input
        type='text'
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='Ajouter un élément (Entrée pour valider)...'
        className='grow min-w-0 py-1.5 px-1 text-sm bg-transparent text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400 focus:outline-none'
      />
      <button
        type='submit'
        disabled={!text.trim()}
        className='shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
      >
        Ajouter
      </button>
    </form>
  )
}
