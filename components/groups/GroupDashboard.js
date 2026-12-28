'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  CurrencyEuroIcon,
  NewspaperIcon,
  ListBulletIcon,
  ChartPieIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/solid'

import MembersGroupClient from '@/components/members/MembersGroupClient'
import Notes from '@/components/notes/Notes'
import Lists from '@/components/lists/Lists'
import Statistics from '@/components/statistics/Statistics'
import Agenda from '@/components/agenda/Agenda'

const TABS = [
  { key: 'expenses', label: 'Dépenses', icon: CurrencyEuroIcon },
  { key: 'notes', label: 'Post-it', icon: NewspaperIcon },
  { key: 'lists', label: 'Listes', icon: ListBulletIcon },
  { key: 'statistics', label: 'Statistiques', shortLabel: 'Stats', icon: ChartPieIcon },
  { key: 'agenda', label: 'Agenda', icon: CalendarDaysIcon }
]

export default function GroupDashboard ({ groupId }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const tabParam = searchParams.get('tab')
  const activeTab = TABS.some((tab) => tab.key === tabParam) ? tabParam : 'expenses'

  function selectTab (tabKey) {
    if (tabKey === activeTab) return
    const params = new URLSearchParams(searchParams.toString())
    if (tabKey === 'expenses') {
      params.delete('tab')
    } else {
      params.set('tab', tabKey)
    }
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <div className='space-y-4 md:space-y-6'>
      <nav
        aria-label='Catégories du groupe'
        className='bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-2'
      >
        <div
          role='tablist'
          className='grid grid-cols-5 gap-1 sm:gap-2'
        >
          {TABS.map(({ key, label, shortLabel, icon: Icon }) => {
            const isActive = activeTab === key
            return (
              <button
                key={key}
                id={`tab-${key}`}
                type='button'
                role='tab'
                aria-selected={isActive}
                aria-controls={`panel-${key}`}
                onClick={() => selectTab(key)}
                className={`flex flex-col sm:flex-row min-w-0 items-center justify-center gap-1 sm:gap-2 rounded-xl px-1 py-2 sm:px-3 sm:py-2.5 text-[11px] sm:text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-purple-400 text-white shadow'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                <Icon
                  className={`size-5 shrink-0 ${
                    isActive ? 'text-white' : 'text-purple-400'
                  }`}
                />
                <span className='leading-tight whitespace-nowrap'>
                  {shortLabel
                    ? (
                      <>
                        <span className='sm:hidden'>{shortLabel}</span>
                        <span className='hidden sm:inline'>{label}</span>
                      </>
                      )
                    : label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <div
        key={activeTab}
        role='tabpanel'
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className='animate-[fadeIn_0.2s_ease-out]'
      >
        {activeTab === 'expenses' && <MembersGroupClient groupId={groupId} />}
        {activeTab === 'notes' && <Notes groupId={groupId} />}
        {activeTab === 'lists' && <Lists groupId={groupId} />}
        {activeTab === 'statistics' && <Statistics groupId={groupId} />}
        {activeTab === 'agenda' && <Agenda groupId={groupId} />}
      </div>
    </div>
  )
}
