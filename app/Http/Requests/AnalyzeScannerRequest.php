<?php

namespace App\Http\Requests;

use App\Enums\ShopRegion;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class AnalyzeScannerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'barcode' => ['nullable', 'string', 'max:32', 'regex:/^[0-9]+$/'],
            'image' => ['nullable', 'file', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
            'region' => ['nullable', 'string', Rule::in(ShopRegion::values())],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $hasBarcode = filled($this->input('barcode'));
                $hasImage = $this->hasFile('image');

                if ($hasBarcode === $hasImage) {
                    $validator->errors()->add(
                        'barcode',
                        'Provide either a barcode or a label photo.',
                    );
                }
            },
        ];
    }
}
