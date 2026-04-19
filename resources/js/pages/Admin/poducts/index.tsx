import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    DollarSign,
    Eye,
    Minus,
    Package,
    Pencil,
    Plus,
    Search,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Category = { id: number; name: string };

type Product = {
    id: number;
    sku: string;
    name: string;
    description: string | null;
    price: number;
    quantity: number;
    stock: 'in_stock' | 'out_of_stock' | 'pre_order';
    image: string | null;
    category_id: number | null;
    category: Category | null;
    created_at: string;
};

const stockLabels: Record<Product['stock'], string> = {
    in_stock: 'In Stock',
    out_of_stock: 'Out of Stock',
    pre_order: 'Pre-order',
};

const stockColors: Record<Product['stock'], string> = {
    in_stock:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    out_of_stock:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    pre_order:
        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/products' },
];

export default function ProductsIndex({ products }: { products: Product[] }) {
    const [deleting, setDeleting] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
    const [updatingQty, setUpdatingQty] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [stockFilter, setStockFilter] = useState<Product['stock'] | 'all'>(
        'all',
    );
    const [categoryFilter, setCategoryFilter] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState<
        'name' | 'sku' | 'price' | 'created_at'
    >('created_at');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

    async function updateQuantity(id: number, delta: number) {
        setUpdatingQty(id);
        try {
            await apiFetch(`/api/products/${id}/quantity`, 'PATCH', { delta });
            router.reload({ only: ['products'] });
        } finally {
            setUpdatingQty(null);
        }
    }

    const categories = useMemo(
        () =>
            Array.from(
                new Map(
                    products
                        .filter((p) => p.category)
                        .map((p) => [p.category!.id, p.category!]),
                ).values(),
            ),
        [products],
    );

    const totalValue = products.reduce((s, p) => s + p.price, 0);
    const inStockCount = products.filter((p) => p.stock === 'in_stock').length;
    const outOfStockCount = products.filter(
        (p) => p.stock === 'out_of_stock',
    ).length;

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
        setStockFilter('all');
        setCategoryFilter('');
        setMinPrice('');
        setMaxPrice('');
        setSortBy('created_at');
        setSortDir('desc');
    }

    const isFiltered =
        search !== '' ||
        stockFilter !== 'all' ||
        categoryFilter !== '' ||
        minPrice !== '' ||
        maxPrice !== '';

    const filtered = useMemo(() => {
        let rows = [...products];

        if (search.trim()) {
            const q = search.toLowerCase();
            rows = rows.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.sku.toLowerCase().includes(q) ||
                    (p.description ?? '').toLowerCase().includes(q),
            );
        }

        if (stockFilter !== 'all') {
            rows = rows.filter((p) => p.stock === stockFilter);
        }

        if (categoryFilter !== '') {
            rows = rows.filter((p) => String(p.category_id) === categoryFilter);
        }

        if (minPrice !== '') {
            rows = rows.filter((p) => p.price >= Number(minPrice));
        }
        if (maxPrice !== '') {
            rows = rows.filter((p) => p.price <= Number(maxPrice));
        }

        rows.sort((a, b) => {
            let aVal: string | number = a[sortBy] ?? '';
            let bVal: string | number = b[sortBy] ?? '';
            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();
            if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return rows;
    }, [
        products,
        search,
        stockFilter,
        categoryFilter,
        minPrice,
        maxPrice,
        sortBy,
        sortDir,
    ]);

    async function handleDelete(id: number) {
        setDeleting(id);
        try {
            await apiFetch(`/api/products/${id}`, 'DELETE');
            setDeleteTarget(null);
            router.reload({ only: ['products'] });
        } finally {
            setDeleting(null);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Products
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage your inventory — track stock, pricing, and
                            categories.
                        </p>
                    </div>
                    <Link href="/products/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New Product
                        </Button>
                    </Link>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Package className="size-4" />
                            Total Products
                        </div>
                        <p className="text-3xl font-bold">{products.length}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="size-4 rounded-full bg-green-500" />
                            In Stock
                        </div>
                        <p className="text-3xl font-bold text-green-600">
                            {inStockCount}
                        </p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="size-4 rounded-full bg-red-500" />
                            Out of Stock
                        </div>
                        <p className="text-3xl font-bold text-red-600">
                            {outOfStockCount}
                        </p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <DollarSign className="size-4" />
                            Total Value
                        </div>
                        <p className="text-3xl font-bold">
                            {totalValue.toLocaleString('en-US', {
                                style: 'currency',
                                currency: 'USD',
                            })}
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

                        {/* Search */}
                        <div className="relative min-w-[180px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, SKU..."
                                className="h-8 pl-8 text-sm"
                            />
                        </div>

                        {/* Stock filter */}
                        <select
                            value={stockFilter}
                            onChange={(e) =>
                                setStockFilter(
                                    e.target.value as Product['stock'] | 'all',
                                )
                            }
                            className="h-8 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                        >
                            <option value="all">All statuses</option>
                            <option value="in_stock">In Stock</option>
                            <option value="out_of_stock">Out of Stock</option>
                            <option value="pre_order">Pre-order</option>
                        </select>

                        {/* Category filter */}
                        {categories.length > 0 && (
                            <select
                                value={categoryFilter}
                                onChange={(e) =>
                                    setCategoryFilter(e.target.value)
                                }
                                className="h-8 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                            >
                                <option value="">All categories</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={String(c.id)}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        {/* Price range */}
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                                Price ≥
                            </span>
                            <Input
                                type="number"
                                min={0}
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                placeholder="0"
                                className="h-8 w-20 text-sm"
                            />
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                                ≤
                            </span>
                            <Input
                                type="number"
                                min={0}
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                placeholder="Any"
                                className="h-8 w-20 text-sm"
                            />
                        </div>

                        {isFiltered && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearFilters}
                                className="h-8 gap-1.5 text-muted-foreground"
                            >
                                <X className="size-3.5" /> Clear
                            </Button>
                        )}

                        <span className="ml-auto text-xs text-muted-foreground">
                            {filtered.length} of {products.length} shown
                        </span>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b px-5 py-4">
                        <h2 className="text-sm font-semibold">All Products</h2>
                    </div>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40">
                                <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                                    #
                                </th>
                                <th className="px-5 py-3 text-left font-medium text-muted-foreground">
                                    <button
                                        onClick={() => toggleSort('sku')}
                                        className="flex items-center gap-1 transition-colors hover:text-foreground"
                                    >
                                        SKU
                                        <ArrowUpDown
                                            className={`size-3.5 ${sortBy === 'sku' ? 'text-primary' : 'opacity-40'}`}
                                        />
                                    </button>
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
                                    Category
                                </th>
                                <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                                    <button
                                        onClick={() => toggleSort('price')}
                                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                                    >
                                        Price
                                        <ArrowUpDown
                                            className={`size-3.5 ${sortBy === 'price' ? 'text-primary' : 'opacity-40'}`}
                                        />
                                    </button>
                                </th>
                                <th className="px-5 py-3 text-center font-medium text-muted-foreground">
                                    Qty
                                </th>
                                <th className="px-5 py-3 text-center font-medium text-muted-foreground">
                                    Status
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
                                        colSpan={8}
                                        className="py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Package className="size-8 opacity-30" />
                                            {products.length === 0 ? (
                                                <>
                                                    <p className="text-sm">
                                                        No products yet.
                                                    </p>
                                                    <Link href="/products/create">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="mt-1"
                                                        >
                                                            Add your first
                                                            product
                                                        </Button>
                                                    </Link>
                                                </>
                                            ) : (
                                                <>
                                                    <p className="text-sm">
                                                        No products match your
                                                        filters.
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
                                filtered.map((product, idx) => (
                                    <tr
                                        key={product.id}
                                        className="border-b last:border-0 hover:bg-muted/30"
                                    >
                                        <td className="px-5 py-3 text-muted-foreground">
                                            {idx + 1}
                                        </td>
                                        <td className="px-5 py-3 font-mono text-xs">
                                            {product.sku}
                                        </td>
                                        <td className="px-5 py-3 font-medium">
                                            {product.name}
                                        </td>
                                        <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">
                                            {product.category ? (
                                                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                                                    {product.category.name}
                                                </span>
                                            ) : (
                                                <span className="text-xs italic">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 text-right font-medium">
                                            {product.price.toLocaleString(
                                                'en-US',
                                                {
                                                    style: 'currency',
                                                    currency: 'USD',
                                                },
                                            )}
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-6"
                                                    disabled={updatingQty === product.id || product.quantity <= 0}
                                                    onClick={() => updateQuantity(product.id, -1)}
                                                >
                                                    <Minus className="size-3" />
                                                </Button>
                                                <span className="w-8 text-center text-sm font-medium tabular-nums">
                                                    {product.quantity}
                                                </span>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-6"
                                                    disabled={updatingQty === product.id}
                                                    onClick={() => updateQuantity(product.id, 1)}
                                                >
                                                    <Plus className="size-3" />
                                                </Button>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-center">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${stockColors[product.stock]}`}
                                            >
                                                {stockLabels[product.stock]}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/products/${product.id}`}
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
                                                    href={`/products/${product.id}/edit`}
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
                                                        deleting === product.id
                                                    }
                                                    onClick={() =>
                                                        setDeleteTarget(product)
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

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Product</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <span className="font-medium text-foreground">{deleteTarget?.name}</span>? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button
                            variant="destructive"
                            disabled={deleting === deleteTarget?.id}
                            onClick={() => deleteTarget && handleDelete(deleteTarget.id)}
                        >
                            {deleting === deleteTarget?.id ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
