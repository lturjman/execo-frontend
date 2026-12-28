"use client";

import {
  ListBulletIcon,
  PlusIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";

export default function EmptyListState({ onCreate }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-900/30 px-6 py-10 text-center">
      <div className="mx-auto mb-4 size-14 rounded-2xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
        <ListBulletIcon className="size-7 text-purple-600 dark:text-purple-300" />
      </div>
      <p className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
        Aucune liste pour le moment
      </p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
        Crée une liste pour suivre les courses, les tâches ou ce qu’il reste à
        faire dans le groupe.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-xl bg-purple-600 text-white cursor-pointer hover:bg-purple-700 transition-colors shadow-sm"
      >
        <PlusIcon className="size-4" />
        Créer ma première liste
      </button>
    </div>
  );
}
