import { Head, Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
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
                <div className="flex items-center justify-between">
                    <Heading
                        title="Categories"
                        description="Manage product categories"
                    />
                    <Link href="/categories/create">
                        <Button>
                            <Plus className="mr-2 size-4" />
                            New Category
                        </Button>
                    </Link>
                </div>

                <div className="rounded-xl border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40">
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    #
                                </th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    Name
                                </th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    Description
                                </th>
                                <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                                    Products
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        No categories yet. Create one to get
                                        started.
                                    </td>
                                </tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr
                                        key={cat.id}
                                        className="border-b transition-colors last:border-0 hover:bg-muted/20"
                                    >
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {cat.id}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            {cat.name}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {cat.description ?? (
                                                <span className="italic">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                                {cat.products_count}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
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
                                                    className="text-destructive hover:text-destructive"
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
