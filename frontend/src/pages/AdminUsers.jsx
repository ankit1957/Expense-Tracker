
import { useEffect, useState } from 'react';
import {
    Search,
    RefreshCw,
    Users,
    ShieldCheck,
    UserX,
    UserCheck,
    Eye,
    X,
    ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminApi';
import { useAuth } from '../context/AuthContext';

const AdminUsers = () => {
    const { user: currentUser } = useAuth();
    const [selectedUser, setSelectedUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const { data } = await adminService.getAllUsers();

            const userList = Array.isArray(data)
                ? data
                : data.content || [];

            setUsers(userList);
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleToggleStatus = async () => {
        if (!selectedUser) return;

        const action = selectedUser.enabled ? 'block' : 'unblock';

        try {
            setUpdatingId(selectedUser.id);

            if (selectedUser.enabled) {
                await adminService.blockUser(selectedUser.id);
            } else {
                await adminService.unblockUser(selectedUser.id);
            }

            toast.success(
                `User ${action === 'block' ? 'blocked' : 'unblocked'} successfully`
            );

            setSelectedUser(null);
            await fetchUsers();

        } catch (error) {
            console.error(`Error trying to ${action} user:`, error);

            toast.error(
                error.response?.data?.message || `Failed to ${action} user`
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = users.filter((user) => {
        const searchText = search.toLowerCase();

        return (
            user.name?.toLowerCase().includes(searchText) ||
            user.email?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="space-y-8">

            {/* Page Header */}
            <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-widest">
                    Administration
                </p>

                <h1 className="text-3xl font-black text-foreground mt-2">
                    User Management
                </h1>

                <p className="text-muted mt-2">
                    Manage registered users and control their account access.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted">Total Users</p>
                            <h2 className="text-2xl font-black mt-2 text-foreground">
                                {users.length}
                            </h2>
                        </div>
                        <Users className="w-8 h-8 text-blue-500" />
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted">Active Users</p>
                            <h2 className="text-2xl font-black mt-2 text-foreground">
                                {users.filter((u) => u.enabled).length}
                            </h2>
                        </div>
                        <UserCheck className="w-8 h-8 text-emerald-500" />
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-card border border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted">Blocked Users</p>
                            <h2 className="text-2xl font-black mt-2 text-foreground">
                                {users.filter((u) => !u.enabled).length}
                            </h2>
                        </div>
                        <UserX className="w-8 h-8 text-rose-500" />
                    </div>
                </div>

            </div>

            {/* User Table */}
            <div className="rounded-2xl bg-card border border-border overflow-hidden">

                {/* Search and Refresh */}
                <div className="p-5 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between border-b border-border">

                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <button
                        onClick={fetchUsers}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>

                </div>

                {/* Table */}
                {loading ? (
                    <div className="p-10 text-center text-muted">
                        Loading users...
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-10 text-center text-muted">
                        No users found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-secondary/50">
                                <tr className="text-xs uppercase tracking-wider text-muted">
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Currency</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((item) => {
                                    const isCurrentUser =
                                        String(item.id) === String(currentUser?.id);

                                    return (
                                        <tr
                                            key={item.id}
                                            className="border-t border-border hover:bg-secondary/30 transition"
                                        >

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                                                        {item.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-foreground whitespace-nowrap">
                                                            {item.name}
                                                            {isCurrentUser && (
                                                                <span className="ml-2 text-xs text-primary">
                                                                    (You)
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            {item.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                                                    {item.role === 'ADMIN' && (
                                                        <ShieldCheck className="w-3 h-3" />
                                                    )}
                                                    {item.role}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-muted">
                                                {item.currency || '—'}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.enabled
                                                    ? 'bg-emerald-500/10 text-emerald-500'
                                                    : 'bg-rose-500/10 text-rose-500'
                                                    }`}>
                                                    {item.enabled ? 'Active' : 'Blocked'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">

                                                    <Link
                                                        to={`/admin/users/${item.id}`}
                                                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition whitespace-nowrap"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        View Details
                                                    </Link>

                                                    <button
                                                        onClick={() => {
                                                            if (isCurrentUser) {
                                                                toast.error('You cannot block your own account');
                                                                return;
                                                            }

                                                            setSelectedUser(item);
                                                        }}
                                                        disabled={isCurrentUser || updatingId === item.id}
                                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${item.enabled
                                                            ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                                                            : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                                                            }`}
                                                    >
                                                        {item.enabled ? (
                                                            <UserX className="w-4 h-4" />
                                                        ) : (
                                                            <UserCheck className="w-4 h-4" />
                                                        )}

                                                        {item.enabled ? 'Block' : 'Unblock'}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

                <div className="px-6 py-4 border-t border-border text-xs text-muted">
                    Showing {filteredUsers.length} of {users.length} users
                </div>

            </div>
            {/* Confirmation Popup */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

                    <div className="w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl p-6">

                        <div className="flex items-center justify-between mb-5">

                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedUser.enabled
                                    ? 'bg-rose-500/10 text-rose-500'
                                    : 'bg-emerald-500/10 text-emerald-500'
                                }`}>
                                <ShieldAlert className="w-6 h-6" />
                            </div>

                            <button
                                onClick={() => setSelectedUser(null)}
                                disabled={updatingId !== null}
                                className="p-2 rounded-lg text-muted hover:bg-secondary transition"
                            >
                                <X className="w-5 h-5" />
                            </button>

                        </div>

                        <h2 className="text-xl font-black text-foreground">
                            {selectedUser.enabled ? 'Block User?' : 'Unblock User?'}
                        </h2>

                        <p className="text-sm text-muted mt-3 leading-relaxed">
                            Are you sure you want to {selectedUser.enabled ? 'block' : 'unblock'}{' '}
                            <span className="font-bold text-foreground">
                                {selectedUser.name}
                            </span>
                            ?
                        </p>

                        <p className="text-sm text-muted mt-2">
                            {selectedUser.enabled
                                ? 'This user will no longer be able to access their account.'
                                : 'This user will regain access to their account.'}
                        </p>

                        <div className="flex gap-3 mt-7">

                            <button
                                onClick={() => setSelectedUser(null)}
                                disabled={updatingId !== null}
                                className="flex-1 px-4 py-3 rounded-xl bg-secondary text-foreground font-semibold hover:opacity-80 transition disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleToggleStatus}
                                disabled={updatingId !== null}
                                className={`flex-1 px-4 py-3 rounded-xl text-white font-bold transition disabled:opacity-50 ${selectedUser.enabled
                                        ? 'bg-rose-600 hover:bg-rose-700'
                                        : 'bg-emerald-600 hover:bg-emerald-700'
                                    }`}
                            >
                                {updatingId !== null
                                    ? 'Processing...'
                                    : selectedUser.enabled
                                        ? 'Confirm Block'
                                        : 'Confirm Unblock'}
                            </button>

                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
