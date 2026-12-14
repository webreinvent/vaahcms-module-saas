<?php namespace VaahCms\Modules\Saas\Libraries\DatabaseManagers;

use VaahCms\Modules\Saas\Entities\Server;
use VaahCms\Modules\Saas\Entities\Tenant;

class LerdMySqlDatabaseManager extends MySqlDatabaseManager
{

    //--------------------------------------------------------
    public function __construct(Server $server, Tenant $tenant=null)
    {
        parent::__construct($server, $tenant);
    }

    //--------------------------------------------------------
    /**
     * In a containerized setup the app and the db live in different
     * containers, so the tenant app connects from the app container's
     * host, not the db server's host — a `@<server host>` account
     * never authenticates there.
     *
     * The app container's IP is also not stable: lerd re-creates the
     * docker network on rebuild and the container gets a new address,
     * which breaks every account pinned to an IP (the old approach
     * detected the client host via SELECT USER() and required manual
     * re-provisioning after each rebuild).
     *
     * lerd-mysql is only reachable from the local docker network, so
     * a wildcard host is safe here and survives any IP change.
     */
    protected function getUserHost()
    {
        return '%';
    }
    //--------------------------------------------------------
    //--------------------------------------------------------

}