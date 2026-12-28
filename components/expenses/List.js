"use client";

import { ChevronDownIcon, PencilIcon } from "@heroicons/react/24/solid";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { amountToCurrency } from "@/utils/amountToCurrency";
import { formatDate } from "@/utils/dateHelpers";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useRouter } from "next/navigation";

import Button from "@/components/Button";
import ExportModal from "@/components/expenses/ExportModal";

import { fetchExpenses } from "@/lib/store/slices/expenses";
import { fetchPaybacks } from "@/lib/store/slices/paybacks";
import { filterExpenses, getExpenseCategories } from "@/utils/expenseSearch";
import { sortExpenses } from "@/utils/expenseStats";

export default function ExpensesList() {
  const router = useRouter();

  const params = useParams();
  const id = params.groupId;

  const group = useSelector((state) =>
    state.groups.items.find((g) => g && g._id === id),
  );

  const expenses = useSelector((state) => state.expenses.items);
  const paybacks = useSelector((state) => state.paybacks.items);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchExpenses({ groupId: id }));
    dispatch(fetchPaybacks({ groupId: id }));
  }, [dispatch, id]);

  const [showHistory, setShowHistory] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [closing, setClosing] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [historyCategory, setHistoryCategory] = useState("");

  useEffect(() => {
    document.body.style.overflow = showHistory && !closing ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showHistory, closing]);

  const resetHistoryFilters = () => {
    setHistoryQuery("");
    setHistoryCategory("");
  };

  const closeHistory = () => {
    setClosing(true);
    setTimeout(() => {
      setShowHistory(false);
      setClosing(false);
      resetHistoryFilters();
    }, 200);
  };

  const sortedExpenses = sortExpenses(expenses);
  const historyCategories = getExpenseCategories(expenses);
  const filteredHistory = filterExpenses(expenses, historyQuery, historyCategory);
  const hasNameFilter = historyQuery.trim() !== "";
  const hasCategoryFilter = historyCategory !== "";
  const hasHistoryFilters = hasNameFilter || hasCategoryFilter;

  const renderMobileCard = (expense) => (
    <div
      key={expense._id}
      className="flex items-center justify-between gap-3 py-4 border-b border-zinc-100 dark:border-zinc-700"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="font-medium truncate">{expense.name}</div>
        {expense.kind === "refund" ? (
          <div>
            <span className="inline-block rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-600 dark:bg-purple-900/40 dark:text-purple-300">
              Remboursement
            </span>
          </div>
        ) : (
          expense.category && (
            <div className="text-xs text-zinc-400 uppercase tracking-wide">
              {expense.category}
            </div>
          )
        )}
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          {formatDate(expense.paymentDate || expense.createdAt)}
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
          Payé par {expense.credits.map((credit) => credit.member.nickname).join(", ")}
        </div>
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        <div className="font-semibold whitespace-nowrap">
          {amountToCurrency(expense.amount)}
        </div>
        <button
          onClick={() =>
            router.push(`/groups/${expense.group}/expenses/${expense._id}`)
          }
          aria-label="Modifier la dépense"
        >
          <PencilIcon className="size-5 text-purple-400" />
        </button>
      </div>
    </div>
  );

  const renderDesktopRow = (expense) => (
    <tr key={expense._id}>
      <td className="p-2">
        <div>{expense.name}</div>
        {expense.kind === "refund" ? (
          <div>
            <span className="inline-block rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-600 dark:bg-purple-900/40 dark:text-purple-300">
              Remboursement
            </span>
          </div>
        ) : (
          expense.category && (
            <div className="text-xs text-zinc-400 uppercase tracking-wide">
              {expense.category}
            </div>
          )
        )}
      </td>

      <td className="p-2">{formatDate(expense.paymentDate || expense.createdAt)}</td>

      <td className="p-2 text-right">{amountToCurrency(expense.amount)}</td>

      <td className="p-2 text-right">
        {expense.credits.map((credit) => credit.member.nickname).join(", ")}
      </td>

      <td className="p-2">
        <button
          onClick={() =>
            router.push(`/groups/${expense.group}/expenses/${expense._id}`)
          }
        >
          <PencilIcon className="size-5 text-purple-400" />
        </button>
      </td>
    </tr>
  );

  const renderTable = (rows) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left min-w-full">
        <thead className="sticky top-0 bg-white dark:bg-zinc-800">
          <tr>
            <th className="py-2 px-4">Intitulé</th>
            <th className="py-2 px-4">Date</th>
            <th className="py-2 px-4 text-right">Dépenses</th>
            <th className="py-2 px-4 text-right">Payé par</th>
            <th />
          </tr>
        </thead>
        <tbody className="divide-y">{rows}</tbody>
      </table>
    </div>
  );

  return (
    <div className=" space-y-4">
      <Button onClick={() => router.push(`/groups/${group?._id}/expenses/new`)}>
        Ajouter une dépense
      </Button>

      {expenses.length > 0 && (
        <section className="w-full bg-white rounded-2xl shadow-lg overflow-hidden p-6 dark:bg-zinc-800">
          <div className="md:hidden divide-y">
            {sortedExpenses.slice(0, 3).map(renderMobileCard)}
          </div>
          <div className="hidden md:block">
            {renderTable(sortedExpenses.slice(0, 3).map(renderDesktopRow))}
          </div>

          <div className="mt-4 flex justify-center">
            <Button
              onClick={() => setShowHistory(true)}
              className="bg-zinc-400 hover:bg-zinc-500 dark:bg-zinc-800 max-w-[50vh]"
            >
              Voir l'historique des dépenses
            </Button>
          </div>
        </section>
      )}

      {expenses.length === 0 && (
        <p className="text-center text-zinc-500 italic dark:text-zinc-400">
          Aucune dépense pour le moment. Ajoutez-en une !
        </p>
      )}

      {showHistory && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/70 p-4 ${
            closing
              ? "animate-[fadeOut_0.2s_ease-in]"
              : "animate-[fadeIn_0.2s_ease-out]"
          }`}
          onClick={closeHistory}
        >
          <div
            className={`bg-white dark:bg-zinc-700 w-full max-w-4xl max-h-[85vh] rounded-2xl shadow-xl p-6 flex flex-col text-left ${
              closing
                ? "animate-[scaleOut_0.2s_ease-in]"
                : "animate-[scaleIn_0.25s_ease-out]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-2xl">Historique des dépenses</h2>
              <button
                type="button"
                onClick={closeHistory}
                className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 text-2xl leading-none"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <label htmlFor="history-search" className="sr-only">
                  Rechercher une dépense par nom ou catégorie
                </label>
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="history-search"
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Rechercher par nom ou catégorie..."
                  className={`w-full rounded-xl bg-zinc-100 dark:bg-zinc-600 py-2 pl-9 pr-9 text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-400 ${
                    hasNameFilter ? "ring-2 ring-purple-400" : ""
                  }`}
                />
                {hasNameFilter && (
                  <button
                    type="button"
                    onClick={() => setHistoryQuery("")}
                    aria-label="Effacer la recherche"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <XMarkIcon className="size-4" />
                  </button>
                )}
              </div>

              <div className="relative sm:w-48">
                <label htmlFor="history-category" className="sr-only">
                  Filtrer par catégorie
                </label>
                <select
                  id="history-category"
                  value={historyCategory}
                  onChange={(e) => setHistoryCategory(e.target.value)}
                  className={`w-full appearance-none rounded-xl bg-zinc-100 dark:bg-zinc-600 py-2 pl-3 pr-10 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer ${
                    hasCategoryFilter
                      ? "ring-2 ring-purple-400 font-medium"
                      : ""
                  }`}
                >
                  <option value="">Toutes les catégories</option>
                  {historyCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-300" />
              </div>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              {hasHistoryFilters ? (
                <>
                  <span>
                    {filteredHistory.length}{" "}
                    {filteredHistory.length > 1 ? "dépenses trouvées" : "dépense trouvée"}{" "}
                    sur {expenses.length}
                  </span>
                  {hasNameFilter && (
                    <button
                      type="button"
                      onClick={() => setHistoryQuery("")}
                      title="Retirer le filtre par nom"
                      className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 font-medium text-purple-700 hover:bg-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:hover:bg-purple-900 cursor-pointer"
                    >
                      Nom : {historyQuery.trim()}
                      <XMarkIcon className="size-3.5" />
                    </button>
                  )}
                  {hasCategoryFilter && (
                    <button
                      type="button"
                      onClick={() => setHistoryCategory("")}
                      title="Retirer le filtre par catégorie"
                      className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 font-medium text-purple-700 hover:bg-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:hover:bg-purple-900 cursor-pointer"
                    >
                      {historyCategory}
                      <XMarkIcon className="size-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetHistoryFilters}
                    className="ml-auto font-medium text-purple-500 hover:text-purple-600 dark:text-purple-300 cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                </>
              ) : (
                <span>
                  {expenses.length}{" "}
                  {expenses.length > 1 ? "dépenses au total" : "dépense au total"}
                  {" · "}Aucun filtre actif
                </span>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {filteredHistory.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  <p className="italic">
                    Aucune dépense ne correspond à vos filtres.
                  </p>
                  <button
                    type="button"
                    onClick={resetHistoryFilters}
                    className="mt-2 font-medium text-purple-500 hover:text-purple-600 dark:text-purple-300 cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <>
                  <div className="md:hidden divide-y">
                    {filteredHistory.map(renderMobileCard)}
                  </div>
                  <div className="hidden md:block">
                    {renderTable(filteredHistory.map(renderDesktopRow))}
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                onClick={() => setShowExport(true)}
                className="w-auto px-4 bg-zinc-400 hover:bg-zinc-500 dark:bg-zinc-600"
              >
                Exporter les données
              </Button>
            </div>
          </div>
        </div>
      )}

      <ExportModal
        open={showExport}
        onClose={() => setShowExport(false)}
        expenses={expenses}
        paybacks={paybacks}
        groupName={group?.name}
      />
    </div>
  );
}
