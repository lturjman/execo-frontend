'use client'

import { PlusIcon } from '@heroicons/react/24/solid'

export default function ListTabs ({
  lists,
  activeListId,
  onSelect,
  onToggleCreate,
  colors
}) {
  return (
    <div className='flex gap-2 overflow-x-auto no-scrollbar pb-1 w-full'>
      {lists.map((list) => {
        const isActive = activeListId === list._id
        const total = list.items?.length || 0
        const done = list.items?.filter((i) => i.checked).length || 0

        return (
          <button
            key={list._id}
            type='button'
            onClick={() => onSelect(list._id)}
            className={`group flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm transition-all cursor-pointer shrink-0 ${
              isActive ? colors.tabActive : colors.tab
            }`}
            aria-pressed={isActive}
          >
            <span className='font-medium truncate max-w-40'>{list.title}</span>
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-full leading-none ${
                isActive
                  ? 'bg-white/20 text-white dark:bg-black/25'
                  : 'bg-zinc-100 dark:bg-zinc-700/80 text-zinc-500 dark:text-zinc-300'
              }`}
            >
              {done}/{total}
            </span>
          </button>
        )
      })}

      <button
        type='button'
        onClick={onToggleCreate}
        className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-600 text-zinc-500 dark:text-zinc-400 hover:border-purple-400 hover:text-purple-600 dark:hover:border-purple-500 dark:hover:text-purple-300 dark:hover:bg-purple-950/30 cursor-pointer transition-colors shrink-0 text-sm'
        title='Nouvelle liste'
      >
        <PlusIcon className='size-4' />
        <span className='hidden sm:inline'>Nouvelle liste</span>
      </button>
    </div>
  )
}
