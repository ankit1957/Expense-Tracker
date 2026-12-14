
import { useEffect, useState } from 'react';
import {
    Users,
    UserCheck,
    UserX,
    ShieldCheck,
    RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminApi';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const { data } = await adminService.getAllUsers();

            // Support either a direct array or a paginated response
            const userList = Array.isArray(data)
                ? data
                : data.content || [];

            setUsers(userList);
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const totalUsers = users.length;

    const activeUsers = users.filter(
        (user) => user.enabled === true
    ).length;

    const blockedUsers = users.filter(
        (user) => user.enabled === false
    ).length;

    const adminUsers = users.filter(
        (user) => user.role === 'ADMIN'
    ).length;

    const stats = [
        {
            title: 'Total Users',
            value: totalUsers,
            icon: Users,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            title: 'Active Users',
            value: activeUsers,
            icon: UserCheck,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            title: 'Blocked Users',
            value: blockedUsers,
            icon: UserX,
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        {
            title: 'Admin Accounts',
            value: adminUsers,
            icon: ShieldCheck,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        }
    ];

    return (
        <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-primary uppercase tracking-widest">
                        Administration
                    </p>

                    <h1 className="text-3xl font-black text-foreground mt-2">
                        Admin Dashboard
                    </h1>

                    <p className="text-muted mt-2">
                        Monitor your Expense Tracker platform.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
                >
                    <RefreshCw
                        className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="p-6 rounded-2xl bg-card border border-border shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted font-medium">
                                        {stat.title}
                                    </p>

                                    <h2 className="text-3xl font-black text-foreground mt-3">
                                        {loading ? '—' : stat.value}
                                    </h2>
                                </div>

                                <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                    <Icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Users */}
            <div className="rounded-2xl bg-card border border-border overflow-hidden">
                <div className="p-6 border-b border-border">
                    <h2 className="text-lg font-bold text-foreground">
                        Recently Registered Users
                    </h2>

                    <p className="text-sm text-muted mt-1">
                        Latest accounts registered on your platform.
                    </p>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-muted">
                        Loading users...
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-8 text-center text-muted">
                        No users found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-secondary/50">
                                <tr className="text-xs uppercase tracking-wider text-muted">
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {[...users]
                                    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
                                    .slice(0, 5)
                                    .map((user) => (
                                        <tr
                                            key={user.id}
                                            className="border-t border-border hover:bg-secondary/30 transition"
                                        >
                                            <td className="px-6 py-4 font-semibold text-foreground whitespace-nowrap">
                                                {user.name}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-muted">
                                                {user.email}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${user.enabled
                                                        ? 'bg-emerald-500/10 text-emerald-500'
                                                        : 'bg-rose-500/10 text-rose-500'
                                                    }`}>
                                                    {user.enabled ? 'Active' : 'Blocked'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
