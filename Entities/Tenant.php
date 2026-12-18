<?php namespace VaahCms\Modules\Saas\Entities;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use VaahCms\Modules\Saas\Libraries\DatabaseManagers\DatabaseManager;
use WebReinvent\VaahCms\Entities\Migration;
use WebReinvent\VaahCms\Models\VaahModel;
use WebReinvent\VaahCms\Traits\CrudWithUuidObservantTrait;
use WebReinvent\VaahCms\Models\User;

class Tenant extends VaahModel {

    use SoftDeletes;
    use CrudWithUuidObservantTrait;

    //-------------------------------------------------
    protected $connection= 'mysql';
    //-------------------------------------------------
    protected $table = 'vh_saas_tenants';
    //-------------------------------------------------
    protected $dates = [
        'is_database_created_at',
        'is_database_user_created_at',
        'is_database_user_assigned_at',
        'activated_at',
        'is_deactivated_at',
        'created_at',
        'updated_at',
        'deleted_at'
    ];
    //-------------------------------------------------
    protected $dateFormat = 'Y-m-d H:i:s';
    //-------------------------------------------------
    protected $fillable = [
        'uuid',
        'vh_saas_server_id',
        'name',
        'slug',
        'path',
        'domain',
        'sub_domain',
        'database_name',
        'database_username',
        'database_password',
        'database_sslmode',
        'database_charset',
        'database_collation',
        'is_database_created_at',
        'is_database_user_created_at',
        'is_database_user_assigned_at',
        'activated_at',
        'is_active',
        'is_deactivated_at',
        'notes',
        'meta',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    //-------------------------------------------------
    protected $hidden = [
        //'database_password',
    ];
    //-------------------------------------------------
    protected $appends  = [
        'db_connection_name', 'url', 'new_database_password'
    ];
    //-------------------------------------------------
    /*public function setDatabasePasswordAttribute($value)
    {
        if(isset($value))
        {
            $this->attributes['database_password'] = Crypt::encrypt($value);
        }
    }*/
    //-------------------------------------------------
    public function setDatabaseNameAttribute($value)
    {
        $prefix = env('SAAS_DB_PREFIX');

        if(!empty($prefix))
        {
            $this->attributes['database_name'] = $prefix."_".$value;
        } else {
            $this->attributes['database_name'] = $value;
        }
    }
    //-------------------------------------------------
    public function setDatabaseUsernameAttribute($value)
    {
        $prefix = env('SAAS_DB_PREFIX');

        if(!empty($prefix))
        {
            $this->attributes['database_username'] = $prefix."_".$value;
        } else{
            $this->attributes['database_username'] = $value;
        }
    }
    //-------------------------------------------------
    public function getNewDatabasePasswordAttribute()
    {
        return null;
    }
    //-------------------------------------------------
    public function setMetaAttribute($value)
    {

        if(isset($value['password']))
        {
            $value['password'] = \Crypt::encrypt($value['password']);
        }

        $this->attributes['meta'] = json_encode($value);

    }
    //-------------------------------------------------
    public function getMetaAttribute($value)
    {
        return json_decode($value);
    }
    //-------------------------------------------------
    public function getUrlAttribute()
    {

        $url = "http://";
        if (request()->secure())
        {
            $url = "https://";
        }

        $url .= $this->sub_domain;
        $url .= ".".config('saas.central_domain');

        return $url;
    }
    //-------------------------------------------------
    public function getDbConnectionNameAttribute()
    {
        $name = '';

        if($this->server->slug)
        {
            $name .= $this->server->slug.'-';
        }

        $name .= $this->slug;

        return $name;
    }
    //-------------------------------------------------


    public function createdByUser()
    {
        return $this->belongsTo(User::class,
            'created_by', 'id'
        )->select('id', 'uuid', 'first_name', 'last_name', 'email');
    }

    //-------------------------------------------------
    public function updatedByUser()
    {
        return $this->belongsTo(User::class,
            'updated_by', 'id'
        )->select('id', 'uuid', 'first_name', 'last_name', 'email');
    }

    //-------------------------------------------------
    public function deletedByUser()
    {
        return $this->belongsTo(User::class,
            'deleted_by', 'id'
        )->select('id', 'uuid', 'first_name', 'last_name', 'email');
    }
    //-------------------------------------------------
    public function server()
    {
        return $this->belongsTo(Server::class,
            'vh_saas_server_id', 'id'
        );
    }
    //-------------------------------------------------
    public function apps()
    {
        return $this->belongsToMany( App::class,
            'vh_saas_tenant_apps',
            'vh_saas_tenant_id', 'vh_saas_app_id'
        )->withPivot('version',
            'version_number', 'is_active',
            'last_migrated_at', 'last_seeded_at',
            'created_at', 'updated_at')
            ->wherePivot('is_active', 1);
    }
    //-------------------------------------------------
    public function appsAll()
    {
        return $this->belongsToMany( App::class,
            'vh_saas_tenant_apps',
            'vh_saas_tenant_id', 'vh_saas_app_id'
        )->withPivot('version',
            'version_number', 'is_active',
            'last_migrated_at', 'last_seeded_at',
            'created_at', 'updated_at');
    }
    //-------------------------------------------------
    public function scopeHasSlug($query, $value)
    {
        return $query->where('slug', $value);
    }
    //-------------------------------------------------
    public function scopeHasPath($query, $value)
    {
        return $query->where('path', $value);
    }
    //-------------------------------------------------
    public function scopeHasDomain($query, $value)
    {
        return $query->where('domain', $value);
    }
    //-------------------------------------------------
    public function scopeHasSubDomain($query, $value)
    {
        return $query->where('sub_domain', $value);
    }
    //-------------------------------------------------
    public function getTableColumns() {
        return $this->getConnection()->getSchemaBuilder()
            ->getColumnListing($this->getTable());
    }
    //-------------------------------------------------
    public function scopeExclude($query, $columns)
    {
        return $query->select( array_diff( $this->getTableColumns(),$columns) );
    }

    //-------------------------------------------------
    public function scopeBetweenDates($query, $from, $to)
    {

        if($from)
        {
            $from = \Illuminate\Support\Carbon::parse($from)
                ->startOfDay()
                ->toDateTimeString();
        }

        if($to)
        {
            $to = Carbon::parse($to)
                ->endOfDay()
                ->toDateTimeString();
        }

        $query->whereBetween('updated_at',[$from,$to]);
    }
    //-------------------------------------------------

    //-------------------------------------------------
    public static function createItem($request)
    {

        $inputs = $request->new_item;

        $validation = static::validation($inputs);
        if(isset($validation['status']) && $validation['status'] == 'failed')
        {
            return $validation;
        }


        // check if name exist
        $item = static::where('name',$inputs['name'])->first();

        if($item)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "This name is already exist.";
            return $response;
        }


        // check if slug exist
        $item = static::where('slug',$inputs['slug'])->first();

        if($item)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "This slug is already exist.";
            return $response;
        }

        unset($inputs['database_password']);
        if(isset($inputs['new_database_password']) && !empty($inputs['new_database_password']) )
        {
            $inputs['database_password'] = Crypt::encrypt($inputs['new_database_password']);
        }

        $item = new static();
        $item->fill($inputs);
        $item->slug = Str::slug($inputs['slug']);



        if(isset($inputs['is_active']))
        {
            $item->activated_at = \Carbon::now();
        }

        $item->save();

        App::syncAppsWithTenants();

        static::updateCounts($item);

        $response['status'] = 'success';
        $response['data']['item'] = $item;
        $response['messages'][] = 'Saved successfully.';
        return $response;

    }

    public static function recountRelations()
    {
        $list = static::withTrashed()->select('id')->get();

        if($list)
        {
            foreach ($list as $item)
            {
                $item->count_apps_active = static::countActiveApps($item->id);
                $item->count_apps = App::all()->count();
                $item->save();
            }
        }

    }


    //-------------------------------------------------
    public static function countActiveApps($id)
    {

        $tenant = static::withTrashed()->where('id', $id)->first();

        if(!$tenant)
        {
            return 0;
        }

        return $tenant->apps()->wherePivot('is_active', 1)->count();
    }
    //-------------------------------------------------
    public static function getList($request)
    {

        if(isset($request->recount) && $request->recount == true)
        {
            static::recountRelations();
            App::recountRelations();
        }


        if($request['sort_by'])
        {
            $list = static::orderBy($request['sort_by'], $request['sort_order']);
        }else{
            $list = static::orderBy('id', $request['sort_order']);
        }

        //$list->with(['server']);

        if($request['trashed'] == 'true')
        {

            $list->withTrashed();
        }

        if(isset($request->from) && isset($request->to))
        {
            $list->betweenDates($request['from'],$request['to']);
        }

        if(isset($request->q))
        {
            if(isset($request['search_by']) && $request['search_by'])
            {
                $list->where($request['search_by'], 'LIKE', '%'.$request->q.'%');

            }else{
                $list->where(function ($q) use ($request){
                    $q->where('name', 'LIKE', '%'.$request->q.'%')
                        ->orWhere('slug', 'LIKE', '%'.$request->q.'%');
                });
            }
        }

        $data['list'] = $list->paginate(config('vaahcms.per_page'));

        $response['status'] = 'success';
        $response['data'] = $data;

        return $response;


    }
    //-------------------------------------------------
    public static function getItem($id)
    {

        $item = static::where('id', $id)
        ->with(['server', 'createdByUser', 'updatedByUser', 'deletedByUser'])
        ->withTrashed()
        ->first();

        $response['status'] = 'success';
        $response['data'] = $item;

        return $response;

    }
    //-------------------------------------------------
    public static function postStore($request,$id)
    {

        $input = $request->item;


        $validation = static::validation($input);
        if(isset($validation['status']) && $validation['status'] == 'failed')
        {
            return $validation;
        }

        // check if name exist
        $user = static::where('id','!=',$input['id'])->where('name',$input['name'])->first();

        if($user)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "This name is already exist.";
            return $response;
        }


        // check if slug exist
        $user = static::where('id','!=',$input['id'])->where('slug',$input['slug'])->first();

        if($user)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "This slug is already exist.";
            return $response;
        }


        unset($input['database_password']);
        if(isset($input['new_database_password']) && !empty($input['new_database_password']) )
        {
            $input['database_password'] = Crypt::encrypt($input['new_database_password']);
        }

        $update = static::where('id',$id)->withTrashed()->first();

        $update->fill($input);
        $update->slug = Str::slug($input['slug']);
        $update->save();


        $response['status'] = 'success';
        $response['data'] = [];
        $response['messages'][] = 'Data updated.';

        return $response;

    }
    //-------------------------------------------------
    public static function bulkStatusChange($request)
    {

        if(!$request->has('inputs'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select IDs';
            return $response;
        }

        if(!$request->has('data'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select Status';
            return $response;
        }

        foreach($request->inputs as $id)
        {
            if(is_int($id))
            {
                $item = static::where('id',$id)->withTrashed()->first();

                if($item->deleted_at){
                    continue ;
                }

                if($request['data']){
                    $item->is_active = $request['data']['status'];
                }else{
                    if($item->is_active == 1){
                        $item->is_active = 0;
                    }else{
                        $item->is_active = 1;
                    }
                }
                $item->save();
            }

        }

        $response['status'] = 'success';
        $response['data'] = [];
        $response['messages'][] = 'Action was successful';

        return $response;

    }
    //-------------------------------------------------
    public static function bulkTrash($request)
    {


        if(!$request->has('inputs'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select IDs';
            return $response;
        }


        foreach($request->inputs as $id)
        {
            $item = static::withTrashed()->where('id', $id)->first();
            if($item)
            {
                $item->delete();
            }
        }

        $response['status'] = 'success';
        $response['data'] = [];
        $response['messages'][] = 'Action was successful';

        return $response;


    }
    //-------------------------------------------------
    public static function bulkRestore($request)
    {

        if(!$request->has('inputs'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select IDs';
            return $response;
        }

        if(!$request->has('data'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select Status';
            return $response;
        }

        foreach($request->inputs as $id)
        {
            $item = static::withTrashed()->where('id', $id)->first();
            if(isset($item) && isset($item->deleted_at))
            {
                $item->restore();
            }
        }

        $response['status'] = 'success';
        $response['data'] = [];
        $response['messages'][] = 'Action was successful';

        return $response;

    }
    //-------------------------------------------------
    public static function bulkDelete($request)
    {

        if(!$request->has('inputs'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select IDs';
            return $response;
        }

        if(!$request->has('data'))
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Select Status';
            return $response;
        }

        foreach($request->inputs as $id)
        {
            $item = static::where('id', $id)->withTrashed()->first();

            if($item)
            {
                $res = self::deleteTenantOperation($item);

                if(isset($res['status']) && $res['status'] === 'failed' )
                {
                    return $res;
                }
            }
        }

        $response['status'] = 'success';
        $response['data'] = [];
        $response['messages'][] = 'Action was successful';

        return $response;


    }
    //-------------------------------------------------
    public static function deleteTenantOperation(Tenant $tenant)
    {
        // delete tenant database
        if(isset($tenant->is_database_created_at))
        {
            $res = self::deleteDatabase($tenant->id);
            if(isset($res['status']) && $res['status'] === 'failed' )
            {
                return $res;
            }

        }

        // delete tenant database user
        if(isset($tenant->is_database_user_created_at))
        {
            $res = self::deleteDatabaseUser($tenant->id);
            if(isset($res['status']) && $res['status'] === 'failed' )
            {
                return $res;
            }
        }

        // delete tenant's apps
        if($tenant->apps()->count()){
            $tenant->apps()->forceDelete();
        }

        // delete tenant
        $tenant->forceDelete();

        $res['status'] = 'success';

        return $res;

    }
    //-------------------------------------------------

    public static function validation($inputs)
    {

        // name/slug/sub_domain become a DNS label in the tenant URL
        // (sub_domain.central_domain — see getUrlAttribute); a DNS label is
        // at most 63 characters, so longer values produce URLs that fail
        // to resolve.
        $rules = array(
            'vh_saas_server_id' => 'required|max:150',
            'name' => 'required|max:63',
            'slug' => 'required|max:63',
            'path' => 'max:150',
            'domain' => 'max:150',
            'sub_domain' => 'max:63',
            'database_name' => 'required|alpha_dash|max:20',
            'database_username' => 'required|alpha_dash|max:20',
            'database_charset' => 'max:150',
            'database_collation' => 'max:150',
            'notes' => 'max:255',
        );

        $validator = \Validator::make( $inputs, $rules);
        if ( $validator->fails() ) {

            $errors             = errorsToArray($validator->errors());
            $response['status'] = 'failed';
            $response['errors'] = $errors;
            return $response;
        }

        if(isset($inputs['id']))
        {
            $exist = static::withTrashed()->where('database_name', $inputs['database_name'])
                ->where('vh_saas_server_id', $inputs['vh_saas_server_id'])
                ->where('id', '!=', $inputs['id'])
                ->first();
        } else{
            $exist = static::withTrashed()->where('database_name', $inputs['database_name'])
                ->where('vh_saas_server_id', $inputs['vh_saas_server_id'])
                ->first();
        }



        if($exist)
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Database name already exist';
            return $response;
        }


    }
    //-------------------------------------------------
    public static function createDatabase($tenant_column_value, $tenant_column_name='id')
    {

        $item = static::where($tenant_column_name, $tenant_column_value)->withTrashed()->first();

        $server = Server::find($item->vh_saas_server_id);

        $db_manager = new DatabaseManager($server, $item);
        $response = $db_manager->createDatabase();

        if($response['status'] == 'success')
        {
            $item->is_active = 1;
            $item->activated_at = \Carbon::now();
            $item->is_database_created_at = \Carbon::now();
            $item->is_deactivated_at = null;
            $item->save();
            $response['data'] = [];
        }

        return $response;
    }
    //-------------------------------------------------
    public static function deleteDatabase($tenant_column_value, $tenant_column_name='id')
    {

        $item = static::where($tenant_column_name, $tenant_column_value)->withTrashed()->first();
        $server = Server::find($item->vh_saas_server_id);



        $db_manager = new DatabaseManager($server, $item);

        $response = $db_manager->deleteDatabase();



        if($response['status'] == 'success')
        {

            $item->is_active = null;
            $item->activated_at = null;
            $item->is_database_created_at = null;
            $item->is_database_user_assigned_at = null;
            $item->is_deactivated_at = \Carbon::now();
            $item->save();

            $response['data'] = [];

        }

        return $response;


    }
    //-------------------------------------------------
    public static function createDatabaseUser($tenant_column_value, $tenant_column_name='id')
    {

        $item = static::where($tenant_column_name, $tenant_column_value)->withTrashed()->first();
        $server = Server::find($item->vh_saas_server_id);

        $db_manager = new DatabaseManager($server, $item);
        $response = $db_manager->createDatabaseUser();

        if($response['status'] == 'success')
        {
            $item->is_database_user_created_at = \Carbon::now();
            $item->save();
            $response['data'] = [];
        }

        return $response;
    }
    //-------------------------------------------------
    public static function assignUserToDatabase($tenant_column_value, $tenant_column_name='id')
    {

        $item = static::where($tenant_column_name, $tenant_column_value)->withTrashed()->first();
        $server = Server::find($item->vh_saas_server_id);

        $db_manager = new DatabaseManager($server, $item);
        $response = $db_manager->assignUserToDatabase();

        if($response['status'] == 'success')
        {

            $item->is_database_user_assigned_at = \Carbon::now();
            $item->save();

            $response['data'] = [];

        }

        return $response;


    }
    //-------------------------------------------------
    public static function deleteDatabaseUser($tenant_column_value, $tenant_column_name='id')
    {

        $item = static::where($tenant_column_name, $tenant_column_value)->withTrashed()->first();
        $server = Server::find($item->vh_saas_server_id);

        $db_manager = new DatabaseManager($server, $item);
        $response = $db_manager->deleteDatabaseUser();

        if($response['status'] == 'success')
        {
            $item->is_database_user_created_at = null;
            $item->is_database_user_assigned_at = null;
            $item->save();
            $response['data'] = [];
        }

        return $response;
    }
    //-------------------------------------------------
    public static function databaseActionValidation($value, $key='id')
    {
        $tenant = static::where($key, $value)->first();

        if(!$tenant)
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Tenant does not exist';
            return $response;
        }


        if(!$tenant->is_active)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "Tenant is not active";
            return $response;
        }

        $server = Server::find($tenant->vh_saas_server_id);

        if(!$server)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "Tenant's server does not exist";
            return $response;
        }


        if(!$server->is_active)
        {
            $response['status'] = 'failed';
            $response['errors'][] = "Tenant's server is not active";
            return $response;
        }

        $db_manager = new DatabaseManager($server, $tenant);

        //check server connection
        $is_connected = $db_manager->testServerConnection();

        if($is_connected['status'] == 'failed')
        {
            return $is_connected;
        }

        //check if database does not exist on the server
        $db_exist = $db_manager->databaseExists();
        if($db_exist['status'] == 'failed')
        {
            return $db_exist;
        }
    }
    //-------------------------------------------------
    public static function migrate($inputs, $tenant_column_value, $tenant_column_name='id')
    {
        $rules = array(
            'command' => 'required',
        );

        if(isset($inputs['command']))
        {
            $rules['path'] = 'required';
        }

        $validator = Validator::make( $inputs, $rules);
        if ( $validator->fails() ) {

            $errors             = errorsToArray($validator->errors());
            $response['status'] = 'failed';
            $response['errors'] = $errors;
            return $response;
        }

        $is_valid = static::databaseActionValidation($tenant_column_value, $tenant_column_name);

        if(isset($is_valid['status']) && $is_valid['status'] == 'failed')
        {
            return $is_valid;
        }

        $tenant = static::withTrashed()->where($tenant_column_name, $tenant_column_value)->first();

        //check database is created for the tenant
        if(!$tenant->is_database_created_at)
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Tenant database is not created';
            return $response;
        }


        $server = Server::find($tenant->vh_saas_server_id);
        $db_manager = new DatabaseManager($server, $tenant);


        //connect to database
        $connection = $db_manager->configDbConnection();

        if(isset($connection['status']) && $connection['status'] == 'failed')
        {
            return $connection;
        }

        $db_connection_name = $tenant->db_connection_name;

        $response = \VaahArtisan::migrate($inputs['command'], $inputs['path'], $db_connection_name);

        return $response;

    }
    //-------------------------------------------------
    public static function seed($inputs, $tenant_column_value, $tenant_column_name='id')
    {
        $rules = array(
            'command' => 'required',
        );

        if(isset($inputs['command']) && $inputs['command']=='db:seed')
        {
            $rules['class'] = 'required';
        }

        $validator = Validator::make( $inputs, $rules);
        if ( $validator->fails() ) {

            $errors             = errorsToArray($validator->errors());
            $response['status'] = 'failed';
            $response['errors'] = $errors;
            return $response;
        }

        $is_valid = static::databaseActionValidation($tenant_column_value, $tenant_column_name);

        if(isset($is_valid['status']) && $is_valid['status'] == 'failed')
        {
            return $is_valid;
        }

        $tenant = static::withTrashed()->where($tenant_column_name, $tenant_column_value)->first();

        //check database is created for the tenant
        if(!$tenant->is_database_created_at)
        {
            $response['status'] = 'failed';
            $response['errors'][] = 'Tenant database is not created';
            return $response;
        }

        $server = Server::find($tenant->vh_saas_server_id);
        $db_manager = new DatabaseManager($server, $tenant);

        //connect to database
        $connection = $db_manager->configDbConnection();

        if(isset($connection['status']) && $connection['status'] == 'failed')
        {
            return $connection;
        }

        $db_connection_name = $tenant->db_connection_name;

        if(!isset($inputs['class']))
        {
            $inputs['class'] = null;
        }


        $response = \VaahArtisan::seed($inputs['command'], $inputs['class'], $db_connection_name );


        return $response;

    }

    //-------------------------------------------------
    public static function countApps($id)
    {

        $item = static::withTrashed()->where('id', $id)->first();

        if(!$item)
        {
            return 0;
        }

        return $item->apps()
            ->count();
    }
    //-------------------------------------------------
    public static function countAppsActive($id)
    {

        $item = static::withTrashed()->where('id', $id)->first();

        if(!$item)
        {
            return 0;
        }

        return $item->apps()
            ->wherePivotNotNull('is_active')
            ->count();

    }
    //-------------------------------------------------
    public static function updateCounts(Tenant $tenant)
    {
        // A force-deleted model no longer exists — saving it would re-insert
        // the row (see TenantObserver::forceDeleted).
        if(!isset($tenant->exists) || !$tenant->exists)
        {
            return;
        }

        $tenant->count_apps_active = static::countAppsActive($tenant->id);
        $tenant->count_apps = static::countApps($tenant->id);
        $tenant->save();
    }
    //-------------------------------------------------
    public static function updateCountsForAll()
    {
        $all = static::all();

        if($all)
        {
            foreach($all as $item)
            {
                static::updateCounts($item);
            }
        }
    }
    //-------------------------------------------------
    //-------------------------------------------------
    //-------------------------------------------------


}
