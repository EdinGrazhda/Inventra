import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Product = {
    id: number;
    name: string;
    sku: string;
    price: number;
    stock: 'in_stock' | 'out_of_stock' | 'pre_order';
};

type Category = {
    id: number;
    name: string;
    description: string | null;
    created_at: string;
    products: Product[];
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

export default function CategoriesShow({ category }: { category: Category }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Categories', href: '/categories' },
        { title: category.name, href: `/categories/${category.id}` },
    ];

    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        if (!confirm(`Delete "${category.name}"? This cannot be undone.`))
            return;
        setDeleting(true);
        try {
            await apiFetch(`/api/categories/${category.id}`, 'DELETE');
            router.visit('/categories');
        } finally {
            setDeleting(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={category.name} />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <a href="/categories">
                            <Button variant="outline" size="icon">
                                <ArrowLeft className="size-4" />
                            </Button>
                        </a>
                        <Heading
                            title={category.name}
                            description={
                                category.description ?? 'No description'
                            }
                        />
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/categories/${category.id}/edit`}>
                            <Button variant="outline">
                                <Pencil className="mr-2 size-4" /> Edit
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDelete}
                        >
                            <Trash2 className="mr-2 size-4" />{' '}
                            {deleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground">
                            Total Products
                        </p>
                        <p className="mt-1 text-3xl font-bold">
                            {category.products.length}
                        </p>
                    </div>
                    <div className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground">
                            In Stock
                        </p>
                        <p className="mt-1 text-3xl font-bold text-green-600">
                            {
                                category.products.filter(
                                    (p) => p.stock === 'in_stock',
                                ).length
                            }
                        </p>
                    </div>
                    <div className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground">
                            Out of Stock
                        </p>
                        <p className="mt-1 text-3xl font-bold text-red-600">
                            {
                                category.products.filter(
                                    (p) => p.stock === 'out_of_stock',
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {/* Products Table */}
                <div>
                    <h2 className="mb-3 text-base font-semibold">
                        Products in this category
                    </h2>
                    <div className="rounded-xl border">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40">
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        SKU
                                    </th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                        Price
                                    </th>
                                    <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                                        Stock
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {category.products.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            No products in this category.
                                        </td>
                                    </tr>
                                ) : (
                                    category.products.map((product) => (
                                        <tr
                                            key={product.id}
                                            className="border-b transition-colors last:border-0 hover:bg-muted/20"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {product.sku}
                                            </td>
                                            <td className="px-4 py-3 font-medium">
                                                {product.name}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                $
                                                {Number(product.price).toFixed(
                                                    2,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockColors[product.stock]}`}
                                                >
                                                    {stockLabels[product.stock]}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
