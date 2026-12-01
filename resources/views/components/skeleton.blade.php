@props(['type' => 'list', 'rows' => 4, 'columns' => 1])

@if ($type === 'table')
    @for ($row = 0; $row < $rows; $row++)
        <tr class="mb-skeleton-table-row" aria-hidden="true">
            @for ($column = 0; $column < $columns; $column++)
                <td><span class="mb-skeleton-line {{ $column === 0 ? 'is-medium' : 'is-short' }}"></span></td>
            @endfor
        </tr>
    @endfor
@elseif ($type === 'cards')
    <div class="mb-skeleton-grid" aria-hidden="true">
        @for ($row = 0; $row < $rows; $row++)
            <div class="mb-skeleton-card">
                <div class="mb-skeleton-card-head"><span class="mb-skeleton-circle"></span><span class="mb-skeleton-line is-medium"></span></div>
                <span class="mb-skeleton-line is-long"></span>
                <span class="mb-skeleton-line is-medium"></span>
                <span class="mb-skeleton-line is-short"></span>
            </div>
        @endfor
    </div>
@else
    <div class="mb-skeleton-stack" aria-hidden="true">
        @for ($row = 0; $row < $rows; $row++)
            <div class="mb-skeleton-list-item">
                <span class="mb-skeleton-circle"></span>
                <div class="mb-skeleton-list-copy">
                    <span class="mb-skeleton-line is-medium"></span>
                    <span class="mb-skeleton-line is-long"></span>
                </div>
            </div>
        @endfor
    </div>
@endif
