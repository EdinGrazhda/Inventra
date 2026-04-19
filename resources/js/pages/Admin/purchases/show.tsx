import { Head, Link, router } from '@inertiajs/react';
import {
    DollarSign,
    Package,
    Pencil,
    ShoppingCart,
    Trash2,
    Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
    updated_at: string;
};

export default function PurchaseShow({ purchase }: { purchase: Purchase }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Purchases', href: '/purchases' },
        {
            title: `Purchase #${purchase.id}`,
            href: `/purchases/${purchase.id}`,
        },
    ];

    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        if (!confirm('Delete this purchase? This cannot be undone.')) return;
        setDeleting(true);
        try {
            await apiFetch(`/api/purchases/${purchase.id}`, 'DELETE');
            router.visit('/purchases');
        } finally {
            setDeleting(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Purchase #${purchase.id}`} />

            <div className="p-6">
                <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Purchase #{purchase.id}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Recorded on{' '}
                            {new Date(purchase.created_at).toLocaleDateString()}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/purchases/${purchase.id}/edit`}>
                            <Button variant="outline">
                                <Pencil className="mr-2 size-4" />
                                Edit
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDelete}
                        >
                            <Trash2 className="mr-2 size-4" />
                            {deleting ? 'Deleting…' : 'Delete'}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Supplier */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-4 flex items-center gap-2">
                            <Truck className="size-5 text-muted-foreground" />
                            <h2 className="font-semibold">Supplier</h2>
                        </div>
                        {purchase.supplier ? (
                            <div className="space-y-1">
                                <p className="text-lg font-medium">
                                    {purchase.supplier.name}
                                </p>
                                <Link
                                    href={`/suppliers/${purchase.supplier.id}`}
                                    className="text-sm text-primary hover:underline"
                                >
                                    View supplier &rarr;
                                </Link>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Supplier not found.
                            </p>
                        )}
                    </div>

                    {/* Product */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-4 flex items-center gap-2">
                            <Package className="size-5 text-muted-foreground" />
                            <h2 className="font-semibold">Product</h2>
                        </div>
                        {purchase.product ? (
                            <div className="space-y-1">
                                <p className="text-lg font-medium">
                                    {purchase.product.name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    SKU: {purchase.product.sku}
                                </p>
                                <Link
                                    href={`/products/${purchase.product.id}`}
                                    className="text-sm text-primary hover:underline"
                                >
                                    View product &rarr;
                                </Link>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Product not found.
                            </p>
                        )}
                    </div>

                    {/* Quantity */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-4 flex items-center gap-2">
                            <ShoppingCart className="size-5 text-muted-foreground" />
                            <h2 className="font-semibold">Quantity</h2>
                        </div>
                        <p className="text-3xl font-bold">
                            {purchase.quantity}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            units purchased
                        </p>
                    </div>

                    {/* Total Price */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-4 flex items-center gap-2">
                            <DollarSign className="size-5 text-muted-foreground" />
                            <h2 className="font-semibold">Total Price</h2>
                        </div>
                        <p className="text-3xl font-bold">
                            ${Number(purchase.total_price).toFixed(2)}
                        </p>
                        {purchase.quantity > 0 && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                $
                                {(
                                    Number(purchase.total_price) /
                                    purchase.quantity
                                ).toFixed(2)}{' '}
                                per unit
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-4 text-xs text-muted-foreground">
                    Last updated:{' '}
                    {new Date(purchase.updated_at).toLocaleString()}
                </div>
            </div>
        </AppLayout>
    );
}
