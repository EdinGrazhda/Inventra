import { Head, router } from '@inertiajs/react';
import { BookOpen, CheckCircle2, Layers, Tag } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type FormErrors = { name?: string; description?: string };

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Categories', href: '/categories' },
    { title: 'New Category', href: '/categories/create' },
];

export default function CategoriesCreate() {
    const [form, setForm] = useState({ name: '', description: '' });
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErrors({});
        setProcessing(true);
        try {
            await apiFetch('/api/categories', 'POST', form);
            router.visit('/categories');
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Category" />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">New Category</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Categories group your products and make stock tracking easy.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        <div className="rounded-xl border bg-card">
                            <div className="border-b px-6 py-4">
                                <h2 className="font-semibold">Category details</h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Fill in the fields below to create a new category.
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
                                        placeholder="e.g. Electronics"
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
                                        placeholder="Describe what kind of products belong here..."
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
                                    <Button type="submit" disabled={processing} className="min-w-[140px]">
                                        {processing ? 'Creating...' : 'Create Category'}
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

                        {/* Tips */}
                        <div className="rounded-xl border bg-card p-5">
                            <div className="mb-4 flex items-center gap-2">
                                <BookOpen className="size-4 text-muted-foreground" />
                                <p className="text-sm font-medium">Tips</p>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'Use clear, descriptive names like "Power Tools" or "Beverages".',
                                    'Keep names short — they appear in tables and filters.',
                                    'A good description helps your team quickly identify what belongs here.',
                                ].map((tip) => (
                                    <li key={tip} className="flex items-start gap-2 text-xs text-muted-foreground">
                                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Info */}
                        <div className="rounded-xl border bg-muted/30 p-5">
                            <div className="mb-2 flex items-center gap-2">
                                <Layers className="size-4 text-muted-foreground" />
                                <p className="text-sm font-medium">How categories work</p>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Every product belongs to one category. You can filter, sort, and report on stock
                                levels by category from the dashboard.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
