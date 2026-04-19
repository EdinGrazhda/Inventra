import { Head, router } from '@inertiajs/react';
import { BookOpen, CheckCircle2, Package, Tag } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Category = { id: number; name: string };

type FormErrors = {
    sku?: string;
    name?: string;
    description?: string;
    price?: string;
    quantity?: string;
    category_id?: string;
    image?: string;
};

const stockColors: Record<string, string> = {
    in_stock:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    out_of_stock:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/products' },
    { title: 'New Product', href: '/products/create' },
];

export default function ProductsCreate({
    categories,
}: {
    categories: Category[];
}) {
    const [form, setForm] = useState({
        sku: '',
        name: '',
        description: '',
        price: '',
        quantity: '0',
        category_id: '',
        image: '',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    function set(field: keyof typeof form) {
        return (
            e: React.ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
            >,
        ) => setForm((f) => ({ ...f, [field]: e.target.value }));
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErrors({});
        setProcessing(true);
        try {
            await apiFetch('/api/products', 'POST', {
                ...form,
                price: parseFloat(form.price) || 0,
                quantity: parseInt(form.quantity) || 0,
                category_id: form.category_id ? Number(form.category_id) : null,
                image: form.image || null,
                description: form.description || null,
            });
            router.visit('/products');
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    const selectedCategory = categories.find(
        (c) => String(c.id) === form.category_id,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Product" />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">
                        New Product
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Add a new product to your inventory.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        <div className="rounded-xl border bg-card">
                            <div className="border-b px-6 py-4">
                                <h2 className="font-semibold">
                                    Product details
                                </h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Fill in the fields below to add a new
                                    product.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-5 p-6">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="sku">
                                            SKU{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="sku"
                                            value={form.sku}
                                            onChange={set('sku')}
                                            placeholder="e.g. PROD-001"
                                            autoFocus
                                            aria-invalid={!!errors.sku}
                                        />
                                        <InputError message={errors.sku} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="name">
                                            Name{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="name"
                                            value={form.name}
                                            onChange={set('name')}
                                            placeholder="e.g. Wireless Headphones"
                                            aria-invalid={!!errors.name}
                                        />
                                        <InputError message={errors.name} />
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="price">
                                            Price{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                                                $
                                            </span>
                                            <Input
                                                id="price"
                                                type="number"
                                                min={0}
                                                step="0.01"
                                                value={form.price}
                                                onChange={set('price')}
                                                placeholder="0.00"
                                                className="pl-7"
                                                aria-invalid={!!errors.price}
                                            />
                                        </div>
                                        <InputError message={errors.price} />
                                    </div>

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
                                            min={0}
                                            step="1"
                                            value={form.quantity}
                                            onChange={set('quantity')}
                                            placeholder="0"
                                            aria-invalid={!!errors.quantity}
                                        />
                                        <InputError message={errors.quantity} />
                                    </div>
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="category_id">
                                        Category
                                    </Label>
                                    <select
                                        id="category_id"
                                        value={form.category_id}
                                        onChange={set('category_id')}
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                                    >
                                        <option value="">
                                            — No category —
                                        </option>
                                        {categories.map((c) => (
                                            <option
                                                key={c.id}
                                                value={String(c.id)}
                                            >
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.category_id} />
                                </div>

                                <div className="grid gap-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="description">
                                            Description
                                        </Label>
                                        <span className="text-xs text-muted-foreground">
                                            {form.description.length}/1000
                                        </span>
                                    </div>
                                    <textarea
                                        id="description"
                                        value={form.description}
                                        onChange={set('description')}
                                        placeholder="Describe this product..."
                                        maxLength={1000}
                                        rows={3}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <InputError message={errors.description} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="image">Image URL</Label>
                                    <Input
                                        id="image"
                                        type="url"
                                        value={form.image}
                                        onChange={set('image')}
                                        placeholder="https://example.com/image.jpg"
                                        aria-invalid={!!errors.image}
                                    />
                                    <InputError message={errors.image} />
                                </div>

                                <div className="flex items-center justify-between border-t pt-5">
                                    <a
                                        href="/products"
                                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        Cancel
                                    </a>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="min-w-[140px]"
                                    >
                                        {processing
                                            ? 'Creating...'
                                            : 'Create Product'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right panel */}
                    <div className="flex flex-col gap-5">
                        {/* Live preview */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Preview
                            </p>
                            <div className="overflow-hidden rounded-lg border bg-muted/30">
                                {form.image && (
                                    <img
                                        src={form.image}
                                        alt={form.name}
                                        className="h-32 w-full object-cover"
                                        onError={(e) => {
                                            (
                                                e.target as HTMLImageElement
                                            ).style.display = 'none';
                                        }}
                                    />
                                )}
                                <div className="flex items-start gap-3 p-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                        <Package className="size-4 text-primary" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {form.name || (
                                                <span className="text-muted-foreground italic">
                                                    Product name
                                                </span>
                                            )}
                                        </p>
                                        <p className="font-mono text-xs text-muted-foreground">
                                            {form.sku || 'SKU'}
                                        </p>
                                        <div className="mt-2 flex items-center justify-between">
                                            <span className="text-sm font-semibold">
                                                {form.price
                                                    ? `$${parseFloat(form.price).toFixed(2)}`
                                                    : '$0.00'}
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${parseInt(form.quantity) > 0 ? stockColors['in_stock'] : stockColors['out_of_stock']}`}
                                            >
                                                {parseInt(form.quantity) > 0
                                                    ? 'In Stock'
                                                    : 'Out of Stock'}
                                            </span>
                                        </div>
                                        {selectedCategory && (
                                            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Tag className="size-3" />
                                                {selectedCategory.name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tips */}
                        <div className="rounded-xl border bg-card p-5">
                            <div className="mb-4 flex items-center gap-2">
                                <BookOpen className="size-4 text-muted-foreground" />
                                <p className="text-sm font-medium">Tips</p>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'SKU must be unique across all products.',
                                    'Use consistent SKU formats like "CAT-001" for easy scanning.',
                                    'Set the correct stock status so your team knows availability.',
                                    'Assign a category to keep your inventory organised.',
                                ].map((tip) => (
                                    <li
                                        key={tip}
                                        className="flex items-start gap-2 text-xs text-muted-foreground"
                                    >
                                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
