import { Head, router } from '@inertiajs/react';
import { CalendarDays, Clock, Mail, Phone, Truck, User } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type Supplier = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    contact_person: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
};

type FormErrors = {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    contact_person?: string;
    notes?: string;
};

export default function SupplierEdit({ supplier }: { supplier: Supplier }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Suppliers', href: '/suppliers' },
        { title: supplier.name, href: `/suppliers/${supplier.id}` },
        { title: 'Edit', href: `/suppliers/${supplier.id}/edit` },
    ];

    const [form, setForm] = useState({
        name: supplier.name,
        email: supplier.email ?? '',
        phone: supplier.phone ?? '',
        address: supplier.address ?? '',
        contact_person: supplier.contact_person ?? '',
        notes: supplier.notes ?? '',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    function set(field: keyof typeof form) {
        return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErrors({});
        setProcessing(true);
        try {
            await apiFetch(`/api/suppliers/${supplier.id}`, 'PUT', {
                ...form,
                email: form.email || null,
                phone: form.phone || null,
                address: form.address || null,
                contact_person: form.contact_person || null,
                notes: form.notes || null,
            });
            router.visit(`/suppliers/${supplier.id}`);
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    const created = new Date(supplier.created_at).toLocaleDateString(
        undefined,
        {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        },
    );
    const updated = new Date(supplier.updated_at).toLocaleDateString(
        undefined,
        {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        },
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit — ${supplier.name}`} />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Edit Supplier
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Updating details for{' '}
                        <span className="font-medium text-foreground">
                            {supplier.name}
                        </span>
                        .
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        <div className="rounded-xl border bg-card">
                            <div className="border-b px-6 py-4">
                                <h2 className="font-semibold">
                                    Supplier details
                                </h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Changes are applied as soon as you click
                                    Save.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-5 p-6">
                                <div className="grid gap-5 sm:grid-cols-2">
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
                                            autoFocus
                                            aria-invalid={!!errors.name}
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="contact_person">
                                            Contact Person
                                        </Label>
                                        <Input
                                            id="contact_person"
                                            value={form.contact_person}
                                            onChange={set('contact_person')}
                                            aria-invalid={
                                                !!errors.contact_person
                                            }
                                        />
                                        <InputError
                                            message={errors.contact_person}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={form.email}
                                            onChange={set('email')}
                                            aria-invalid={!!errors.email}
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input
                                            id="phone"
                                            value={form.phone}
                                            onChange={set('phone')}
                                            aria-invalid={!!errors.phone}
                                        />
                                        <InputError message={errors.phone} />
                                    </div>
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        value={form.address}
                                        onChange={set('address')}
                                        aria-invalid={!!errors.address}
                                    />
                                    <InputError message={errors.address} />
                                </div>

                                <div className="grid gap-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="notes">Notes</Label>
                                        <span className="text-xs text-muted-foreground">
                                            {form.notes.length}/2000
                                        </span>
                                    </div>
                                    <textarea
                                        id="notes"
                                        value={form.notes}
                                        onChange={set('notes')}
                                        maxLength={2000}
                                        rows={3}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <InputError message={errors.notes} />
                                </div>

                                <div className="flex items-center justify-between border-t pt-5">
                                    <a
                                        href={`/suppliers/${supplier.id}`}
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
                                            ? 'Saving...'
                                            : 'Save Changes'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="flex flex-col gap-5">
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

                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-4 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Quick Actions
                            </p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href={`/suppliers/${supplier.id}`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Truck className="size-4" /> View
                                        supplier
                                    </Button>
                                </a>
                                <a href="/suppliers/create" className="w-full">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <User className="size-4" /> Add another
                                        supplier
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
