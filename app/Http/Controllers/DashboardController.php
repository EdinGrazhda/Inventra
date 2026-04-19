<?php

namespace App\Http\Controllers;

use App\Models\Categories;
use App\Models\Products;
use App\Models\Purchase;
use App\Models\Sale;
use App\Models\Supplier;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        // ── Totals ──────────────────────────────────────────────────────
        $totalProducts   = Products::count();
        $totalCategories = Categories::count();
        $totalSuppliers  = Supplier::count();
        $totalPurchases  = Purchase::count();
        $totalSpend      = (float) Purchase::sum('total_price');
        $outOfStock      = Products::where('stock', 'out_of_stock')->count();
        $inventoryValue  = (float) Products::selectRaw('SUM(price * quantity) as val')->value('val');
        $totalUnits      = (int) Products::sum('quantity');

        // ── Purchases over last 30 days (daily) ─────────────────────────
        $purchasesOverTime = Purchase::selectRaw(
            'DATE(created_at) as date, COUNT(*) as count, SUM(total_price) as spend'
        )
            ->where('created_at', '>=', now()->subDays(29)->startOfDay())
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => [
                'date'  => $r->date,
                'count' => (int) $r->count,
                'spend' => round((float) $r->spend, 2),
            ]);

        // Fill missing days with zeros
        $dateRange = collect();
        for ($i = 29; $i >= 0; $i--) {
            $dateRange->push(now()->subDays($i)->toDateString());
        }
        $purchasesOverTime = $dateRange->map(function ($date) use ($purchasesOverTime) {
            $found = $purchasesOverTime->firstWhere('date', $date);
            return [
                'date'  => $date,
                'count' => $found ? $found['count'] : 0,
                'spend' => $found ? $found['spend'] : 0,
            ];
        })->values();

        // ── Products per category ────────────────────────────────────────
        $productsByCategory = Categories::withCount('products')
            ->orderByDesc('products_count')
            ->get(['id', 'name'])
            ->map(fn ($c) => ['name' => $c->name, 'count' => $c->products_count]);

        // ── Stock status breakdown ───────────────────────────────────────
        $stockStatus = [
            ['name' => 'In Stock',     'value' => Products::where('stock', 'in_stock')->count()],
            ['name' => 'Out of Stock', 'value' => $outOfStock],
        ];

        // ── Top 5 products by purchased quantity ────────────────────────
        $topProductsByQty = Purchase::selectRaw(
            'product_id, SUM(quantity) as total_qty'
        )
            ->with('product:id,name,sku')
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->map(fn ($r) => [
                'name' => $r->product ? "{$r->product->name}" : "Product #{$r->product_id}",
                'qty'  => (int) $r->total_qty,
            ]);

        // ── Top 5 suppliers by total spend ──────────────────────────────
        $topSuppliersBySpend = Purchase::selectRaw(
            'supplier_id, SUM(total_price) as total_spend'
        )
            ->with('supplier:id,name')
            ->groupBy('supplier_id')
            ->orderByDesc('total_spend')
            ->limit(5)
            ->get()
            ->map(fn ($r) => [
                'name'  => $r->supplier ? $r->supplier->name : "Supplier #{$r->supplier_id}",
                'spend' => round((float) $r->total_spend, 2),
            ]);

        // ── Recent purchases ─────────────────────────────────────────────
        $recentPurchases = Purchase::with(['supplier:id,name', 'product:id,name,sku'])
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn ($p) => [
                'id'          => $p->id,
                'supplier'    => $p->supplier?->name ?? '—',
                'product'     => $p->product?->name ?? '—',
                'sku'         => $p->product?->sku ?? '—',
                'quantity'    => $p->quantity,
                'total_price' => $p->total_price,
                'created_at'  => $p->created_at->toDateString(),
            ]);

        // ── Low stock products (quantity 1–5) ────────────────────────────
        $lowStockProducts = Products::where('quantity', '>', 0)
            ->where('quantity', '<=', 5)
            ->with('category:id,name')
            ->orderBy('quantity')
            ->limit(8)
            ->get(['id', 'name', 'sku', 'quantity', 'category_id'])
            ->map(fn ($p) => [
                'id'       => $p->id,
                'name'     => $p->name,
                'sku'      => $p->sku,
                'quantity' => $p->quantity,
                'category' => $p->category?->name ?? '—',
            ]);

        // ── Sales stats ──────────────────────────────────────────────────
        $totalSales     = Sale::count();
        $totalUnitsSold = (int) Sale::sum('quantity');
        $totalRevenue   = (float) Sale::sum('total_price');

        // ── Sales over last 30 days (daily) ─────────────────────────────
        $salesOverTime = Sale::selectRaw(
            'DATE(created_at) as date, COUNT(*) as count, SUM(quantity) as units, SUM(total_price) as revenue'
        )
            ->where('created_at', '>=', now()->subDays(29)->startOfDay())
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => [
                'date'    => $r->date,
                'count'   => (int) $r->count,
                'units'   => (int) $r->units,
                'revenue' => round((float) $r->revenue, 2),
            ]);

        $salesOverTime = $dateRange->map(function ($date) use ($salesOverTime) {
            $found = $salesOverTime->firstWhere('date', $date);
            return [
                'date'    => $date,
                'count'   => $found ? $found['count'] : 0,
                'units'   => $found ? $found['units'] : 0,
                'revenue' => $found ? $found['revenue'] : 0,
            ];
        })->values();

        // ── Recent sales ─────────────────────────────────────────────────
        $recentSales = Sale::with('product:id,name,sku')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn ($s) => [
                'id'          => $s->id,
                'product'     => $s->product?->name ?? '—',
                'sku'         => $s->product?->sku ?? '—',
                'quantity'    => $s->quantity,
                'unit_price'  => $s->unit_price,
                'total_price' => $s->total_price,
                'created_at'  => $s->created_at->toDateString(),
            ]);

        // ── Top 5 products by units sold ─────────────────────────────────
        $topProductsBySales = Sale::selectRaw(
            'product_id, SUM(quantity) as total_qty, SUM(total_price) as total_revenue'
        )
            ->with('product:id,name')
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->map(fn ($r) => [
                'name'    => $r->product ? $r->product->name : "Product #{$r->product_id}",
                'qty'     => (int) $r->total_qty,
                'revenue' => round((float) $r->total_revenue, 2),
            ]);

        return Inertia::render('dashboard', [
            'stats' => [
                'totalProducts'   => $totalProducts,
                'totalCategories' => $totalCategories,
                'totalSuppliers'  => $totalSuppliers,
                'totalPurchases'  => $totalPurchases,
                'totalSpend'      => $totalSpend,
                'outOfStock'      => $outOfStock,
                'inventoryValue'  => $inventoryValue,
                'totalUnits'      => $totalUnits,
                'totalSales'      => $totalSales,
                'totalUnitsSold'  => $totalUnitsSold,
                'totalRevenue'    => $totalRevenue,
            ],
            'purchasesOverTime'   => $purchasesOverTime,
            'salesOverTime'       => $salesOverTime,
            'productsByCategory'  => $productsByCategory,
            'stockStatus'         => $stockStatus,
            'topProductsByQty'    => $topProductsByQty,
            'topSuppliersBySpend' => $topSuppliersBySpend,
            'topProductsBySales'  => $topProductsBySales,
            'recentPurchases'     => $recentPurchases,
            'recentSales'         => $recentSales,
            'lowStockProducts'    => $lowStockProducts,
        ]);
    }
}
