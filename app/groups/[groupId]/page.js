import { Suspense } from 'react'
import Button from '@/components/Button'

import { ArrowLeftIcon } from '@heroicons/react/24/solid'

import Parameters from '@/components/groups/CardParameters'
import GroupDashboard from '@/components/groups/GroupDashboard'

export default async function GroupPage ({ params }) {
  const { groupId } = await params

  return (
    <div className='p-4 bg-zinc-100 w-full min-h-screen dark:bg-zinc-500'>
      <div className='max-w-5xl mx-auto mt-10 md:mt-0 space-y-6'>
        <div className='relative bg-white dark:bg-zinc-800 rounded-2xl shadow-lg overflow-hidden'>
          <Button href='/groups' rounded='true' className='absolute z-10'>
            <ArrowLeftIcon className='size-5 text-white' />
          </Button>

          <Parameters />
        </div>

        <Suspense>
          <GroupDashboard groupId={groupId} />
        </Suspense>
      </div>
    </div>
  )
}
