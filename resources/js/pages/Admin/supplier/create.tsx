import { Head, router } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    Mail,
    Phone,
    Truck,
    User,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { apiFetch } from '@/lib/api';
import type { BreadcrumbItem } from '@/types';

type FormErrors = {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    contact_person?: string;
    notes?: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Suppliers', href: '/suppliers' },
    { title: 'New Supplier', href: '/suppliers/create' },
];

export default function SupplierCreate() {
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        contact_person: '',
        notes: '',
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
            await apiFetch('/api/suppliers', 'POST', {
                ...form,
                email: form.email || null,
                phone: form.phone || null,
                address: form.address || null,
                contact_person: form.contact_person || null,
                notes: form.notes || null,
            });
            router.visit('/suppliers');
        } catch (err: unknown) {
            const e = err as { errors?: FormErrors };
            if (e?.errors) setErrors(e.errors);
        } finally {
            setProcessing(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Supplier" />

            <div className="p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">
                        New Supplier
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Add a new supplier to your inventory system.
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
                                    Fill in the fields below to add a new
                                    supplier.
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
                                            placeholder="e.g. Acme Corp"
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
                                            placeholder="e.g. Jane Smith"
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
                                            placeholder="supplier@example.com"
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
                                            placeholder="+1 555 000 0000"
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
                                        placeholder="123 Main St, City, Country"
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
                                        placeholder="Any additional notes about this supplier..."
                                        maxLength={2000}
                                        rows={3}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <InputError message={errors.notes} />
                                </div>

                                <div className="flex items-center justify-between border-t pt-5">
                                    <a
                                        href="/suppliers"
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
                                            : 'Create Supplier'}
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
                            <div className="overflow-hidden rounded-lg border bg-muted/30 p-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                        <Truck className="size-4 text-primary" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">
                                            {form.name || (
                                                <span className="text-muted-foreground italic">
                                                    Supplier name
                                                </span>
                                            )}
                                        </p>
                                        {form.contact_person && (
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <User className="size-3" />{' '}
                                                {form.contact_person}
                                            </p>
                                        )}
                                        {form.email && (
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Mail className="size-3" />{' '}
                                                {form.email}
                                            </p>
                                        )}
                                        {form.phone && (
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Phone className="size-3" />{' '}
                                                {form.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tips */}
                        <div className="rounded-xl border bg-card p-5">
                            <p className="mb-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Tips
                            </p>
                            <ul className="space-y-2.5">
                                {[
                                    {
                                        icon: Building2,
                                        text: "Use the company's official name.",
                                    },
                                    {
                                        icon: User,
                                        text: 'Add a contact person for faster communication.',
                                    },
                                    {
                                        icon: Mail,
                                        text: 'Email is used for order confirmations.',
                                    },
                                    {
                                        icon: CheckCircle2,
                                        text: 'Notes can hold any extra information.',
                                    },
                                ].map(({ icon: Icon, text }) => (
                                    <li
                                        key={text}
                                        className="flex items-start gap-2 text-xs text-muted-foreground"
                                    >
                                        <Icon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                        {text}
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
