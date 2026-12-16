<?php

use App\Models\Ingredient;
use App\Models\Meal;
use App\Models\User;
use Database\Seeders\ShopAndScannerSeeder;

test('customer meal detail includes a clean pick when an ingredient matches a shop product', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $user = User::factory()->customer()->create();
    $ingredient = Ingredient::factory()->create(['name' => 'Olive Oil']);
    $meal = Meal::factory()->create(['name' => 'Clean Pick Olive Bowl']);
    $meal->ingredients()->attach($ingredient->id, ['amount_grams' => 15, 'amount' => 15, 'unit' => 'g']);

    $this->actingAs($user)
        ->getJson(route('api.meals.detail-view', $meal))
        ->assertOk()
        ->assertJsonPath('detailView.ingredientItems.0.cleanPick.name', 'Olive Oil')
        ->assertJsonPath('detailView.ingredientItems.0.cleanPick.swap_key', 'olive-oil');
});

test('admin meal detail does not include clean pick payloads', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $admin = User::factory()->create();
    $ingredient = Ingredient::factory()->create(['name' => 'Olive Oil']);
    $meal = Meal::factory()->create(['name' => 'Admin Olive Bowl']);
    $meal->ingredients()->attach($ingredient->id, ['amount_grams' => 15, 'amount' => 15, 'unit' => 'g']);

    $response = $this->actingAs($admin)
        ->getJson(route('api.meals.detail-view', $meal))
        ->assertOk();

    expect($response->json('detailView.ingredientItems'))->toBeNull();
});
