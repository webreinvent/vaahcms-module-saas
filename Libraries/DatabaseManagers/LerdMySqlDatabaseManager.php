<?php namespace VaahCms\Modules\Saas\Libraries\DatabaseManagers;

use VaahCms\Modules\Saas\Entities\Server;
use VaahCms\Modules\Saas\Entities\Tenant;

class LerdMySqlDatabaseManager extends MySqlDatabaseManager
{

    protected $client_host;

    //--------------------------------------------------------
    public function __construct(Server $server, Tenant $tenant=null)
    {
        parent::__construct($server, $tenant);
    }

    //--------------------------------------------------------
    /**
     * In a containerized setup the app and the db live in different
     * containers, so the tenant app connects from the app container's
     * host, not the db server's host. MySQL matches accounts by the
     * client's host, so the tenant user must be created for the host
     * the app connects from.
     *
     * Detected at runtime: USER() on the server (admin) connection
     * reports the host MySQL sees the app container as, which is the
     * same host every tenant app will present.
     */
    protected function getUserHost()
    {
        if(isset($this->client_host))
        {
            return $this->client_host;
        }

        $this->client_host = $this->server->host;

        try{
            $this->connectToServer();

            $row = $this->server_connection->selectOne('SELECT USER() as client_user');

            if(isset($row) && isset($row->client_user))
            {
                $pos = strrpos($row->client_user, '@');

                if($pos !== false)
                {
                    $host = substr($row->client_user, $pos + 1);

                    if(!empty($host))
                    {
                        $this->client_host = $host;
                    }
                }
            }
        }catch(\Exception $e)
        {
            //keep the server host fallback
        }

        return $this->client_host;
    }
    //--------------------------------------------------------
    //--------------------------------------------------------

}
