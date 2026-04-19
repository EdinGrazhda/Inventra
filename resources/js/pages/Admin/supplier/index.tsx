import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    Eye,
    Mail,
    Pencil,
    Phone,
    Plus,
    Search,
    SlidersHorizontal,
    Truck,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Supplier = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    contact_person: string | null;
    notes: string | null;
    created_at: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Suppliers', href: '/suppliers' },
];

export default function SupplierIndex({
    suppliers,
}: {
    suppliers: Supplier[];
}) {
    const [deleting, setDeleting] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'created_at'>('created_at');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

    function toggleSort(col: typeof sortBy) {
        if (sortBy === col) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(col);
            setSortDir('asc');
        }
    }

    function clearFilters() {
        setSearch('');
        setSortBy('created_at');
        setSortDir('desc');
    }

    const isFiltered = search !== '';

    const filtered = useMemo(() => {
        let rows = [...suppliers];

        if (search.trim()) {
            const q = search.toLowerCase();
            rows = rows.filter(
                (s) =>
                    s.name.toLowerCase().includes(q) ||
                    (s.email ?? '').toLowerCase().includes(q) ||
                    (s.phone ?? '').toLowerCase().includes(q) ||
                    (s.contact_person ?? '').toLowerCase().includes(q),
            );
        }

        rows.sort((a, b) => {
            const aVal = (a[sortBy] ?? '').toLowerCase();
            const bVal = (b[sortBy] ?? '').toLowerCase();
            if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return rows;
    }, [suppliers, search, sortBy, sortDir]);

    async function handleDelete(id: number, name: string) {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
        setDeleting(id);
        try {
            await apiFetch(`/api/suppliers/${id}`, 'DELETE');
            router.reload({ only: ['suppliers'] });
        } finally {
            setDeleting(null);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suppliers" />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Suppliers
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage your product suppliers and their contact
                            details.
                        </p>
                    </div>
                    <Link href="/suppliers/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New Supplier
                        </Button>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Truck className="size-4" />
                            Total Suppliers
                        </div>
                        <p className="text-3xl font-bold">{suppliers.length}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="size-4" />
                            With Email
                        </div>
                        <p className="text-3xl font-bold">
                            {suppliers.filter((s) => s.email).length}
                        </p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="size-4" />
                            With Phone
                        </div>
                        <p className="text-3xl font-bold">
                            {suppliers.filter((s) => s.phone).length}
                        </p>
                    </div>
                </div>

                {/* Filter bar */}
                <div className="rounded-xl border bg-card p-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            <SlidersHorizontal className="size-4" />
                            Filters
                        </div>

                        <div className="relative min-w-[180px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email, phone..."
                                className="h-8 pl-8 text-sm"
                            />
                        </div>

                        {isFiltered && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 gap-1 text-xs"
                                onClick={clearFilters}
                            >
                                <X className="size-3" /> Clear
                            </Button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border bg-card">
                    <div className="flex items-center justify-between border-b px-5 py-3">
                        <h2 className="text-sm font-semibold">All Suppliers</h2>
                    </div>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40">
                                <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                                    #
                                </th>
                                <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                                    <button
                                        onClick={() => toggleSort('name')}
                                        className="flex items-center gap-1 transition-colors hover:text-foreground"
                                    >
                                        Name
                                        <ArrowUpDown
                                            className={`size-3.5 ${sortBy === 'name' ? 'text-primary' : 'opacity-40'}`}
                                        />
                                    </button>
                                </th>
                                <th className="hidden px-5 py-3 text-left font-medium text-muted-foreground md:table-cell">
                                    Contact Person
                                </th>
                                <th className="hidden px-5 py-3 text-left font-medium text-muted-foreground sm:table-cell">
                                    Email
                                </th>
                                <th className="hidden px-5 py-3 text-left font-medium text-muted-foreground lg:table-cell">
                                    Phone
                                </th>
                                <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Truck className="size-8 opacity-30" />
                                            {suppliers.length === 0 ? (
                                                <>
                                                    <p className="text-sm">
                                                        No suppliers yet.
                                                    </p>
                                                    <Link href="/suppliers/create">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="mt-1"
                                                        >
                                                            Add your first
                                                            supplier
                                                        </Button>
                                                    </Link>
                                                </>
                                            ) : (
                                                <>
                                                    <p className="text-sm">
                                                        No suppliers match your
                                                        search.
                                                    </p>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="mt-1"
                                                        onClick={clearFilters}
                                                    >
                                                        Clear filters
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((supplier, idx) => (
                                    <tr
                                        key={supplier.id}
                                        className="border-b last:border-0 hover:bg-muted/30"
                                    >
                                        <td className="px-5 py-3 text-muted-foreground">
                                            {idx + 1}
                                        </td>
                                        <td className="px-5 py-3 font-medium">
                                            {supplier.name}
                                        </td>
                                        <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">
                                            {supplier.contact_person ?? (
                                                <span className="italic">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">
                                            {supplier.email ? (
                                                <a
                                                    href={`mailto:${supplier.email}`}
                                                    className="hover:underline"
                                                >
                                                    {supplier.email}
                                                </a>
                                            ) : (
                                                <span className="italic">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="hidden px-5 py-3 text-muted-foreground lg:table-cell">
                                            {supplier.phone ?? (
                                                <span className="italic">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/suppliers/${supplier.id}`}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7"
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Link>
                                                <Link
                                                    href={`/suppliers/${supplier.id}/edit`}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7 text-destructive hover:text-destructive"
                                                    disabled={
                                                        deleting === supplier.id
                                                    }
                                                    onClick={() =>
                                                        handleDelete(
                                                            supplier.id,
                                                            supplier.name,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
