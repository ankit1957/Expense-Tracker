
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    User,
    Mail,
    ShieldCheck,
    CalendarDays,
    Wallet,
    RefreshCw,
    UserCheck,
    UserX
} from 'lucide-react';

import toast from 'react-hot-toast';
import { adminService } from '../services/adminApi';

const AdminUserDetails = () => {
    const { id } = useParams();
    console.log('Route user ID:', id);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        if (!id || id === 'undefined') {
            console.error('Invalid user ID:', id);
            toast.error('Invalid user ID. Please select a user again.');
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const { data } = await adminService.getUserById(id);

            setUser(data);

        } catch (error) {
            console.error('Error fetching user details:', error);
            toast.error(
                error.response?.data?.message || 'Failed to load user details'
            );
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchUser();
        }
    }, [id]);

    const formatDate = (date) => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleString();
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex items-center gap-3 text-muted">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Loading user details...
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="space-y-6">
                <Link
                    to="/admin/users"
                    className="inline-flex items-center gap-2 text-muted hover:text-primary transition"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to User Management
                </Link>

                <div className="p-10 text-center rounded-2xl bg-card border border-border">
                    <UserX className="w-12 h-12 mx-auto text-rose-500 mb-4" />

                    <h2 className="text-xl font-bold text-foreground">
                        User Not Found
                    </h2>

                    <p className="text-muted mt-2">
                        We couldn't retrieve this user's information.
                    </p>

                    <button
                        onClick={fetchUser}
                        className="mt-5 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const details = [
        {
            label: 'User ID',
            value: user.id,
            icon: User
        },
        {
            label: 'Full Name',
            value: user.name || 'Not available',
            icon: User
        },
        {
            label: 'Email Address',
            value: user.email || 'Not available',
            icon: Mail
        },
        {
            label: 'Role',
            value: user.role || 'Not available',
            icon: ShieldCheck
        },
        {
            label: 'Preferred Currency',
            value: user.currency || 'Not available',
            icon: Wallet
        },
        {
            label: 'Account Created',
            value: formatDate(user.createdAt),
            icon: CalendarDays
        }
    ];

    return (
        <div className="space-y-8">

            {/* Header */}
            <div>
                <Link
                    to="/admin/users"
                    className="inline-flex items-center gap-2 text-muted hover:text-primary transition mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to User Management
                </Link>

                <p className="text-sm font-semibold text-primary uppercase tracking-widest">
                    Administration
                </p>

                <h1 className="text-3xl font-black text-foreground mt-2">
                    User Details
                </h1>

                <p className="text-muted mt-2">
                    View registered account information.
                </p>
            </div>

            {/* Profile Card */}
            <div className="p-8 rounded-2xl bg-card border border-border">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">

                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-3xl font-black">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <div className="flex-1">
                        <h2 className="text-2xl font-black text-foreground">
                            {user.name}
                        </h2>

                        <p className="text-muted mt-1">
                            {user.email}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-3">

                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                                <ShieldCheck className="w-3 h-3" />
                                {user.role}
                            </span>

                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${user.enabled
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : 'bg-rose-500/10 text-rose-500'
                                }`}>
                                {user.enabled
                                    ? <UserCheck className="w-3 h-3" />
                                    : <UserX className="w-3 h-3" />
                                }

                                {user.enabled ? 'Active Account' : 'Blocked Account'}
                            </span>

                        </div>
                    </div>

                </div>
            </div>

            {/* Account Information */}
            <div className="rounded-2xl bg-card border border-border overflow-hidden">

                <div className="p-6 border-b border-border">
                    <h2 className="text-lg font-bold text-foreground">
                        Account Information
                    </h2>

                    <p className="text-sm text-muted mt-1">
                        Detailed information about this user.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2">

                    {details.map((detail, index) => {
                        const Icon = detail.icon;

                        return (
                            <div
                                key={detail.label}
                                className={`p-6 flex items-start gap-4 border-border ${index % 2 === 0 ? 'md:border-r' : ''
                                    } ${index < 4 ? 'border-b' : ''
                                    }`}
                            >
                                <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center">
                                    <Icon className="w-5 h-5 text-primary" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                                        {detail.label}
                                    </p>

                                    <p className="text-sm font-bold text-foreground mt-2 break-words">
                                        {detail.value}
                                    </p>
                                </div>
                            </div>
                        );
                    })}

                </div>
            </div>

            {/* Refresh */}
            <div className="flex justify-end">
                <button
                    onClick={fetchUser}
                    disabled={loading}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition"
                >
                    <RefreshCw className="w-4 h-4" />
                    Refresh Details
                </button>
            </div>

        </div>
    );
};

export default AdminUserDetails;
