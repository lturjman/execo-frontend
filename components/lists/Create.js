'use client'

import { useState } from 'react'
import { ArrowPathIcon } from '@heroicons/react/24/solid'
import { useDispatch } from 'react-redux'
import { createList } from '@/lib/store/slices/lists'

export default function ListCreate ({ groupId, currentMember, onCreated, onCancel }) {
  const dispatch = useDispatch()
  const [title, setTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleCreateList (e) {
    e.preventDefault()
    if (!title.trim() || !currentMember || isSubmitting) return
    setIsSubmitting(true)
    try {
      const action = await dispatch(
        createList({
          groupId,
          list: { title: title.trim(), member: currentMember._id }
        })
      )
      if (action.payload?._id) {
        onCreated(action.payload)
        setTitle('')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleCreateList}
      className='mb-4 rounded-xl border border-purple-200 dark:border-purple-800/60 bg-purple-50/70 dark:bg-purple-950/30 p-3'
    >
      <label className='block text-xs font-medium text-purple-700 dark:text-purple-300 mb-2'>
        Nouvelle liste
      </label>
      <div className='flex flex-col sm:flex-row sm:items-center gap-2'>
        <input
          type='text'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Ex : Courses, À faire, Week-end...'
          autoFocus
          className='w-full grow h-10 px-4 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-400 dark:focus:ring-purple-500/60 dark:focus:border-purple-500'
        />
        <div className='flex items-center gap-2 w-full sm:w-auto sm:shrink-0'>
          {onCancel && (
            <button
              type='button'
              onClick={onCancel}
              className='flex-1 sm:flex-none sm:w-28 inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer'
            >
              Annuler
            </button>
          )}
          <button
            type='submit'
            disabled={!title.trim() || isSubmitting}
            aria-busy={isSubmitting}
            className='flex-1 sm:flex-none sm:w-28 inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-lg border border-purple-600 bg-purple-600 text-white hover:bg-purple-700 hover:border-purple-700 disabled:bg-zinc-300 disabled:border-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800 dark:disabled:border-zinc-700 dark:disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors cursor-pointer'
          >
            {isSubmitting && <ArrowPathIcon className='size-4 animate-spin shrink-0' />}
            Créer
          </button>
        </div>
      </div>
    </form>
  )
}
