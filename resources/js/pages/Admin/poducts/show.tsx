import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Boxes,
    CalendarDays,
    Clock,
    DollarSign,
    Pencil,
    Tag,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
    updated_at: string;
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

export default function ProductsShow({ product }: { product: Product }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Products', href: '/products' },
        { title: product.name, href: `/products/${product.id}` },
    ];

    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        if (!confirm(`Delete "${product.name}"? This cannot be undone.`))
            return;
        setDeleting(true);
        try {
            await apiFetch(`/api/products/${product.id}`, 'DELETE');
            router.visit('/products');
        } finally {
            setDeleting(false);
        }
    }

    const created = new Date(product.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
    const updated = new Date(product.updated_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={product.name} />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <a href="/products">
                            <Button variant="outline" size="icon">
                                <ArrowLeft className="size-4" />
                            </Button>
                        </a>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold tracking-tight">
                                    {product.name}
                                </h1>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${stockColors[product.stock]}`}
                                >
                                    {stockLabels[product.stock]}
                                </span>
                            </div>
                            <p className="mt-0.5 font-mono text-sm text-muted-foreground">
                                SKU: {product.sku}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/products/${product.id}/edit`}>
                            <Button variant="outline">
                                <Pencil className="mr-2 size-4" /> Edit
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDelete}
                        >
                            <Trash2 className="mr-2 size-4" />
                            {deleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Main content */}
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        {/* Product image */}
                        {product.image && (
                            <div className="overflow-hidden rounded-xl border bg-card">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-64 w-full object-cover"
                                    onError={(e) => {
                                        (
                                            e.target as HTMLImageElement
                                        ).parentElement!.style.display = 'none';
                                    }}
                                />
                            </div>
                        )}

                        {/* Description */}
                        <div className="rounded-xl border bg-card p-6">
                            <h2 className="mb-3 text-sm font-semibold">
                                Description
                            </h2>
                            {product.description ? (
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {product.description}
                                </p>
                            ) : (
                                <p className="text-sm text-muted-foreground italic">
                                    No description provided.
                                </p>
                            )}
                        </div>

                        {/* Key stats */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <DollarSign className="size-4" />
                                    Price
                                </div>
                                <p className="text-3xl font-bold">
                                    {product.price.toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'USD',
                                    })}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <Boxes className="size-4" />
                                    Quantity
                                </div>
                                <p className="text-3xl font-bold">
                                    {product.quantity}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <Tag className="size-4" />
                                    Category
                                </div>
                                {product.category ? (
                                    <Link
                                        href={`/categories/${product.category.id}`}
                                        className="text-lg font-semibold hover:underline"
                                    >
                                        {product.category.name}
                                    </Link>
                                ) : (
                                    <p className="text-lg text-muted-foreground italic">
                                        Uncategorised
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="flex flex-col gap-5">
                        {/* Meta */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-4 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Details
                            </p>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2.5 text-sm">
                                    <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="text-muted-foreground">
                                        Created
                                    </span>
                                    <span className="ml-auto font-medium">
                                        {created}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2.5 text-sm">
                                    <Clock className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="text-muted-foreground">
                                        Updated
                                    </span>
                                    <span className="ml-auto font-medium">
                                        {updated}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick actions */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-4 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Quick Actions
                            </p>
                            <div className="flex flex-col gap-2">
                                <Link
                                    href={`/products/${product.id}/edit`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Pencil className="size-4" /> Edit
                                        product
                                    </Button>
                                </Link>
                                <Link
                                    href="/products/create"
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Tag className="size-4" /> Add another
                                        product
                                    </Button>
                                </Link>
                                {product.category && (
                                    <Link
                                        href={`/categories/${product.category.id}`}
                                        className="w-full"
                                    >
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start gap-2"
                                        >
                                            <Tag className="size-4" /> View
                                            category
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
