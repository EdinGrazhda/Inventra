import { Head, router } from '@inertiajs/react';
import { CalendarDays, CheckCircle2, Clock, Tag } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Category = {
    id: number;
    name: string;
    description: string | null;
    products_count?: number;
    created_at: string;
    updated_at: string;
};
type FormErrors = { name?: string; description?: string };

export default function CategoriesEdit({ category }: { category: Category }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Categories', href: '/categories' },
        { title: category.name, href: `/categories/${category.id}` },
        { title: 'Edit', href: `/categories/${category.id}/edit` },
    ];

    const [form, setForm] = useState({
        name: category.name,
        description: category.description ?? '',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErrors({});
        setProcessing(true);
        try {
            await apiFetch(`/api/categories/${category.id}`, 'PUT', form);
            router.visit('/categories');
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    const created = new Date(category.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
    const updated = new Date(category.updated_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit — ${category.name}`} />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">Edit Category</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Updating details for{' '}
                        <span className="font-medium text-foreground">{category.name}</span>.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        <div className="rounded-xl border bg-card">
                            <div className="border-b px-6 py-4">
                                <h2 className="font-semibold">Category details</h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Changes are applied as soon as you click Save.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-5 p-6">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="name">
                                        Name <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        value={form.name}
                                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                        autoFocus
                                        aria-invalid={!!errors.name}
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="description">Description</Label>
                                        <span className="text-xs text-muted-foreground">
                                            {form.description.length}/1000
                                        </span>
                                    </div>
                                    <textarea
                                        id="description"
                                        value={form.description}
                                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                        maxLength={1000}
                                        rows={4}
                                        className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <InputError message={errors.description} />
                                </div>

                                <div className="flex items-center justify-between border-t pt-5">
                                    <a
                                        href="/categories"
                                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        Cancel
                                    </a>
                                    <Button type="submit" disabled={processing} className="min-w-[130px]">
                                        {processing ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right panel */}
                    <div className="flex flex-col gap-5">
                        {/* Live preview */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Preview
                            </p>
                            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                    <Tag className="size-4 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {form.name || (
                                            <span className="italic text-muted-foreground">Category name</span>
                                        )}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {form.description || 'No description'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Meta */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Details
                            </p>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2.5 text-sm">
                                    <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="text-muted-foreground">Created</span>
                                    <span className="ml-auto font-medium">{created}</span>
                                </div>
                                <div className="flex items-center gap-2.5 text-sm">
                                    <Clock className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="text-muted-foreground">Last updated</span>
                                    <span className="ml-auto font-medium">{updated}</span>
                                </div>
                                {category.products_count !== undefined && (
                                    <div className="flex items-center gap-2.5 text-sm">
                                        <CheckCircle2 className="size-4 shrink-0 text-muted-foreground" />
                                        <span className="text-muted-foreground">Products</span>
                                        <span className="ml-auto font-medium">{category.products_count}</span>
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
