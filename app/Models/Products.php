<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Products extends Model
{
    protected $table = 'product';

    protected static function booted(): void
    {
        static::saving(function (Products $product) {
            $product->stock = $product->quantity > 0 ? 'in_stock' : 'out_of_stock';
        });
    }

    protected $fillable = ['name', 'description', 'price', 'quantity', 'sku', 'image', 'stock', 'category_id'];

    protected $casts = [
        'price' => 'float',
        'quantity' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Categories::class, 'category_id', 'id');
    }
}
