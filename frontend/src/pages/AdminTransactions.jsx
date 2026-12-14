
import { useEffect, useMemo, useState } from 'react';
import {
    Search,
    RefreshCw,
    ArrowUpCircle,
    ArrowDownCircle,
    Receipt,
    RotateCcw,
    Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminApi';

const PAGE_SIZE = 10;
const API_PAGE_SIZE = 100;

const AdminTransactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);

    const fetchTransactions = async () => {
        try {
            setLoading(true);

            // Fetch the first batch to discover the total number of pages.
            const { data } = await adminService.getAllTransactions(
                0,
                API_PAGE_SIZE
            );

            let allTransactions = data.content || [];

            // Fetch remaining pages so filters work across the entire dataset.
            const totalPages = data.totalPages || 0;

            if (totalPages > 1) {
                const remainingRequests = [];

                for (let i = 1; i < totalPages; i++) {
                    remainingRequests.push(
                        adminService.getAllTransactions(i, API_PAGE_SIZE)
                    );
                }

                const remainingResponses = await Promise.all(remainingRequests);

                remainingResponses.forEach((response) => {
                    allTransactions = [
                        ...allTransactions,
                        ...(response.data.content || [])
                    ];
                });
            }

            setTransactions(allTransactions);
            setPage(0);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    // Get unique categories for the category dropdown.
    const categories = useMemo(() => {
        return [...new Set(
            transactions
                .map((item) => item.categoryName)
                .filter(Boolean)
        )].sort();
    }, [transactions]);

    // Apply all filters across the complete transaction list.
    const filteredTransactions = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return transactions.filter((item) => {
            const matchesSearch =
                !searchText ||
                item.userName?.toLowerCase().includes(searchText) ||
                item.userEmail?.toLowerCase().includes(searchText) ||
                item.categoryName?.toLowerCase().includes(searchText) ||
                item.description?.toLowerCase().includes(searchText);

            const matchesType =
                typeFilter === 'ALL' || item.type === typeFilter;

            const matchesCategory =
                categoryFilter === 'ALL' ||
                item.categoryName === categoryFilter;

            const transactionDate = item.transactionDate?.substring(0, 10);

            const matchesStartDate =
                !startDate ||
                (transactionDate && transactionDate >= startDate);

            const matchesEndDate =
                !endDate ||
                (transactionDate && transactionDate <= endDate);

            return (
                matchesSearch &&
                matchesType &&
                matchesCategory &&
                matchesStartDate &&
                matchesEndDate
            );
        });
    }, [
        transactions,
        search,
        typeFilter,
        categoryFilter,
        startDate,
        endDate
    ]);

    const totalPages = Math.ceil(
        filteredTransactions.length / PAGE_SIZE
    );

    const currentTransactions = filteredTransactions.slice(
        page * PAGE_SIZE,
        (page + 1) * PAGE_SIZE
    );

    const resetFilters = () => {
        setSearch('');
        setTypeFilter('ALL');
        setCategoryFilter('ALL');
        setStartDate('');
        setEndDate('');
        setPage(0);
    };

    const formatAmount = (amount) =>
        Number(amount).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    return (
        <div className="space-y-8">

            {/* Header */}
            <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-widest">
                    Administration
                </p>

                <h1 className="text-3xl font-black text-foreground mt-2">
                    All Transactions
                </h1>

                <p className="text-muted mt-2">
                    Monitor and filter financial transactions across all registered users.
                </p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <p className="text-sm text-muted">Total Transactions</p>
                    <h2 className="text-2xl font-black mt-2 text-foreground">
                        {transactions.length}
                    </h2>
                </div>

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <p className="text-sm text-muted">Filtered Transactions</p>
                    <h2 className="text-2xl font-black mt-2 text-foreground">
                        {filteredTransactions.length}
                    </h2>
                </div>

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <p className="text-sm text-muted">Total Pages</p>
                    <h2 className="text-2xl font-black mt-2 text-foreground">
                        {totalPages}
                    </h2>
                </div>

            </div>

            {/* Filters and Table */}
            <div className="rounded-2xl bg-card border border-border overflow-hidden">

                <div className="p-5 space-y-5 border-b border-border">

                    <div className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-primary" />
                        <h2 className="font-bold text-foreground">
                            Filter Transactions
                        </h2>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />

                        <input
                            type="text"
                            placeholder="Search user, email, category, description..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(0);
                            }}
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    {/* Filter controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Transaction Type
                            </label>

                            <select
                                value={typeFilter}
                                onChange={(e) => {
                                    setTypeFilter(e.target.value);
                                    setPage(0);
                                }}
                                className="w-full p-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="ALL">All Types</option>
                                <option value="INCOME">Income</option>
                                <option value="EXPENSE">Expense</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Category
                            </label>

                            <select
                                value={categoryFilter}
                                onChange={(e) => {
                                    setCategoryFilter(e.target.value);
                                    setPage(0);
                                }}
                                className="w-full p-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="ALL">All Categories</option>

                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                From Date
                            </label>

                            <input
                                type="date"
                                value={startDate}
                                max={endDate || undefined}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setPage(0);
                                }}
                                className="w-full p-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                To Date
                            </label>

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setPage(0);
                                }}
                                className="w-full p-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap justify-between gap-3">

                        <button
                            onClick={resetFilters}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-foreground font-semibold hover:opacity-80 transition"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Reset Filters
                        </button>

                        <button
                            onClick={fetchTransactions}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>

                    </div>

                </div>

                {/* Table */}
                {loading ? (
                    <div className="p-10 text-center text-muted">
                        Loading transactions...
                    </div>
                ) : currentTransactions.length === 0 ? (
                    <div className="p-10 text-center text-muted">
                        <Receipt className="w-10 h-10 mx-auto mb-3 opacity-40" />
                        No transactions match your filters.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-secondary/50">
                                <tr className="text-xs uppercase tracking-wider text-muted">
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {currentTransactions.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-border hover:bg-secondary/30 transition"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-foreground whitespace-nowrap">
                                                {item.userName || 'Unknown'}
                                            </p>
                                            <p className="text-xs text-muted">
                                                {item.userEmail || '—'}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-muted">
                                            {item.categoryName || '—'}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-foreground">
                                            {item.description || '—'}
                                        </td>

                                        <td className="px-6 py-4 font-bold text-foreground whitespace-nowrap">
                                            {formatAmount(item.amount)}
                                        </td>

                                        <td className="px-6 py-4">
                                            {item.type === 'INCOME' ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500">
                                                    <ArrowUpCircle className="w-3 h-3" />
                                                    Income
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-rose-500/10 text-rose-500">
                                                    <ArrowDownCircle className="w-3 h-3" />
                                                    Expense
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-muted whitespace-nowrap">
                                            {item.transactionDate}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-border flex items-center justify-between">
                    <p className="text-xs text-muted">
                        Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                            disabled={page === 0 || loading}
                            className="px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-semibold disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                            disabled={page + 1 >= totalPages || loading}
                            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminTransactions;
