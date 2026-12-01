<?php

use Illuminate\Support\Facades\Blade;

it('renders the requested number of table skeleton rows and cells', function () {
    $html = Blade::render('<x-skeleton type="table" :rows="2" :columns="3" />');

    expect(substr_count($html, 'class="mb-skeleton-table-row"'))->toBe(2)
        ->and(substr_count($html, '<td>'))->toBe(6);
});

it('renders card skeletons with accessible decorative markup', function () {
    $html = Blade::render('<x-skeleton type="cards" :rows="3" />');

    expect(substr_count($html, 'class="mb-skeleton-card"'))->toBe(3)
        ->and($html)->toContain('aria-hidden="true"');
});
