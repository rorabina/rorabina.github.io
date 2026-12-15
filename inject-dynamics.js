function orderSettingScripts(scripts) {
  const priorityOrder = [
    'settings/dark-mode-core-setting.js',
    'settings/dark-mode-rules-setting.js',
    'settings/image-section-buttons-setting.js',
    'settings/dark-mode-ui-setting.js',
    'settings/glass-nav-setting.js',
    'settings/glass-nav-typography-setting.js',
    'settings/split-nav-menus-setting.js',
    'settings/split-nav-builder-setting.js',
    'settings/split-nav-sync-setting.js'
  ];
  const prioritySet = new Set(priorityOrder);

  const orderedPriority = priorityOrder.filter((script) => scripts.includes(script));
  const sortedRemaining = [...scripts]
    .filter((script) => !prioritySet.has(script))
    .sort((a, b) => a.localeCompare(b));

  return [...orderedPriority, ...sortedRemaining];
}