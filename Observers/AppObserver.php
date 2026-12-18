<?php namespace VaahCms\Modules\Saas\Observers;

use VaahCms\Modules\Saas\Entities\App;
use VaahCms\Modules\Saas\Entities\Tenant;

class AppObserver {


    public function created(App $item)
    {
        App::syncAppsWithTenants();
        App::updateCounts($item);
        Tenant::updateCountsForAll();
    }


    public function updated(App $item)
    {
        //
    }


    public function deleted(App $item)
    {
        App::syncAppsWithTenants();
        App::updateCounts($item);
        Tenant::updateCountsForAll();
    }


    public function restored(App $item)
    {
        //
    }


    public function forceDeleted(App $item)
    {
        // No App::updateCounts($item) here: after forceDelete the model no
        // longer exists (exists = false), so save() inside updateCounts would
        // re-insert the row and silently undo the delete.
        App::syncAppsWithTenants();
        Tenant::updateCountsForAll();
    }

}
