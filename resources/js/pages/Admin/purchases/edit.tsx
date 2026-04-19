import { Head, router } from '@inertiajs/react';
import { DollarSign, Package, ShoppingCart, Truck } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Supplier = { id: number; name: string };
type Product = { id: number; name: string; sku: string };

type Purchase = {
    id: number;
    supplier_id: number;
    product_id: number;
    quantity: number;
    total_price: number;
    supplier: Supplier | null;
    product: Product | null;
};

type FormErrors = {
    supplier_id?: string;
    product_id?: string;
    quantity?: string;
    total_price?: string;
};

export default function PurchaseEdit({
    purchase,
    suppliers,
    products,
}: {
    purchase: Purchase;
    suppliers: Supplier[];
    products: Product[];
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Purchases', href: '/purchases' },
        {
            title: `Purchase #${purchase.id}`,
            href: `/purchases/${purchase.id}`,
        },
        { title: 'Edit', href: `/purchases/${purchase.id}/edit` },
    ];

    const [form, setForm] = useState({
        supplier_id: String(purchase.supplier_id),
        product_id: String(purchase.product_id),
        quantity: String(purchase.quantity),
        total_price: String(purchase.total_price),
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    function set(field: keyof typeof form) {
        return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));
    }

    const selectedProduct = products.find(
        (p) => String(p.id) === form.product_id,
    );
    const selectedSupplier = suppliers.find(
        (s) => String(s.id) === form.supplier_id,
    );

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErrors({});
        setProcessing(true);
        try {
            await apiFetch(`/api/purchases/${purchase.id}`, 'PUT', {
                supplier_id: Number(form.supplier_id),
                product_id: Number(form.product_id),
                quantity: Number(form.quantity),
                total_price: Number(form.total_price),
            });
            router.visit('/purchases');
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Purchase #${purchase.id}`} />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Edit Purchase #{purchase.id}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Update the purchase details below.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        <div className="rounded-xl border bg-card">
                            <div className="border-b px-6 py-4">
                                <h2 className="font-semibold">
                                    Purchase details
                                </h2>
                            </div>

                            <form onSubmit={submit} className="space-y-5 p-6">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {/* Supplier */}
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="supplier_id">
                                            Supplier{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <select
                                            id="supplier_id"
                                            value={form.supplier_id}
                                            onChange={set('supplier_id')}
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                            aria-invalid={!!errors.supplier_id}
                                        >
                                            <option value="">
                                                Select a supplier…
                                            </option>
                                            {suppliers.map((s) => (
                                                <option key={s.id} value={s.id}>
                                                    {s.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.supplier_id}
                                        />
                                    </div>

                                    {/* Product */}
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="product_id">
                                            Product{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <select
                                            id="product_id"
                                            value={form.product_id}
                                            onChange={set('product_id')}
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                            aria-invalid={!!errors.product_id}
                                        >
                                            <option value="">
                                                Select a product…
                                            </option>
                                            {products.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} ({p.sku})
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.product_id}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    {/* Quantity */}
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="quantity">
                                            Quantity{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="quantity"
                                            type="number"
                                            min={1}
                                            value={form.quantity}
                                            onChange={set('quantity')}
                                            aria-invalid={!!errors.quantity}
                                        />
                                        <InputError message={errors.quantity} />
                                    </div>

                                    {/* Total Price */}
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="total_price">
                                            Total Price{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="total_price"
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            value={form.total_price}
                                            onChange={set('total_price')}
                                            aria-invalid={!!errors.total_price}
                                        />
                                        <InputError
                                            message={errors.total_price}
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? 'Saving…'
                                            : 'Save Changes'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() =>
                                            router.visit(
                                                `/purchases/${purchase.id}`,
                                            )
                                        }
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="flex flex-col gap-4">
                        <div className="rounded-xl border bg-card p-5">
                            <h3 className="mb-4 text-sm font-semibold">
                                Preview
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Truck className="size-4 shrink-0" />
                                    <span className="font-medium text-foreground">
                                        {selectedSupplier?.name ??
                                            'No supplier selected'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Package className="size-4 shrink-0" />
                                    <span className="font-medium text-foreground">
                                        {selectedProduct
                                            ? `${selectedProduct.name} (${selectedProduct.sku})`
                                            : 'No product selected'}
                                    </span>
                                </div>
                                {form.quantity && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <ShoppingCart className="size-4 shrink-0" />
                                        <span className="font-medium text-foreground">
                                            {form.quantity} unit
                                            {Number(form.quantity) !== 1
                                                ? 's'
                                                : ''}
                                        </span>
                                    </div>
                                )}
                                {form.total_price && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <DollarSign className="size-4 shrink-0" />
                                        <span className="font-medium text-foreground">
                                            $
                                            {Number(form.total_price).toFixed(
                                                2,
                                            )}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
