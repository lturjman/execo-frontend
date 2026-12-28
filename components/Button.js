import { twMerge } from 'tailwind-merge'
import Link from 'next/link'
import { ArrowPathIcon } from '@heroicons/react/24/solid'

export default function Button ({
  children,
  onClick,
  rounded,
  className,
  href,
  type,
  disabled,
  loading
}) {
  function getClassName () {
    return twMerge(
      'top-4 left-4 rounded-full size-8 flex items-center justify-center bg-purple-400 hover:bg-purple-500 active:bg-purple-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 text-white font-semibold py-2 cursor-pointer',
      rounded ? 'size-8' : 'w-full',
      className
    )
  }

  if (href) {
    return (
      <Link href={href} className={getClassName()}>
        {children}
      </Link>
    )
  }

  const isLoading = Boolean(loading)

  return (
    <button
      type={type}
      onClick={onClick}
      className={getClassName()}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading && <ArrowPathIcon className='w-4 h-4 animate-spin mr-2' />}
      {children}
    </button>
  )
}
