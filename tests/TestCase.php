<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->shadowMenuDevelopmentCsv();
    }

    /**
     * Point CSV sync at a copy so feature tests cannot wipe database/data/menu.
     */
    protected function shadowMenuDevelopmentCsv(): void
    {
        $directory = storage_path('framework/testing/menu-csv-shadow');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        foreach ([
            'meals_csv_path' => 'meals.csv',
            'ingredients_csv_path' => 'ingredients.csv',
            'refiner_overrides_path' => 'library_refiner_overrides.php',
        ] as $configKey => $filename) {
            $source = database_path('data/menu/'.$filename);
            $target = $directory.'/'.$filename;

            if (is_file($source)) {
                copy($source, $target);
            }

            config(['menu-development.'.$configKey => $target]);
        }
    }

    protected function skipUnlessFortifyFeature(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
