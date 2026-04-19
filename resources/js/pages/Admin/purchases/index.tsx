import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    DollarSign,
    Eye,
    Pencil,
    Plus,
    Search,
    ShoppingCart,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Purchase = {
    id: number;
    supplier_id: number;
    product_id: number;
    quantity: number;
    total_price: number;
    supplier: { id: number; name: string } | null;
    product: { id: number; name: string; sku: string } | null;
    created_at: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Purchases', href: '/purchases' },
];

export default function PurchaseIndex({
    purchases,
}: {
    purchases: Purchase[];
}) {
    const [deleting, setDeleting] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<'created_at' | 'total_price'>(
        'created_at',
    );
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
        let rows = [...purchases];

        if (search.trim()) {
            const q = search.toLowerCase();
            rows = rows.filter(
                (p) =>
                    (p.supplier?.name ?? '').toLowerCase().includes(q) ||
                    (p.product?.name ?? '').toLowerCase().includes(q) ||
                    (p.product?.sku ?? '').toLowerCase().includes(q),
            );
        }

        rows.sort((a, b) => {
            const aVal =
                sortBy === 'total_price'
                    ? a.total_price
                    : new Date(a.created_at).getTime();
            const bVal =
                sortBy === 'total_price'
                    ? b.total_price
                    : new Date(b.created_at).getTime();
            if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return rows;
    }, [purchases, search, sortBy, sortDir]);

    async function handleDelete(id: number) {
        if (!confirm('Delete this purchase? This cannot be undone.')) return;
        setDeleting(id);
        try {
            await apiFetch(`/api/purchases/${id}`, 'DELETE');
            router.reload({ only: ['purchases'] });
        } finally {
            setDeleting(null);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Purchases" />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Purchases
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Track and manage all product purchases from
                            suppliers.
                        </p>
                    </div>
                    <Link href="/purchases/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New Purchase
                        </Button>
                    </Link>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Search supplier, product or SKU…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleSort('total_price')}
                    >
                        <SlidersHorizontal className="mr-2 size-4" />
                        Price
                        <ArrowUpDown className="ml-1 size-3" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleSort('created_at')}
                    >
                        Date
                        <ArrowUpDown className="ml-1 size-3" />
                    </Button>
                    {isFiltered && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                        >
                            <X className="mr-1 size-4" />
                            Clear
                        </Button>
                    )}
                </div>

                {/* Table */}
                <div className="rounded-xl border bg-card">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                            <ShoppingCart className="size-10 text-muted-foreground/40" />
                            <p className="text-sm text-muted-foreground">
                                {isFiltered
                                    ? 'No purchases match your search.'
                                    : 'No purchases yet. Create one to get started.'}
                            </p>
                            {isFiltered && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                                        <th className="px-4 py-3">Supplier</th>
                                        <th className="px-4 py-3">Product</th>
                                        <th className="px-4 py-3">SKU</th>
                                        <th className="px-4 py-3">Qty</th>
                                        <th className="px-4 py-3">
                                            Total Price
                                        </th>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filtered.map((purchase) => (
                                        <tr
                                            key={purchase.id}
                                            className="hover:bg-muted/40"
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {purchase.supplier?.name ?? '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {purchase.product?.name ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {purchase.product?.sku ?? '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {purchase.quantity}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1 font-medium">
                                                    <DollarSign className="size-3.5 text-muted-foreground" />
                                                    {Number(
                                                        purchase.total_price,
                                                    ).toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {new Date(
                                                    purchase.created_at,
                                                ).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/purchases/${purchase.id}`}
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title="View"
                                                        >
                                                            <Eye className="size-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link
                                                        href={`/purchases/${purchase.id}/edit`}
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Delete"
                                                        disabled={
                                                            deleting ===
                                                            purchase.id
                                                        }
                                                        onClick={() =>
                                                            handleDelete(
                                                                purchase.id,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <p className="text-xs text-muted-foreground">
                    {filtered.length} of {purchases.length} purchase
                    {purchases.length !== 1 ? 's' : ''}
                </p>
            </div>
        </AppLayout>
    );
}
