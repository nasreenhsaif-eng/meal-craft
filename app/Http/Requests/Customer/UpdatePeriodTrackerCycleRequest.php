<?php

namespace App\Http\Requests\Customer;

use App\Enums\CustomerSex;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePeriodTrackerCycleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null || ! $user->canAccessCustomerPortal()) {
            return false;
        }

        return $user->customerProfile?->sex === CustomerSex::Female;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'logged_periods' => ['present', 'array', 'min:1'],
            'logged_periods.*.start' => ['required', 'date_format:Y-m-d'],
            'logged_periods.*.end' => ['required', 'date_format:Y-m-d', 'after_or_equal:logged_periods.*.start'],
        ];
    }
}
