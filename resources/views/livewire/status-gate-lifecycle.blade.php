{{ view()->file(base_path('src/content/vault/status-gate-lifecycle/view.blade.php'), [
    'steps' => $steps,
    'legal' => $legal,
    'requirements' => $requirements,
    'held' => $held,
    'editing' => $editing,
    'target' => $target,
    'version' => $version,
    'expected' => $expected,
    'notice' => $notice,
]) }}
