<?php

namespace PimOudeVeldhuis\Tooltip;

use Illuminate\Support\ServiceProvider;
use Laravel\Nova\Events\ServingNova;
use Laravel\Nova\Fields\Field;
use Laravel\Nova\Menu\MenuItem;
use Laravel\Nova\Nova;

class ToolTipServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        Field::macro('tooltip', function (string $text) {
            return $this->withMeta(['tooltip' => $text]);
        });

        MenuItem::macro('tooltip', function (string $text) {
            return $this->data(array_replace($this->data ?? [], ['tooltip' => $text]));
        });
    }

    public function boot(): void
    {
        Nova::serving(static function (ServingNova $event): void {
            Nova::script('tooltip', __DIR__.'/../dist/js/tool.js');
        });
    }
}
