'use client'

import { TrashIcon } from '@heroicons/react/24/solid'
import { useDispatch, useSelector } from 'react-redux'
import { deleteItem } from '@/lib/store/slices/lists'

export default function ItemRemove ({ groupId, listId, itemId, visible }) {
  const dispatch = useDispatch()
  const loading = useSelector((state) => state.lists.loading)

  function handleDeleteItem (e) {
    e.stopPropagation()
    if (loading) return
    dispatch(deleteItem({ groupId, listId, itemId }))
  }

  return (
    <div
      className={`flex items-center transition-opacity shrink-0 ${
        visible
          ? 'opacity-100'
          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-events-none group-hover:pointer-events-auto'
      }`}
    >
      <button
        type='button'
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleDeleteItem}
        disabled={loading}
        title='Supprimer cet élément'
        aria-label='Supprimer cet élément'
        className='p-1.5 rounded-lg cursor-pointer text-red-400 hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors disabled:opacity-30'
      >
        <TrashIcon className='size-4' />
      </button>
    </div>
  )
}
