<?php

if (!defined('B_PROLOG_INCLUDED') || B_PROLOG_INCLUDED !== true)
{
    die();
}

use Bitrix\Main\EventManager;
use Bitrix\Main\Localization\Loc;
use Bitrix\Main\ModuleManager;

Loc::loadMessages(__FILE__);

class maximapridex_taskchecklistnoautocomplete extends CModule
{
    public $MODULE_ID = 'maximapridex.taskchecklistnoautocomplete';
    public $MODULE_VERSION;
    public $MODULE_VERSION_DATE;
    public $MODULE_NAME;
    public $MODULE_DESCRIPTION;
    public $PARTNER_NAME;
    public $PARTNER_URI = '';

    public function __construct()
    {
        $arModuleVersion = [];
        require __DIR__ . '/version.php';

        $this->MODULE_VERSION = $arModuleVersion['VERSION'];
        $this->MODULE_VERSION_DATE = $arModuleVersion['VERSION_DATE'];
        $this->MODULE_NAME = Loc::getMessage('MP_TCNA_NAME');
        $this->MODULE_DESCRIPTION = Loc::getMessage('MP_TCNA_DESCRIPTION');
        $this->PARTNER_NAME = Loc::getMessage('MP_TCNA_PARTNER');
    }

    public function DoInstall()
    {
        if (!ModuleManager::isModuleInstalled('tasks') ||
            !is_file($_SERVER['DOCUMENT_ROOT'] . '/bitrix/js/tasks/v2/lib/check-list-completion-prompt/config.php'))
        {
            throw new \RuntimeException(Loc::getMessage('MP_TCNA_TASKS_REQUIRED'));
        }

        ModuleManager::registerModule($this->MODULE_ID);

        EventManager::getInstance()->registerEventHandlerCompatible(
            'main',
            'OnProlog',
            $this->MODULE_ID,
            '\\MaximaPridex\\TaskChecklistNoAutocomplete\\Handler',
            'onProlog'
        );
    }

    public function DoUninstall()
    {
        EventManager::getInstance()->unRegisterEventHandler(
            'main',
            'OnProlog',
            $this->MODULE_ID,
            '\\MaximaPridex\\TaskChecklistNoAutocomplete\\Handler',
            'onProlog'
        );

        ModuleManager::unRegisterModule($this->MODULE_ID);
    }
}
