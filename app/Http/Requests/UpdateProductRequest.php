<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'sku'         => ['required', 'string', 'max:100', Rule::unique('product', 'sku')->ignore($this->route('product')->id)],
            'name'        => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price'       => ['required', 'numeric', 'min:0'],
            'stock'       => ['required', Rule::in(['in_stock', 'out_of_stock', 'pre_order'])],
            'category_id' => ['required', 'integer', 'exists:category,id'],
            'image'       => ['nullable', 'string', 'max:500'],
        ];
    }
}
