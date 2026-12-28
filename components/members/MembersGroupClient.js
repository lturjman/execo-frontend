'use client'

import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DebtsList from '@/components/debts/List'
import ExpensesList from '@/components/expenses/List'
import Button from '../Button'
import { UserPlusIcon } from '@heroicons/react/24/solid'
import { fetchMembers } from '@/lib/store/slices/members'

export default function MembersGroupClient ({ groupId }) {
  const dispatch = useDispatch()
  const members = useSelector((state) => state.members.items)
  const membersLoading = useSelector((state) => state.members.loading)

  useEffect(() => {
    dispatch(fetchMembers({ groupId }))
  }, [dispatch, groupId])

  if (members.length === 0) {
    return (
      <div className='bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6 text-center'>
        {membersLoading
          ? (
            <p className='text-zinc-500 dark:text-zinc-400 italic'>
              Chargement des membres…
            </p>
            )
          : (
            <>
              <p className='text-zinc-700 dark:text-zinc-200'>
                Il n’y a pas encore de membre dans ce groupe.
              </p>
              <Button
                href={`/groups/${groupId}/members`}
                className='gap-2 max-w-xl mx-auto mt-6'
              >
                <UserPlusIcon className='size-5 text-white' /> Ajouter un membre
              </Button>
            </>
            )}
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <DebtsList />
      <ExpensesList />
    </div>
  )
}
