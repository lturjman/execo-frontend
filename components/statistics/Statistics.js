'use client'

import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChartPieIcon,
  ChevronDownIcon
} from '@heroicons/react/24/solid'

import { fetchExpenses } from '@/lib/store/slices/expenses'
import { amountToCurrency } from '@/utils/amountToCurrency'
import { EXPENSE_CATEGORIES } from '@/utils/expenseCategories'
import {
  buildCategoryStats,
  buildMonthlyBuckets,
  monthLabel
} from '@/utils/expenseStats'

const SIZE = 240
const R = 88
const STROKE = 28
const GAP = 2

function formatPercent (value) {
  return `${value.toFixed(value >= 10 ? 0 : 1).replace('.', ',')} %`
}

export default function Statistics ({ groupId }) {
  const dispatch = useDispatch()
  const allExpenses = useSelector((state) => state.expenses.items)
  const expenses = useMemo(
    () => allExpenses.filter((expense) => expense.kind !== 'refund'),
    [allExpenses]
  )
  const [view, setView] = useState('total')
  const [selectedMonth, setSelectedMonth] = useState(null)
  const [activeLabel, setActiveLabel] = useState(null)

  useEffect(() => {
    if (groupId) {
      dispatch(fetchExpenses({ groupId }))
    }
  }, [dispatch, groupId])

  const months = useMemo(() => buildMonthlyBuckets(expenses), [expenses])

  useEffect(() => {
    if (months.length === 0) return
    if (!selectedMonth || !months.some((month) => month.key === selectedMonth)) {
      setSelectedMonth(months[0].key)
      setActiveLabel(null)
    }
  }, [months, selectedMonth])

  const monthBuckets = useMemo(() => {
    const bucket = months.find((month) => month.key === selectedMonth)
    return bucket ? bucket.expenses : []
  }, [months, selectedMonth])

  const activeExpenses = view === 'total' ? expenses : monthBuckets

  const stats = useMemo(
    () => buildCategoryStats(activeExpenses, EXPENSE_CATEGORIES),
    [activeExpenses]
  )

  const total = useMemo(
    () => stats.reduce((sum, item) => sum + item.amount, 0),
    [stats]
  )

  const previousMonth = useMemo(() => {
    if (view !== 'month' || !selectedMonth) return null
    const index = months.findIndex((month) => month.key === selectedMonth)
    return index !== -1 ? months[index + 1] || null : null
  }, [view, selectedMonth, months])

  const evolution =
    previousMonth && previousMonth.total > 0
      ? ((total - previousMonth.total) / previousMonth.total) * 100
      : null

  const arcs = useMemo(() => {
    const circumference = 2 * Math.PI * R
    const gap = stats.length > 1 ? GAP : 0
    let cumulative = 0

    return stats.map((item) => {
      const fraction = total > 0 ? item.amount / total : 0
      const startAngle = cumulative
      const length = circumference * fraction
      cumulative += fraction * 360

      return {
        ...item,
        startAngle,
        dash: length > 0 ? Math.max(length - gap, 0.5) : 0,
        gapLength: length > 0 ? circumference - Math.max(length - gap, 0.5) : circumference,
        circumference
      }
    })
  }, [stats, total])

  const activeStat = activeLabel
    ? stats.find((item) => item.label === activeLabel)
    : null

  function selectView (nextView) {
    setView(nextView)
    setActiveLabel(null)
  }

  return (
    <div className='w-full max-w-3xl mx-auto space-y-4'>
      <div className='bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-200/80 dark:border-zinc-700 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3'>
        <div className='flex rounded-xl bg-zinc-100 dark:bg-zinc-700 p-1 sm:w-64 shrink-0'>
          <button
            type='button'
            onClick={() => selectView('total')}
            aria-pressed={view === 'total'}
            className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition cursor-pointer ${
              view === 'total'
                ? 'bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-300 hover:text-zinc-800 dark:hover:text-white'
            }`}
          >
            Total
          </button>
          <button
            type='button'
            onClick={() => selectView('month')}
            aria-pressed={view === 'month'}
            className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition cursor-pointer ${
              view === 'month'
                ? 'bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-300 hover:text-zinc-800 dark:hover:text-white'
            }`}
          >
            Par mois
          </button>
        </div>

        {view === 'month' && months.length > 0 && (
          <div className='relative grow'>
            <label htmlFor='month-select' className='sr-only'>
              Choisir le mois à afficher
            </label>
            <select
              id='month-select'
              value={selectedMonth || ''}
              onChange={(e) => {
                setSelectedMonth(e.target.value)
                setActiveLabel(null)
              }}
              className='w-full appearance-none rounded-xl bg-zinc-50 dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 py-2 pl-3.5 pr-10 text-sm font-medium text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer'
            >
              {months.map((month) => (
                <option key={month.key} value={month.key}>
                  {monthLabel(month.key)} — {amountToCurrency(month.total)}
                </option>
              ))}
            </select>
            <ChevronDownIcon className='pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-300' />
          </div>
        )}
      </div>

      {expenses.length === 0
        ? (
          <div className='bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-200/80 dark:border-zinc-700 px-6 py-12 text-center'>
            <div className='mx-auto mb-4 size-14 rounded-2xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center'>
              <ChartPieIcon className='size-7 text-purple-500' />
            </div>
            <p className='text-base font-semibold text-zinc-800 dark:text-zinc-100'>
              Aucune dépense à analyser
            </p>
            <p className='mt-1 text-sm text-zinc-500 dark:text-zinc-400'>
              Ajoutez une première dépense pour voir la répartition par catégorie.
            </p>
          </div>
          )
        : (
          <>
            {evolution !== null && previousMonth && (
              <div className='flex justify-center'>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  evolution > 0
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300'
                    : evolution < 0
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
                >
                  {evolution !== 0 && (
                    evolution > 0
                      ? <ArrowUpIcon className='size-3.5' />
                      : <ArrowDownIcon className='size-3.5' />
                  )}
                  <span>
                    {formatPercent(Math.abs(evolution))} par rapport à {monthLabel(previousMonth.key)}
                  </span>
                </div>
              </div>
            )}

            {activeExpenses.length === 0
              ? (
                <div className='bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-200/80 dark:border-zinc-700 px-6 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400'>
                  Aucune dépense sur cette période.
                </div>
                )
              : (
                <div className='bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-200/80 dark:border-zinc-700 p-4 sm:p-6'>
                  <div className='flex flex-wrap items-baseline justify-between gap-2 mb-4'>
                    <h2 className='text-sm font-semibold text-zinc-800 dark:text-zinc-100'>
                      Répartition par catégorie
                    </h2>
                    <span className='text-xs text-zinc-500 dark:text-zinc-400'>
                      {view === 'total' ? 'Toutes les dépenses' : monthLabel(selectedMonth)}
                      <span className='hidden sm:inline'>
                        {' · '}Survolez une catégorie pour voir le détail
                      </span>
                    </span>
                  </div>

                  <div className='grid md:grid-cols-[240px_minmax(0,1fr)] gap-6 items-center'>
                    <div className='relative mx-auto' style={{ width: SIZE, height: SIZE }}>
                      <svg
                        width={SIZE}
                        height={SIZE}
                        viewBox={`0 0 ${SIZE} ${SIZE}`}
                        className='overflow-visible'
                        onMouseLeave={() => setActiveLabel(null)}
                      >
                        <circle
                          cx={SIZE / 2}
                          cy={SIZE / 2}
                          r={R}
                          fill='none'
                          className='stroke-zinc-100 dark:stroke-zinc-700'
                          strokeWidth={STROKE}
                        />
                        {arcs.map((arc) => {
                          const isActive = activeLabel === arc.label
                          return (
                            <circle
                              key={arc.label}
                              cx={SIZE / 2}
                              cy={SIZE / 2}
                              r={R}
                              fill='none'
                              stroke={arc.color}
                              strokeWidth={isActive ? STROKE + 6 : STROKE}
                              strokeDasharray={`${arc.dash} ${arc.gapLength}`}
                              transform={`rotate(${arc.startAngle - 90} ${SIZE / 2} ${SIZE / 2})`}
                              onMouseEnter={() => setActiveLabel(arc.label)}
                              onClick={() =>
                                setActiveLabel((current) =>
                                  current === arc.label ? null : arc.label
                                )}
                              style={{
                                cursor: 'pointer',
                                opacity: activeLabel && !isActive ? 0.3 : 1,
                                transition: 'opacity 0.2s ease, stroke-width 0.2s ease'
                              }}
                            />
                          )
                        })}
                      </svg>
                      <div className='absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-10 text-center'>
                        {activeStat
                          ? (
                            <>
                              <span className='text-xs text-zinc-500 dark:text-zinc-400 max-w-full truncate'>
                                {activeStat.label}
                              </span>
                              <span className='text-xl font-bold text-zinc-900 dark:text-white tabular-nums mt-0.5'>
                                {amountToCurrency(activeStat.amount)}
                              </span>
                              <span
                                className='text-xs font-semibold mt-0.5'
                                style={{ color: activeStat.color }}
                              >
                                {formatPercent(activeStat.percent)}
                              </span>
                            </>
                            )
                          : (
                            <>
                              <span className='text-xs text-zinc-500 dark:text-zinc-400'>
                                Total
                              </span>
                              <span className='text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tabular-nums mt-1 break-all'>
                                {amountToCurrency(total)}
                              </span>
                            </>
                            )}
                      </div>
                    </div>

                    <ul className='space-y-1.5 max-h-96 overflow-y-auto pr-1'>
                      {stats.map((item) => {
                        const isActive = activeLabel === item.label
                        return (
                          <li
                            key={item.label}
                            onMouseEnter={() => setActiveLabel(item.label)}
                            onMouseLeave={() => setActiveLabel(null)}
                            onClick={() =>
                              setActiveLabel((current) =>
                                current === item.label ? null : item.label
                              )}
                            className={`rounded-xl px-2.5 py-2 cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-zinc-100 dark:bg-zinc-700/60'
                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-700/30'
                        }`}
                          >
                            <div className='flex items-center gap-2.5'>
                              <span
                                className='size-2.5 rounded-full shrink-0'
                                style={{ backgroundColor: item.color }}
                              />
                              <span
                                className='min-w-0 flex-1 truncate text-sm font-medium text-zinc-700 dark:text-zinc-200'
                                title={item.label}
                              >
                                {item.label}
                              </span>
                              <span className='w-14 shrink-0 text-right text-xs text-zinc-500 dark:text-zinc-400 tabular-nums'>
                                {formatPercent(item.percent)}
                              </span>
                              <span className='w-24 shrink-0 text-right text-sm font-semibold text-zinc-800 dark:text-zinc-100 tabular-nums'>
                                {amountToCurrency(item.amount)}
                              </span>
                            </div>
                            <div className='mt-1.5 ml-5 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-700 overflow-hidden'>
                              <div
                                className='h-full rounded-full transition-all duration-300'
                                style={{
                                  width: `${item.percent}%`,
                                  backgroundColor: item.color
                                }}
                              />
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
                )}
          </>
          )}
    </div>
  )
}
