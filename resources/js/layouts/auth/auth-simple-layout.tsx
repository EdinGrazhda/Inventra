import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import { Package } from 'lucide-react';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh">
            {/* Left branding panel */}
            <div className="hidden flex-col justify-between bg-[#111827] p-12 text-white lg:flex lg:w-1/2">
                <div className="flex items-center gap-3">
                    <Package className="size-8 text-[#10B981]" />
                    <span className="text-2xl font-bold tracking-tight">
                        Inventra
                    </span>
                </div>
                <div className="space-y-4">
                    <h2 className="text-4xl leading-tight font-bold">
                        Smart Stock
                        <br />
                        Management
                    </h2>
                    <p className="max-w-md text-lg text-gray-400">
                        Track inventory, manage products, and streamline your
                        warehouse operations — all in one place.
                    </p>
                    <div className="flex gap-8 pt-4">
                        <div>
                            <p className="text-3xl font-bold text-[#10B981]">
                                Real-time
                            </p>
                            <p className="text-sm text-gray-400">
                                Stock tracking
                            </p>
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-[#10B981]">
                                Smart
                            </p>
                            <p className="text-sm text-gray-400">Analytics</p>
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-[#10B981]">
                                Secure
                            </p>
                            <p className="text-sm text-gray-400">
                                Data protection
                            </p>
                        </div>
                    </div>
                </div>
                <p className="text-sm text-gray-500">
                    &copy; {new Date().getFullYear()} Inventra. All rights
                    reserved.
                </p>
            </div>

            {/* Right form panel */}
            <div className="flex w-full flex-col items-center justify-center bg-background p-6 md:p-10 lg:w-1/2">
                <div className="w-full max-w-md">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4">
                            <Link
                                href={home()}
                                className="flex items-center gap-2 font-medium lg:hidden"
                            >
                                <Package className="size-8 text-[#10B981]" />
                                <span className="text-xl font-bold">
                                    Inventra
                                </span>
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-2xl font-bold">{title}</h1>
                                <p className="text-sm text-muted-foreground">
                                    {description}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
