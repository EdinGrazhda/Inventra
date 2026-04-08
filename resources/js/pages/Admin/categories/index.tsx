import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    Eye,
    Layers,
    Pencil,
    Plus,
    Search,
    SlidersHorizontal,
    Tag,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Category = {
    id: number;
    name: string;
    description: string | null;
    products_count: number;
    created_at: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Categories', href: '/categories' },
];

export default function CategoriesIndex({
    categories,
}: {
    categories: Category[];
}) {
    const [deleting, setDeleting] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<
        'name' | 'products_count' | 'created_at'
    >('created_at');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
    const [minProducts, setMinProducts] = useState('');
    const [maxProducts, setMaxProducts] = useState('');

    const totalProducts = categories.reduce((s, c) => s + c.products_count, 0);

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
        setMinProducts('');
        setMaxProducts('');
        setSortBy('created_at');
        setSortDir('desc');
    }

    const isFiltered =
        search !== '' || minProducts !== '' || maxProducts !== '';

    const filtered = useMemo(() => {
        let rows = [...categories];

        if (search.trim()) {
            const q = search.toLowerCase();
            rows = rows.filter(
                (c) =>
                    c.name.toLowerCase().includes(q) ||
                    (c.description ?? '').toLowerCase().includes(q),
            );
        }

        if (minProducts !== '') {
            rows = rows.filter((c) => c.products_count >= Number(minProducts));
        }
        if (maxProducts !== '') {
            rows = rows.filter((c) => c.products_count <= Number(maxProducts));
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
    }, [categories, search, sortBy, sortDir, minProducts, maxProducts]);

    async function handleDelete(id: number, name: string) {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
        setDeleting(id);
        try {
            await apiFetch(`/api/categories/${id}`, 'DELETE');
            router.reload({ only: ['categories'] });
        } finally {
            setDeleting(null);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Categories
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage and organise your product categories.
                        </p>
                    </div>
                    <Link href="/categories/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New Category
                        </Button>
                    </Link>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Tag className="size-4" />
                            Total Categories
                        </div>
                        <p className="text-3xl font-bold">
                            {categories.length}
                        </p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Layers className="size-4" />
                            Total Products
                        </div>
                        <p className="text-3xl font-bold">{totalProducts}</p>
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
                                placeholder="Search name or description..."
                                className="h-8 pl-8 text-sm"
                            />
                        </div>

                        {/* Min products */}
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                                Products ≥
                            </span>
                            <Input
                                type="number"
                                min={0}
                                value={minProducts}
                                onChange={(e) => setMinProducts(e.target.value)}
                                placeholder="0"
                                className="h-8 w-20 text-sm"
                            />
                        </div>

                        {/* Max products */}
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                                ≤
                            </span>
                            <Input
                                type="number"
                                min={0}
                                value={maxProducts}
                                onChange={(e) => setMaxProducts(e.target.value)}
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
                            {filtered.length} of {categories.length} shown
                        </span>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b px-5 py-4">
                        <h2 className="text-sm font-semibold">
                            All Categories
                        </h2>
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
                                    Description
                                </th>
                                <th className="px-5 py-3 text-center font-medium text-muted-foreground">
                                    <button
                                        onClick={() =>
                                            toggleSort('products_count')
                                        }
                                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                                    >
                                        Products
                                        <ArrowUpDown
                                            className={`size-3.5 ${sortBy === 'products_count' ? 'text-primary' : 'opacity-40'}`}
                                        />
                                    </button>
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
                                        colSpan={5}
                                        className="py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Tag className="size-8 opacity-30" />
                                            {categories.length === 0 ? (
                                                <>
                                                    <p className="text-sm">
                                                        No categories yet.
                                                    </p>
                                                    <Link href="/categories/create">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="mt-1"
                                                        >
                                                            Create one
                                                        </Button>
                                                    </Link>
                                                </>
                                            ) : (
                                                <>
                                                    <p className="text-sm">
                                                        No categories match your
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
                                filtered.map((cat) => (
                                    <tr
                                        key={cat.id}
                                        className="border-b transition-colors last:border-0 hover:bg-muted/20"
                                    >
                                        <td className="px-5 py-3.5 text-xs text-muted-foreground">
                                            {cat.id}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium">
                                            {cat.name}
                                        </td>
                                        <td className="hidden max-w-xs truncate px-5 py-3.5 text-muted-foreground md:table-cell">
                                            {cat.description ?? (
                                                <span className="italic opacity-50">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                                {cat.products_count}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/categories/${cat.id}`}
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
                                                    href={`/categories/${cat.id}/edit`}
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
                                                        deleting === cat.id
                                                    }
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        handleDelete(
                                                            cat.id,
                                                            cat.name,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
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
