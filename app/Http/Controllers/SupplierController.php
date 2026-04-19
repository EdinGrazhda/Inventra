<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\UpdateSupplierRequest;
use App\Models\Supplier;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    public function index(): Response
    {
        try {
            $suppliers = Supplier::latest()->get();
        } catch (\Throwable $e) {
            Log::error('Failed to load suppliers', ['error' => $e->getMessage()]);

            return Inertia::render('Admin/supplier/index', ['suppliers' => []]);
        }

        return Inertia::render('Admin/supplier/index', [
            'suppliers' => $suppliers,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/supplier/create');
    }

    public function store(StoreSupplierRequest $request)
    {
        try {
            Supplier::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to create supplier', ['error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not create supplier. Please try again.']);
        }

        return redirect()->route('suppliers.index');
    }

    public function show(Supplier $supplier): Response
    {
        return Inertia::render('Admin/supplier/show', [
            'supplier' => $supplier,
        ]);
    }

    public function edit(Supplier $supplier): Response
    {
        return Inertia::render('Admin/supplier/edit', [
            'supplier' => $supplier,
        ]);
    }

    public function update(UpdateSupplierRequest $request, Supplier $supplier)
    {
        try {
            $supplier->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to update supplier', ['id' => $supplier->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not update supplier. Please try again.']);
        }

        return redirect()->route('suppliers.index');
    }

    public function destroy(Supplier $supplier)
    {
        try {
            $supplier->delete();
        } catch (\Throwable $e) {
            Log::error('Failed to delete supplier', ['id' => $supplier->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not delete supplier.']);
        }

        return redirect()->route('suppliers.index');
    }
}
