import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Trash2,
    Truck,
    User,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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

export default function SupplierShow({ supplier }: { supplier: Supplier }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Suppliers', href: '/suppliers' },
        { title: supplier.name, href: `/suppliers/${supplier.id}` },
    ];

    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        if (!confirm(`Delete "${supplier.name}"? This cannot be undone.`))
            return;
        setDeleting(true);
        try {
            await apiFetch(`/api/suppliers/${supplier.id}`, 'DELETE');
            router.visit('/suppliers');
        } finally {
            setDeleting(false);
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
            <Head title={supplier.name} />
            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <a href="/suppliers">
                            <Button variant="outline" size="icon">
                                <ArrowLeft className="size-4" />
                            </Button>
                        </a>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                {supplier.name}
                            </h1>
                            {supplier.contact_person && (
                                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                                    <User className="size-3.5" />{' '}
                                    {supplier.contact_person}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/suppliers/${supplier.id}/edit`}>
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
                        {/* Contact info */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="size-4" /> Email
                                </div>
                                {supplier.email ? (
                                    <a
                                        href={`mailto:${supplier.email}`}
                                        className="text-sm font-medium break-all hover:underline"
                                    >
                                        {supplier.email}
                                    </a>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Not provided
                                    </p>
                                )}
                            </div>
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <Phone className="size-4" /> Phone
                                </div>
                                {supplier.phone ? (
                                    <p className="text-sm font-medium">
                                        {supplier.phone}
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Not provided
                                    </p>
                                )}
                            </div>
                            <div className="rounded-xl border bg-card p-5">
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <MapPin className="size-4" /> Address
                                </div>
                                {supplier.address ? (
                                    <p className="text-sm font-medium">
                                        {supplier.address}
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Not provided
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="rounded-xl border bg-card p-6">
                            <h2 className="mb-3 text-sm font-semibold">
                                Notes
                            </h2>
                            {supplier.notes ? (
                                <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                                    {supplier.notes}
                                </p>
                            ) : (
                                <p className="text-sm text-muted-foreground italic">
                                    No notes provided.
                                </p>
                            )}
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
                                    href={`/suppliers/${supplier.id}/edit`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Pencil className="size-4" /> Edit
                                        supplier
                                    </Button>
                                </Link>
                                <Link
                                    href="/suppliers/create"
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Truck className="size-4" /> Add another
                                        supplier
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
