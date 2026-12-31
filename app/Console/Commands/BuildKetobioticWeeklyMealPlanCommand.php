<?php

namespace App\Console\Commands;

use App\Enums\MealPlanSlotType;
use App\Services\KetobioticWeeklyMealPlanBuilder;
use App\Services\KetobioticWeeklyRotationSchedule;
use Illuminate\Console\Command;

class BuildKetobioticWeeklyMealPlanCommand extends Command
{
    protected $signature = 'meals:build-ketobiotic-weekly-plan
                            {--dry-run : Validate the tiers-only schedule and report 1500 kcal daily macros without writing}';

    protected $description = 'Build the 7-day Ketobiotic weekly structured plan from live tiers meal IDs';

    public function handle(KetobioticWeeklyMealPlanBuilder $builder): int
    {
        $this->info('Building Ketobiotic weekly structured meal plan…');

        $preview = $builder->previewDailyMacrosAtReferenceTier();

        $this->table(
            ['Day', 'kcal', 'carbs_g', 'sugar_g', 'fat_g', 'protein_g'],
            array_map(
                fn (array $day): array => [
                    (string) $day['day_number'],
                    (string) $day['kcal'],
                    (string) $day['carbs_g'],
                    (string) $day['sugar_g'],
                    (string) $day['fat_g'],
                    (string) $day['protein_g'],
                ],
                $preview['days'],
            ),
        );

        $this->table(
            ['Daily average @ 1500', 'Value'],
            [
                ['kcal', (string) $preview['average']['kcal']],
                ['carbs_g', (string) $preview['average']['carbs_g']],
                ['sugar_g', (string) $preview['average']['sugar_g']],
                ['fat_g', (string) $preview['average']['fat_g']],
                ['protein_g', (string) $preview['average']['protein_g']],
            ],
        );

        [$dailyProtein, $dailyCarbs, $dailyFat] = $builder->referenceDailyMacros();
        $this->line("Ketobiotic target macros @ 1500: {$dailyProtein} g protein / {$dailyCarbs} g carbs / {$dailyFat} g fat");

        if ($this->option('dry-run')) {
            $slots = $builder->buildSlotPayload();
            $this->info('Dry run complete. '.count($slots).' slots resolved from live tiers IDs. No plan was written.');

            return self::SUCCESS;
        }

        $result = $builder->build();
        $plan = $result['plan'];

        $this->table(
            ['Metric', 'Value'],
            [
                ['Plan ID', (string) $plan->id],
                ['Plan name', $plan->name],
                ['Daily slots (option A)', (string) $result['slots']],
                ['Reference daily calories', (string) KetobioticWeeklyMealPlanBuilder::REFERENCE_DAILY_CALORIES],
            ],
        );

        $this->line('');
        $this->info('Daily menu pattern (breakfast 1 · chia · beef · chicken salad):');
        foreach (range(1, 7) as $day) {
            $this->line(sprintf(
                '  Day %d: %s · %s · %s · %s',
                $day,
                KetobioticWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Breakfast, 1),
                KetobioticWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Breakfast, 2),
                KetobioticWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 1),
                KetobioticWeeklyRotationSchedule::mealNameForDay($day, MealPlanSlotType::Main, 3),
            ));
        }

        return self::SUCCESS;
    }
}
