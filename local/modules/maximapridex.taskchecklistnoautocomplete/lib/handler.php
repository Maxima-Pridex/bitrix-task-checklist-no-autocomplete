<?php

namespace MaximaPridex\TaskChecklistNoAutocomplete;

if (!defined('B_PROLOG_INCLUDED') || B_PROLOG_INCLUDED !== true)
{
    die();
}

use Bitrix\Main\Page\Asset;
use Bitrix\Main\Page\AssetLocation;
use Bitrix\Main\UI\Extension;

class Handler
{
    public static function onProlog(): void
    {
        global $USER;

        if (!is_object($USER) || !$USER->IsAuthorized() ||
            (defined('ADMIN_SECTION') && ADMIN_SECTION === true) ||
            (defined('REST_API') && REST_API === true))
        {
            return;
        }

        $path = __DIR__ . '/../js/taskchecklistnoautocomplete.js';
        if (!is_readable($path) ||
            !is_file($_SERVER['DOCUMENT_ROOT'] . '/bitrix/js/tasks/v2/lib/check-list-completion-prompt/config.php'))
        {
            return;
        }

        $script = file_get_contents($path);
        if ($script === false || $script === '')
        {
            return;
        }

        try
        {
            // Load early so task controls can use the patched runner immediately.
            Extension::load('tasks.v2.lib.check-list-completion-prompt');
            // The module directory remains inaccessible over HTTP.
            Asset::getInstance()->addString('<script>' . $script . '</script>', true, AssetLocation::AFTER_JS);
        }
        catch (\Throwable $error)
        {
            // Do not break the portal if Bitrix changes the extension API.
            error_log('[TaskChecklistNoAutocomplete] ' . $error->getMessage());
        }
    }
}
