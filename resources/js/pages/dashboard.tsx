import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    BarChart3,
    Box,
    DollarSign,
    Package,
    ShoppingCart,
    Tag,
    Truck,
    Warehouse,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

type Stats = {
    totalProducts: number;
    totalCategories: number;
    totalSuppliers: number;
    totalPurchases: number;
    totalSpend: number;
    outOfStock: number;
    inventoryValue: number;
    totalUnits: number;
    totalSales: number;
    totalUnitsSold: number;
    totalRevenue: number;
};

type TimePoint = { date: string; count: number; spend: number };
type SalesTimePoint = {
    date: string;
    count: number;
    units: number;
    revenue: number;
};
type CategoryCount = { name: string; count: number };
type StockSlice = { name: string; value: number };
type TopProduct = { name: string; qty: number };
type TopSoldProduct = { name: string; qty: number; revenue: number };
type TopSupplier = { name: string; spend: number };
type RecentPurchase = {
    id: number;
    supplier: string;
    product: string;
    sku: string;
    quantity: number;
    total_price: number;
    created_at: string;
};
type RecentSale = {
    id: number;
    product: string;
    sku: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    created_at: string;
};
type LowStock = {
    id: number;
    name: string;
    sku: string;
    quantity: number;
    category: string;
};

const PIE_COLORS = ['#22c55e', '#ef4444'];
const BAR_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'];

function StatCard({
    icon: Icon,
    label,
    value,
    sub,
    href,
    color = 'text-primary',
}: {
    icon: React.ElementType;
    label: string;
    value: string | number;
    sub?: string;
    href?: string;
    color?: string;
}) {
    const content = (
        <div className="flex items-start justify-between rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div>
                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                    {value}
                </p>
                {sub && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {sub}
                    </p>
                )}
            </div>
            <div className={`rounded-lg bg-muted p-2.5 ${color}`}>
                <Icon className="size-5" />
            </div>
        </div>
    );
    return href ? <Link href={href}>{content}</Link> : <div>{content}</div>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <h2 className="text-base font-semibold tracking-tight">{children}</h2>
    );
}

export default function Dashboard({
    stats,
    purchasesOverTime,
    salesOverTime,
    productsByCategory,
    stockStatus,
    topProductsByQty,
    topSuppliersBySpend,
    topProductsBySales,
    recentPurchases,
    recentSales,
    lowStockProducts,
}: {
    stats: Stats;
    purchasesOverTime: TimePoint[];
    salesOverTime: SalesTimePoint[];
    productsByCategory: CategoryCount[];
    stockStatus: StockSlice[];
    topProductsByQty: TopProduct[];
    topSuppliersBySpend: TopSupplier[];
    topProductsBySales: TopSoldProduct[];
    recentPurchases: RecentPurchase[];
    recentSales: RecentSale[];
    lowStockProducts: LowStock[];
}) {
    const fmtCurrency = (v: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }).format(v);

    // Shorten date labels to M/D
    const timeData = purchasesOverTime.map((d) => ({
        ...d,
        label: new Date(d.date).toLocaleDateString('en-US', {
            month: 'numeric',
            day: 'numeric',
        }),
    }));

    const salesTimeData = salesOverTime.map((d) => ({
        ...d,
        label: new Date(d.date).toLocaleDateString('en-US', {
            month: 'numeric',
            day: 'numeric',
        }),
    }));

    // Show every ~5th label to avoid crowding
    const xAxisTickFormatter = (_: unknown, index: number) =>
        index % 5 === 0 ? (timeData[index]?.label ?? '') : '';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-8 p-6">
                {/* ── Stat Cards ─────────────────────────────────────── */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        icon={Package}
                        label="Total Products"
                        value={stats.totalProducts}
                        sub={`${stats.outOfStock} out of stock`}
                        href="/products"
                        color="text-violet-500"
                    />
                    <StatCard
                        icon={Tag}
                        label="Categories"
                        value={stats.totalCategories}
                        href="/categories"
                        color="text-blue-500"
                    />
                    <StatCard
                        icon={Truck}
                        label="Suppliers"
                        value={stats.totalSuppliers}
                        href="/suppliers"
                        color="text-orange-500"
                    />
                    <StatCard
                        icon={ShoppingCart}
                        label="Total Purchases"
                        value={stats.totalPurchases}
                        href="/purchases"
                        color="text-green-500"
                    />
                    <StatCard
                        icon={DollarSign}
                        label="Total Spend"
                        value={fmtCurrency(stats.totalSpend)}
                        sub="all time"
                        color="text-emerald-500"
                    />
                    <StatCard
                        icon={Warehouse}
                        label="Inventory Value"
                        value={fmtCurrency(stats.inventoryValue)}
                        sub="price × quantity"
                        color="text-cyan-500"
                    />
                    <StatCard
                        icon={Box}
                        label="Units In Stock"
                        value={stats.totalUnits.toLocaleString()}
                        sub="across all products"
                        color="text-indigo-500"
                    />
                    <StatCard
                        icon={AlertTriangle}
                        label="Out of Stock"
                        value={stats.outOfStock}
                        sub={`of ${stats.totalProducts} products`}
                        href="/products"
                        color="text-red-500"
                    />
                    <StatCard
                        icon={DollarSign}
                        label="Total Revenue"
                        value={fmtCurrency(stats.totalRevenue)}
                        sub={`${stats.totalSales} sales`}
                        color="text-pink-500"
                    />
                    <StatCard
                        icon={ShoppingCart}
                        label="Units Sold"
                        value={stats.totalUnitsSold.toLocaleString()}
                        sub={`${fmtCurrency(stats.totalRevenue)} earned`}
                        color="text-rose-500"
                    />
                </div>

                {/* ── Spend & Purchases Over Time ────────────────────── */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <BarChart3 className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Sales Revenue — Last 30 Days
                            </SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart
                                data={salesTimeData}
                                margin={{
                                    top: 5,
                                    right: 10,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="salesGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#ec4899"
                                            stopOpacity={0.3}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#ec4899"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={xAxisTickFormatter}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={(v) =>
                                        `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                                    }
                                />
                                <Tooltip
                                    formatter={(v: number) => [
                                        `$${v.toFixed(2)}`,
                                        'Revenue',
                                    ]}
                                    labelFormatter={(l) => `Date: ${l}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#ec4899"
                                    strokeWidth={2}
                                    fill="url(#salesGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <ShoppingCart className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Units Sold — Last 30 Days
                            </SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart
                                data={salesTimeData}
                                margin={{
                                    top: 5,
                                    right: 10,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="unitsGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#f43f5e"
                                            stopOpacity={0.3}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#f43f5e"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={xAxisTickFormatter}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    formatter={(v: number) => [v, 'Units Sold']}
                                    labelFormatter={(l) => `Date: ${l}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="units"
                                    stroke="#f43f5e"
                                    strokeWidth={2}
                                    fill="url(#unitsGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Spend & Purchases Over Time ────────────────────── */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <BarChart3 className="size-4 text-muted-foreground" />
                            <SectionTitle>Spend Over Last 30 Days</SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart
                                data={timeData}
                                margin={{
                                    top: 5,
                                    right: 10,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="spendGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#6366f1"
                                            stopOpacity={0.3}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#6366f1"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={xAxisTickFormatter}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={(v) =>
                                        `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                                    }
                                />
                                <Tooltip
                                    formatter={(v: number) => [
                                        `$${v.toFixed(2)}`,
                                        'Spend',
                                    ]}
                                    labelFormatter={(l) => `Date: ${l}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="spend"
                                    stroke="#6366f1"
                                    strokeWidth={2}
                                    fill="url(#spendGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <ShoppingCart className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Purchase Count — Last 30 Days
                            </SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart
                                data={timeData}
                                margin={{
                                    top: 5,
                                    right: 10,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="countGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#22c55e"
                                            stopOpacity={0.3}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#22c55e"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={xAxisTickFormatter}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    formatter={(v: number) => [v, 'Purchases']}
                                    labelFormatter={(l) => `Date: ${l}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#22c55e"
                                    strokeWidth={2}
                                    fill="url(#countGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Category & Stock ───────────────────────────────── */}
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="rounded-xl border bg-card p-5 lg:col-span-2">
                        <div className="mb-4 flex items-center gap-2">
                            <Tag className="size-4 text-muted-foreground" />
                            <SectionTitle>Products by Category</SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart
                                data={productsByCategory}
                                margin={{
                                    top: 5,
                                    right: 10,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    formatter={(v: number) => [v, 'Products']}
                                />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                    {productsByCategory.map((_, i) => (
                                        <Cell
                                            key={i}
                                            fill={
                                                BAR_COLORS[
                                                    i % BAR_COLORS.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Package className="size-4 text-muted-foreground" />
                            <SectionTitle>Stock Status</SectionTitle>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={stockStatus}
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={55}
                                    outerRadius={85}
                                    paddingAngle={3}
                                    dataKey="value"
                                >
                                    {stockStatus.map((_, i) => (
                                        <Cell
                                            key={i}
                                            fill={
                                                PIE_COLORS[
                                                    i % PIE_COLORS.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(v: number, name: string) => [
                                        v,
                                        name,
                                    ]}
                                />
                                <Legend iconType="circle" iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Top Products & Suppliers ───────────────────────── */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Box className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Top 5 Products by Units Purchased
                            </SectionTitle>
                        </div>
                        {topProductsByQty.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No purchase data yet.
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart
                                    layout="vertical"
                                    data={topProductsByQty}
                                    margin={{
                                        top: 0,
                                        right: 20,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        className="stroke-border"
                                    />
                                    <XAxis
                                        type="number"
                                        tick={{ fontSize: 11 }}
                                        allowDecimals={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        tick={{ fontSize: 10 }}
                                        width={110}
                                        tickFormatter={(v: string) =>
                                            v.length > 16
                                                ? v.slice(0, 15) + '…'
                                                : v
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: number) => [v, 'Units']}
                                    />
                                    <Bar
                                        dataKey="qty"
                                        fill="#8b5cf6"
                                        radius={[0, 4, 4, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Truck className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Top 5 Suppliers by Spend
                            </SectionTitle>
                        </div>
                        {topSuppliersBySpend.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No purchase data yet.
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart
                                    layout="vertical"
                                    data={topSuppliersBySpend}
                                    margin={{
                                        top: 0,
                                        right: 20,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        className="stroke-border"
                                    />
                                    <XAxis
                                        type="number"
                                        tick={{ fontSize: 11 }}
                                        tickFormatter={(v) =>
                                            `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                                        }
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        tick={{ fontSize: 10 }}
                                        width={110}
                                        tickFormatter={(v: string) =>
                                            v.length > 16
                                                ? v.slice(0, 15) + '…'
                                                : v
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: number) => [
                                            `$${v.toFixed(2)}`,
                                            'Spend',
                                        ]}
                                    />
                                    <Bar
                                        dataKey="spend"
                                        fill="#f97316"
                                        radius={[0, 4, 4, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* ── Low Stock & Recent Purchases ───────────────────── */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Top Products by Sales */}
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <DollarSign className="size-4 text-muted-foreground" />
                            <SectionTitle>
                                Top 5 Products by Units Sold
                            </SectionTitle>
                        </div>
                        {topProductsBySales.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No sales data yet.
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart
                                    layout="vertical"
                                    data={topProductsBySales}
                                    margin={{
                                        top: 0,
                                        right: 20,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        className="stroke-border"
                                    />
                                    <XAxis
                                        type="number"
                                        tick={{ fontSize: 11 }}
                                        allowDecimals={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        tick={{ fontSize: 10 }}
                                        width={110}
                                        tickFormatter={(v: string) =>
                                            v.length > 16
                                                ? v.slice(0, 15) + '…'
                                                : v
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: number) => [
                                            v,
                                            'Units Sold',
                                        ]}
                                    />
                                    <Bar
                                        dataKey="qty"
                                        fill="#ec4899"
                                        radius={[0, 4, 4, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Recent Sales */}
                    <div className="rounded-xl border bg-card">
                        <div className="flex items-center justify-between border-b px-5 py-4">
                            <div className="flex items-center gap-2">
                                <DollarSign className="size-4 text-muted-foreground" />
                                <SectionTitle>Recent Sales</SectionTitle>
                            </div>
                        </div>
                        {recentSales.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No sales yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-2.5">
                                                Product
                                            </th>
                                            <th className="px-4 py-2.5">Qty</th>
                                            <th className="px-4 py-2.5 text-right">
                                                Unit Price
                                            </th>
                                            <th className="px-4 py-2.5 text-right">
                                                Total
                                            </th>
                                            <th className="px-4 py-2.5 text-right">
                                                Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {recentSales.map((s) => (
                                            <tr
                                                key={s.id}
                                                className="hover:bg-muted/40"
                                            >
                                                <td className="px-4 py-2.5 font-medium">
                                                    {s.product}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    {s.quantity}
                                                </td>
                                                <td className="px-4 py-2.5 text-right text-muted-foreground">
                                                    $
                                                    {Number(
                                                        s.unit_price,
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-medium">
                                                    $
                                                    {Number(
                                                        s.total_price,
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-2.5 text-right text-muted-foreground">
                                                    {s.created_at}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Low Stock & Recent Purchases ───────────────────── */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Low Stock */}
                    <div className="rounded-xl border bg-card">
                        <div className="flex items-center justify-between border-b px-5 py-4">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="size-4 text-amber-500" />
                                <SectionTitle>Low Stock Products</SectionTitle>
                            </div>
                            <Link
                                href="/products"
                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                                View all <ArrowRight className="size-3" />
                            </Link>
                        </div>
                        {lowStockProducts.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                All products are well stocked.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-2.5">
                                                Product
                                            </th>
                                            <th className="px-4 py-2.5">SKU</th>
                                            <th className="px-4 py-2.5">
                                                Category
                                            </th>
                                            <th className="px-4 py-2.5 text-right">
                                                Qty
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {lowStockProducts.map((p) => (
                                            <tr
                                                key={p.id}
                                                className="hover:bg-muted/40"
                                            >
                                                <td className="px-4 py-2.5 font-medium">
                                                    <Link
                                                        href={`/products/${p.id}`}
                                                        className="hover:underline"
                                                    >
                                                        {p.name}
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-2.5 text-muted-foreground">
                                                    {p.sku}
                                                </td>
                                                <td className="px-4 py-2.5 text-muted-foreground">
                                                    {p.category}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                                        {p.quantity}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Recent Purchases */}
                    <div className="rounded-xl border bg-card">
                        <div className="flex items-center justify-between border-b px-5 py-4">
                            <div className="flex items-center gap-2">
                                <ShoppingCart className="size-4 text-muted-foreground" />
                                <SectionTitle>Recent Purchases</SectionTitle>
                            </div>
                            <Link
                                href="/purchases"
                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                                View all <ArrowRight className="size-3" />
                            </Link>
                        </div>
                        {recentPurchases.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No purchases yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-2.5">
                                                Supplier
                                            </th>
                                            <th className="px-4 py-2.5">
                                                Product
                                            </th>
                                            <th className="px-4 py-2.5">Qty</th>
                                            <th className="px-4 py-2.5 text-right">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {recentPurchases.map((p) => (
                                            <tr
                                                key={p.id}
                                                className="hover:bg-muted/40"
                                            >
                                                <td className="px-4 py-2.5 font-medium">
                                                    {p.supplier}
                                                </td>
                                                <td className="px-4 py-2.5 text-muted-foreground">
                                                    {p.product}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    {p.quantity}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-medium">
                                                    $
                                                    {Number(
                                                        p.total_price,
                                                    ).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
