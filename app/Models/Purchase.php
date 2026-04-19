<?php

namespace App\Models;

use App\Models\Products;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Model;

class Purchase extends Model
{
    protected $table = 'purchase';

    protected $fillable = ['supplier_id', 'product_id', 'quantity', 'total_price'];
    protected $casts = [
        'quantity' => 'integer',
        'total_price' => 'float',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class, 'supplier_id', 'id');
    }

    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'id');
    }
}