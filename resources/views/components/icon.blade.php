@props(['name', 'size' => 24, 'strokeWidth' => 2])
@php($icons = require resource_path('data/portfolio-icons.php'))
<svg {{ $attributes->merge([
    'width' => $size, 'height' => $size, 'viewBox' => '0 0 24 24',
    'fill' => 'none', 'stroke' => 'currentColor', 'stroke-width' => $strokeWidth,
    'stroke-linecap' => 'round', 'stroke-linejoin' => 'round', 'aria-hidden' => 'true',
]) }} xmlns="http://www.w3.org/2000/svg">{!! $icons[$name] !!}</svg>
