'use client'

import { Fragment, useState } from 'react'
import { ArrowsPointingOutIcon, CheckCircleIcon } from '@heroicons/react/24/solid'
import { useDispatch } from 'react-redux'
import { DragDropProvider } from '@dnd-kit/react'
import { useSortable, isSortable } from '@dnd-kit/react/sortable'
import { PointerSensor, PointerActivationConstraints } from '@dnd-kit/dom'
import { reorderItems } from '@/lib/store/slices/lists'
import ItemCreate from './Create'
import ItemUpdate from './Update'
import ItemRemove from './Remove'

function SortableItemRow ({
  groupId,
  listId,
  item,
  index,
  colors,
  editingItemId,
  editItemText,
  onEditItemTextChange,
  onStartEditItem,
  onCancelEditItem,
  selectedItemId,
  onToggleSelected
}) {
  const status = item.checked ? 'checked' : 'unchecked'
  const { ref, handleRef, isDragging, isDropTarget } = useSortable({
    id: item._id,
    index,
    type: status,
    accept: status,
    transition: {
      duration: 200,
      easing: 'ease',
      idle: true
    }
  })

  const isSelected = selectedItemId === item._id || editingItemId === item._id

  return (
    <div
      ref={ref}
      onClick={() => {
        if (isDragging) return
        onToggleSelected(item._id)
      }}
      className={`group flex items-center gap-2 rounded-xl px-2.5 py-2 transition-all border ${
        isSelected
          ? 'bg-white/80 dark:bg-zinc-700/60 border-purple-200 dark:border-purple-500/50 shadow-sm'
          : 'bg-white/40 dark:bg-zinc-900/50 border-transparent dark:border-zinc-700/50 hover:border-zinc-200 dark:hover:border-zinc-600 hover:bg-white/70 dark:hover:bg-zinc-900/80'
      } ${isDropTarget ? 'ring-2 ring-purple-400 ring-offset-1 ring-offset-transparent' : ''} ${
        isDragging ? 'opacity-40 scale-[0.99]' : ''
      }`}
    >
      <button
        type='button'
        ref={handleRef}
        onClick={(event) => event.stopPropagation()}
        title='Glisser pour réorganiser'
        aria-label='Glisser pour réorganiser'
        className='shrink-0 cursor-grab active:cursor-grabbing text-zinc-300 dark:text-zinc-500 hover:text-zinc-500 dark:hover:text-zinc-200 transition-colors touch-none'
      >
        <ArrowsPointingOutIcon className='size-4' />
      </button>
      <ItemUpdate
        groupId={groupId}
        listId={listId}
        item={item}
        isEditing={editingItemId === item._id}
        editText={editItemText}
        onEditTextChange={onEditItemTextChange}
        onStartEdit={(item) => {
          onToggleSelected(null)
          onStartEditItem(item)
        }}
        onCancelEdit={onCancelEditItem}
        colors={colors}
      />
      <ItemRemove
        groupId={groupId}
        listId={listId}
        itemId={item._id}
        visible={isSelected}
      />
    </div>
  )
}

export default function ItemList ({
  groupId,
  listId,
  items,
  colors,
  listEndRef,
  editingItemId,
  editItemText,
  onEditItemTextChange,
  onStartEditItem,
  onCancelEditItem
}) {
  const dispatch = useDispatch()
  const [selectedItemId, setSelectedItemId] = useState(null)
  const totalCount = items.length
  const checkedCount = items.filter((i) => i.checked).length
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0
  const sortedItems = [...items].sort(
    (a, b) => Number(a.checked) - Number(b.checked)
  )
  const remainingCount = totalCount - checkedCount

  function toggleSelected (itemId) {
    setSelectedItemId((current) => (current === itemId ? null : itemId))
  }

  function handleDragEnd (event) {
    if (event.canceled) return
    const { source } = event.operation
    if (!isSortable(source)) return

    const { initialIndex, index } = source
    if (initialIndex === index) return

    const reordered = [...sortedItems]
    const [moved] = reordered.splice(initialIndex, 1)
    reordered.splice(index, 0, moved)

    dispatch(
      reorderItems({
        groupId,
        listId,
        itemIds: reordered.map((item) => item._id)
      })
    )
  }

  return (
    <>
      <div className='mb-4 rounded-xl bg-white/60 dark:bg-zinc-900/50 border border-white/70 dark:border-zinc-700/60 p-3'>
        <div className='flex items-center justify-between gap-3 mb-2'>
          <p className='text-xs font-medium text-zinc-600 dark:text-zinc-300'>
            Progression
          </p>
          <p className='text-xs text-zinc-500 dark:text-zinc-400'>
            {totalCount === 0
              ? '0 élément'
              : `${checkedCount}/${totalCount} terminé${checkedCount > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className='w-full h-2 rounded-full bg-zinc-200/80 dark:bg-zinc-700 overflow-hidden'>
          <div
            className={`h-full rounded-full transition-all duration-300 ${colors.progress}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        {totalCount > 0 && (
          <p className='mt-2 text-[11px] text-zinc-500 dark:text-zinc-400'>
            {remainingCount === 0
              ? 'Belle équipe, tout est coché.'
              : `${remainingCount} à faire · glisse un élément pour le réorganiser`}
          </p>
        )}
      </div>

      <div
        className={`flex flex-col gap-2 mb-4 ${items.length > 10 ? 'max-h-[26rem] overflow-y-auto pr-1' : ''}`}
      >
        {items.length === 0 && (
          <div className='rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-6 text-center'>
            <p className='text-sm font-medium text-zinc-600 dark:text-zinc-300'>
              Cette liste est vide
            </p>
            <p className='text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
              Ajoute un élément ci-dessous pour commencer.
            </p>
          </div>
        )}
        <DragDropProvider
          sensors={(defaults) => [
            ...defaults.filter((sensor) => sensor !== PointerSensor),
            PointerSensor.configure({
              activationConstraints (event) {
                if (event.pointerType === 'touch') {
                  return [
                    new PointerActivationConstraints.Delay({
                      value: 250,
                      tolerance: 10
                    })
                  ]
                }
                return [new PointerActivationConstraints.Distance({ value: 5 })]
              }
            })
          ]}
          onDragEnd={handleDragEnd}
        >
          {sortedItems.map((item, index) => (
            <Fragment key={item._id}>
              {item.checked && index > 0 && !sortedItems[index - 1].checked && (
                <div className='flex items-center gap-2 pt-1'>
                  <div className='h-px grow bg-zinc-200 dark:bg-zinc-700' />
                  <span className='inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-400'>
                    <CheckCircleIcon className='size-3.5' />
                    Terminés
                  </span>
                  <div className='h-px grow bg-zinc-200 dark:bg-zinc-700' />
                </div>
              )}
              <SortableItemRow
                groupId={groupId}
                listId={listId}
                item={item}
                index={index}
                colors={colors}
                editingItemId={editingItemId}
                editItemText={editItemText}
                onEditItemTextChange={onEditItemTextChange}
                onStartEditItem={onStartEditItem}
                onCancelEditItem={onCancelEditItem}
                selectedItemId={selectedItemId}
                onToggleSelected={toggleSelected}
              />
            </Fragment>
          ))}
        </DragDropProvider>
        <div ref={listEndRef} />
      </div>

      <ItemCreate groupId={groupId} listId={listId} colors={colors} />
    </>
  )
}
