<?php

if (!defined('B_PROLOG_INCLUDED') || B_PROLOG_INCLUDED !== true)
{
    die();
}

\Bitrix\Main\Loader::registerAutoLoadClasses('maximapridex.taskchecklistnoautocomplete', [
    'MaximaPridex\\TaskChecklistNoAutocomplete\\Handler' => 'lib/handler.php',
]);
