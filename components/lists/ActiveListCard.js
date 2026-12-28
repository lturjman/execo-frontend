'use client'

import { useState } from 'react'
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid'
import { useDispatch, useSelector } from 'react-redux'
import { deleteList } from '@/lib/store/slices/lists'
import ValidationModal from '@/components/ValidationModal'
import ListUpdate from './Update'
import ItemList from '@/components/listItems/ItemList'

export default function ActiveListCard ({
  groupId,
  list,
  colors,
  editingListId,
  onStartEditList,
  onCancelEditList,
  onListDeleted,
  listEndRef,
  editingItemId,
  editItemText,
  onEditItemTextChange,
  onStartEditItem,
  onCancelEditItem
}) {
  const dispatch = useDispatch()
  const loading = useSelector((state) => state.lists.loading)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const totalCount = list.items?.length || 0
  const checkedCount = list.items?.filter((i) => i.checked).length || 0
  const remainingCount = totalCount - checkedCount

  function handleDeleteList () {
    dispatch(deleteList({ groupId, listId: list._id }))
    setShowDeleteModal(false)
    onListDeleted(list)
  }

  return (
    <div className={`relative border rounded-2xl p-4 sm:p-5 ${colors.card} shadow-sm`}>
      <div className='flex items-start justify-between gap-3 mb-4'>
        <div className='min-w-0 flex-1'>
          {editingListId === list._id
            ? <ListUpdate groupId={groupId} list={list} onDone={onCancelEditList} />
            : (
              <div>
                <button
                  type='button'
                  onClick={() => onStartEditList(list)}
                  className='group inline-flex items-center gap-2 text-left max-w-full'
                  title='Modifier le nom de la liste'
                >
                  <h3 className='text-lg font-bold text-zinc-900 dark:text-zinc-100 truncate'>
                    {list.title}
                  </h3>
                  <PencilSquareIcon className='size-4 text-zinc-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors shrink-0' />
                </button>
                <p className='mt-1 text-xs text-zinc-500 dark:text-zinc-400'>
                  {totalCount === 0
                    ? 'Ajoute ton premier élément'
                    : remainingCount === 0
                      ? 'Tout est fait'
                      : `${remainingCount} élément${remainingCount > 1 ? 's' : ''} restant${remainingCount > 1 ? 's' : ''}`}
                </p>
              </div>
              )}
        </div>

        <div className='flex items-center gap-2 shrink-0'>
          <span className={`hidden sm:inline-flex text-xs font-medium px-2.5 py-1 rounded-full ${colors.soft}`}>
            {checkedCount}/{totalCount}
          </span>
          <button
            type='button'
            onClick={() => setShowDeleteModal(true)}
            className='inline-flex items-center justify-center size-9 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 cursor-pointer transition-colors'
            title='Supprimer la liste'
            aria-label='Supprimer la liste'
          >
            <TrashIcon className='size-4 text-red-500 dark:text-red-400' />
          </button>
        </div>
      </div>

      <ItemList
        groupId={groupId}
        listId={list._id}
        items={list.items}
        colors={colors}
        listEndRef={listEndRef}
        editingItemId={editingItemId}
        editItemText={editItemText}
        onEditItemTextChange={onEditItemTextChange}
        onStartEditItem={onStartEditItem}
        onCancelEditItem={onCancelEditItem}
      />

      <ValidationModal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteList}
        loading={loading}
        title='Supprimer cette liste ?'
        description='Cette action est irréversible. Tous les éléments de la liste seront supprimés.'
      />
    </div>
  )
}
