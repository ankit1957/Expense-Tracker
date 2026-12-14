
import { useState, useEffect } from 'react';
import {
  transactionService,
  categoryService,
  reportService
} from '../services/api';

import {
  Search,
  Plus,
  Filter,
  Trash2,
  Calendar,
  MoreHorizontal,
  FileDown,
  X,
  ArrowUpDown
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import TransactionModal from '../components/TransactionModal';
import toast from 'react-hot-toast';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [dateSort, setDateSort] = useState('LATEST');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      const { data } = await transactionService.getAll(0, 50);
      setTransactions(
        Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
            ? data
            : []
      );
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const { data } = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  // Delete transaction
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionService.delete(id);
        toast.success('Transaction deleted successfully');
        fetchTransactions();
      } catch (err) {
        toast.error('Failed to delete transaction');
      }
    }
  };

  // Add transaction
  const handleAddTransaction = async (txData) => {
    try {
      await transactionService.create(txData);
      setIsTxModalOpen(false);
      fetchTransactions();
      toast.success('Transaction added');
    } catch (err) {
      console.error(err);
      toast.error('Failed to add transaction');
    }
  };

  // Export PDF
  const handleExportPDF = async () => {
    try {
      const today = new Date();

      const firstDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      ).toISOString().split('T')[0];

      const lastDay = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
      ).toISOString().split('T')[0];

      const response = await reportService.getMonthlyReport(
        firstDay,
        lastDay
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `report_${firstDay}_to_${lastDay}.pdf`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success('Report generated successfully');
    } catch (err) {
      console.error(err);
      toast.error('Error generating report');
    }
  };

  // Convert transaction date to timestamp for sorting
  const getTransactionTime = (date) => {
    if (!date) return 0;

    const dateString = String(date).slice(0, 10);
    const timestamp = new Date(
      `${dateString}T00:00:00`
    ).getTime();

    return Number.isNaN(timestamp) ? 0 : timestamp;
  };

  // FULL TEXT SEARCH + FILTER + SORT
  const filteredTransactions = transactions
    .filter((t) => {

      // 1. Transaction Type Filter
      const matchesType =
        typeFilter === 'ALL' ||
        t.type === typeFilter;

      if (!matchesType) return false;

      // 2. Build searchable content
      const amount = Number(t.amount);

      const searchableFields = [
        t.description,
        t.categoryName,
        t.type,
        t.transactionDate,
        t.id,
        String(t.amount),
        Number.isFinite(amount)
          ? amount.toLocaleString('en-IN')
          : ''
      ];

      const searchableText = searchableFields
        .filter(value => value !== null && value !== undefined)
        .join(' ')
        .toLowerCase();

      // 3. Multi-word full-text search
      const searchWords = searchQuery
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      const matchesSearch = searchWords.every(word =>
        searchableText.includes(word)
      );

      return matchesSearch;
    })

    // 4. Date Sorting
    .sort((a, b) => {
      const dateA = getTransactionTime(a.transactionDate);
      const dateB = getTransactionTime(b.transactionDate);

      return dateSort === 'LATEST'
        ? dateB - dateA
        : dateA - dateB;
    });

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('ALL');
    setDateSort('LATEST');
    setIsFilterOpen(false);
  };

  const hasActiveFilters =
    typeFilter !== 'ALL' ||
    dateSort !== 'LATEST';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-10 pb-20"
    >

      {/* HEADER SECTION */}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">

        <div>
          <h1 className="text-4xl font-black text-foreground tracking-tight mb-2">
            Transactions
          </h1>

          <p className="text-muted text-lg font-medium">
            Monitor and manage all your financial movements with precision.
          </p>
        </div>

        <button
          onClick={() => setIsTxModalOpen(true)}
          className="btn-primary flex items-center gap-2 group shadow-primary/20 shadow-lg"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Add Transaction
        </button>

      </div>

      {/* TRANSACTION MODAL */}

      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSave={handleAddTransaction}
        categories={categories}
      />

      {/* SEARCH AND FILTER TOOLBAR */}

      <div className="flex flex-col md:flex-row gap-4 items-stretch">

        {/* SEARCH BAR */}

        <div className="flex-1 relative group">

          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted w-5 h-5 group-focus-within:text-primary transition-colors" />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions, categories, amounts..."
            className="w-full bg-card border border-border rounded-2xl pl-12 pr-12 h-14 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-medium shadow-sm"
          />

          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}

        </div>

        <div className="flex gap-4">

          {/* FILTER BUTTON AND DROPDOWN */}

          <div className="relative">

            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 h-14 px-6 rounded-2xl border font-bold transition-all shadow-sm ${isFilterOpen || hasActiveFilters
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-card border-border text-foreground hover:bg-secondary'
                }`}
            >
              <Filter className="w-4 h-4" />
              Filters

              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-primary" />
              )}
            </button>

            <AnimatePresence>
              {isFilterOpen && (


                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.97 }}
                  style={{
                    backgroundColor: '#111b30',
                    opacity: 1,
                    zIndex: 9999
                  }}
                  className="absolute right-0 top-full mt-3 w-[290px] sm:w-[320px] border border-[#354361] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.65)] p-5 space-y-5"
                >


                  <div className="flex items-center justify-between">

                    <h3 className="font-black text-foreground text-lg">
                      Filters
                    </h3>

                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="text-muted hover:text-foreground"
                    >
                      <X className="w-5 h-5" />
                    </button>

                  </div>

                  {/* TYPE FILTER */}

                  <div className="space-y-3">

                    <label className="text-xs font-black uppercase tracking-widest text-muted">
                      Transaction Type
                    </label>

                    <div className="grid grid-cols-3 gap-2">

                      {[
                        { label: 'All', value: 'ALL' },
                        { label: 'Expense', value: 'EXPENSE' },
                        { label: 'Income', value: 'INCOME' }
                      ].map((option) => (

                        <button
                          key={option.value}
                          onClick={() => setTypeFilter(option.value)}
                          className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${typeFilter === option.value
                              ? option.value === 'EXPENSE'
                                ? 'bg-rose-500/10 border-rose-500 text-rose-500'
                                : option.value === 'INCOME'
                                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500'
                                  : 'bg-primary/10 border-primary text-primary'
                              : 'bg-secondary/40 border-border text-muted hover:border-primary/50'
                            }`}
                        >
                          {option.label}
                        </button>

                      ))}

                    </div>

                  </div>

                  <div className="border-t border-border" />

                  {/* DATE SORT */}

                  <div className="space-y-3">

                    <label className="text-xs font-black uppercase tracking-widest text-muted">
                      Sort By Date
                    </label>

                    <div className="space-y-2">

                      <button
                        onClick={() => setDateSort('LATEST')}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-bold transition-all ${dateSort === 'LATEST'
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-secondary/40 border-border text-muted hover:border-primary/50'
                          }`}
                      >
                        Latest First

                        {dateSort === 'LATEST' && (
                          <span className="text-primary">✓</span>
                        )}
                      </button>

                      <button
                        onClick={() => setDateSort('EARLIEST')}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-bold transition-all ${dateSort === 'EARLIEST'
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-secondary/40 border-border text-muted hover:border-primary/50'
                          }`}
                      >
                        Earliest First

                        {dateSort === 'EARLIEST' && (
                          <span className="text-primary">✓</span>
                        )}
                      </button>

                    </div>

                  </div>

                  <div className="border-t border-border" />

                  {/* RESET BUTTON */}

                  <button
                    onClick={resetFilters}
                    className="w-full py-3 rounded-xl bg-secondary hover:bg-primary/10 hover:text-primary text-muted font-bold text-sm transition-all"
                  >
                    Reset All Filters
                  </button>

                </motion.div>

              )}
            </AnimatePresence>

          </div>

          {/* EXPORT BUTTON */}

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 h-14 px-6 rounded-2xl bg-primary/5 border border-primary/20 text-primary font-bold hover:bg-primary/10 transition-all shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            Export
          </button>

        </div>

      </div>

      {/* SEARCH RESULTS COUNT */}

      <div className="flex flex-wrap justify-between items-center gap-3 -mt-5">

        <p className="text-muted text-xs font-bold">
          Showing{' '}
          <span className="text-foreground">
            {filteredTransactions.length}
          </span>
          {' '}of{' '}
          <span className="text-foreground">
            {transactions.length}
          </span>
          {' '}transactions
        </p>

        {(searchQuery || hasActiveFilters) && (
          <button
            onClick={resetFilters}
            className="text-xs font-bold text-primary hover:underline"
          >
            Clear search & filters
          </button>
        )}

      </div>

      {/* TRANSACTIONS TABLE */}

      <div className="glass-card overflow-hidden shadow-xl border border-border">

        <div className="overflow-x-auto">

          <table className="w-full text-left border-collapse">

            <thead>
              <tr className="bg-secondary/50 border-b border-border">

                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">
                  Description
                </th>

                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">
                  Category
                </th>

                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">
                  Date
                </th>

                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted text-right">
                  Amount
                </th>

                <th className="px-8 py-5"></th>

              </tr>
            </thead>

            <tbody className="divide-y divide-border/50">

              <AnimatePresence mode="popLayout">

                {filteredTransactions.map((t, idx) => (

                  <motion.tr
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ delay: idx * 0.02 }}
                    key={t.id}
                    className="hover:bg-primary/[0.02] transition-colors group"
                  >

                    {/* DESCRIPTION */}

                    <td className="px-8 py-5">

                      <div className="flex items-center gap-4">

                        <div
                          className={`w-2.5 h-2.5 rounded-full ${t.type === 'INCOME'
                              ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                              : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                            }`}
                        />

                        <p className="font-extrabold text-foreground group-hover:text-primary transition-colors truncate max-w-[200px]">
                          {t.description || 'General Transaction'}
                        </p>

                      </div>

                    </td>

                    {/* CATEGORY */}

                    <td className="px-8 py-5">

                      <span className="px-3 py-1 bg-secondary border border-border rounded-lg text-[10px] font-black text-muted uppercase tracking-wider group-hover:border-primary/20 transition-colors">
                        {t.categoryName || 'Uncategorized'}
                      </span>

                    </td>

                    {/* DATE */}

                    <td className="px-8 py-5">

                      <div className="flex items-center gap-2 text-muted text-xs font-bold">
                        <Calendar className="w-3.5 h-3.5 opacity-40" />
                        {t.transactionDate}
                      </div>

                    </td>

                    {/* AMOUNT */}

                    <td className="px-8 py-5 text-right">

                      <p
                        className={`text-lg font-black tracking-tight ${t.type === 'INCOME'
                            ? 'text-emerald-500'
                            : 'text-foreground'
                          }`}
                      >
                        {t.type === 'INCOME' ? '+' : '-'}
                        {' '}₹{Number(t.amount).toLocaleString('en-IN')}
                      </p>

                    </td>

                    {/* ACTIONS */}

                    <td className="px-8 py-5 text-right">

                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">

                        <button
                          className="p-2.5 hover:bg-secondary rounded-xl text-muted hover:text-foreground transition-all"
                          title="More options"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-2.5 hover:bg-rose-500/10 rounded-xl text-muted hover:text-rose-500 transition-all font-bold"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>

                    </td>

                  </motion.tr>

                ))}

              </AnimatePresence>

            </tbody>

          </table>

          {/* EMPTY STATE */}

          {filteredTransactions.length === 0 && (

            <div className="py-24 text-center">

              <div className="w-20 h-20 bg-secondary rounded-[24px] flex items-center justify-center mx-auto mb-6 border border-border">
                <Search className="w-8 h-8 text-muted" />
              </div>

              <h3 className="text-xl font-bold text-foreground mb-1">
                {loading
                  ? 'Loading transactions...'
                  : transactions.length === 0
                    ? 'No transactions found'
                    : 'No matching transactions'}
              </h3>

              <p className="text-muted text-sm font-medium max-w-xs mx-auto">
                {loading
                  ? 'Please wait while your transactions load.'
                  : transactions.length === 0
                    ? 'Add your first transaction to get started.'
                    : 'Try changing your search query or filters.'}
              </p>

              {!loading && transactions.length > 0 && (
                <button
                  onClick={resetFilters}
                  className="mt-5 text-primary text-sm font-bold hover:underline"
                >
                  Clear all filters
                </button>
              )}

            </div>

          )}

        </div>

      </div>

      {/* FOOTER */}

      <div className="flex justify-between items-center px-4 pt-4">

        <p className="text-muted text-xs font-black uppercase tracking-widest">
          Showing {filteredTransactions.length} records
        </p>

        <div className="flex gap-2">

          <button
            className="px-6 py-2 rounded-xl bg-card border border-border text-muted font-black text-[10px] uppercase tracking-widest disabled:opacity-30 active:scale-95 transition-all"
            disabled
          >
            Prev
          </button>

          <button
            className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            Next
          </button>

        </div>

      </div>

    </motion.div>
  );
}
