# Maxima Pridex: Disable Automatic Checklist Completion

[Русский](README.md) · **English**

A free local module for **self-hosted Bitrix24**. Disables the checklist prompt when completing tasks, leaving completed and incomplete checklist items unchanged.

> Source code, not a Bitrix24 Marketplace application. Installation and updates are manual. Test the module on a test task before using it on a production portal.

## How it works

- Hooks `main:OnProlog` on authenticated portal pages.
- Intercepts the shared client-side `checkListCompletionPromptRunner.run` and chooses the native `completeAsIs` action without opening the prompt.
- Preserves native error handling, Definition of Done (DoD) and Bitrix permissions.
- No core modifications, direct database changes or settings. Manual checklist editing is unaffected.
- Falls back to standard behavior with a browser console warning if a compatible action is unavailable.

## Installation and updates (standard BitrixVM, Linux)

### 1. Download and extract

Use the same command for the initial installation and updates. Standard paths and account: `/home/bitrix/www`, `bitrix`.

```bash
(
  set -e
  tmp_dir=$(mktemp -d /tmp/bitrix-task-checklist-no-autocomplete.XXXXXXXX)
  trap 'rm -rf -- "$tmp_dir"' EXIT

  curl -fL --retry 2 -o "$tmp_dir/source.tar.gz" \
    https://github.com/Maxima-Pridex/bitrix-task-checklist-no-autocomplete/archive/refs/heads/main.tar.gz

  tar -xzf "$tmp_dir/source.tar.gz" -C "$tmp_dir" \
    bitrix-task-checklist-no-autocomplete-main/local/modules/maximapridex.taskchecklistnoautocomplete

  source_dir="$tmp_dir/bitrix-task-checklist-no-autocomplete-main/local/modules/maximapridex.taskchecklistnoautocomplete"
  target_dir=/home/bitrix/www/local/modules/maximapridex.taskchecklistnoautocomplete

  sudo install -d -o bitrix -g bitrix -m 755 \
    /home/bitrix/www/local /home/bitrix/www/local/modules "$target_dir"
  sudo cp -a "$source_dir/." "$target_dir/"
  sudo chown -R bitrix:bitrix "$target_dir"
  sudo find "$target_dir" -type d -exec chmod 755 {} +
  sudo find "$target_dir" -type f -exec chmod 644 {} +
)
```

For updates, repeat step 1. Existing registration is preserved; obsolete files are not automatically deleted. Reset PHP OPcache if necessary and reload portal pages.

### 2. Check `/local/` protection

Keep the existing nginx protection for `/local/`. JavaScript is embedded via PHP, so direct HTTP access to the module directory is unnecessary. `.htaccess` protects Apache but not nginx. Verify the virtual host configuration without blocking other browser resources.

### 3. Install the module

As a portal administrator, use **Marketplace → menu (⋯/More) → Install** and install “Maxima Pridex: Disable Automatic Checklist Completion”. Copying files alone does not register the event handler. Reload the browser page afterwards.

### 4. Verify

Look for `[TaskChecklistNoAutocomplete] Patch enabled` in the browser console. Test task cards, lists, Scrum, My Plan, stage changes and parent tasks with incomplete items. Verify DoD confirmation/cancellation, approval workflows, manual item edits, reopening tasks, access errors and sliders. Repeat after Bitrix updates.

## Removal

Uninstall through the portal UI, optionally remove the module directory, and reload all open portal pages/sliders. Previously loaded scripts remain active until reload or closure. Keep nginx security settings.

## Limitations

This is a browser UI customization, not a server-side policy. REST, robots, mobile apps and third-party calls may behave differently. Future versions, composite mode and strict inline-script CSP are not guaranteed compatible. Preloading the native extension on authenticated public pages can add some overhead. Unsupported flows retain standard behavior, which may change checklist items.

License: [MIT](LICENSE).

Related module: [Automatically Add Task Participants from Mentions](https://github.com/Maxima-Pridex/bitrix-task-mentions).

Maxima Pridex is a brand of MTG. Business Solutions.
