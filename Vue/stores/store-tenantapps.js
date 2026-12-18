import {watch} from 'vue'
import {acceptHMRUpdate, defineStore} from 'pinia'
import qs from 'qs'
import {vaah} from '../vaahvue/pinia/vaah'
import {saasAjax, pluckFromObject} from '../utils'

let base_url = document.getElementsByTagName('base')[0].getAttribute("href");
let ajax_url = base_url + "/saas/tenantapps";

let empty_query = {
    page: 1,
    q: null,
    search_by: "",
    sort_by: null,
    sort_order: 'desc',
    from: null,
    to: null,
    trashed: null,
    filter: null,
    recount: null,
};

let empty_bulk_action = {
    selected_items: [],
    data: {},
    action: null,
};

let empty_item = {
    id: null,
    name: null,
    slug: null,
};

export const useTenantAppStore = defineStore({
    id: 'saas_tenantapps',
    state: () => ({
        base_url: base_url,
        ajax_url: ajax_url,
        route_prefix: 'tenantapps.',
        assets_is_fetching: true,
        assets: null,
        list: null,
        list_is_empty: false,
        item: null,
        empty_item: empty_item,
        query: vaah().clone(empty_query),
        bulk_action: vaah().clone(empty_bulk_action),
        view: 'large',
        list_view_width: 12,
        item_menu_list: [],
        show_filters: false,
        selected_date: null,
        route: null,
        watch_stopper: null,
        search: {
            delay_time: 800, // time delay in milliseconds
            delay_timer: 0, // time delay in milliseconds
        },
        form: {
            action: null,
            is_button_loading: null,
            is_button_loading_sync: null,
        },
    }),
    getters: {},
    actions: {
        //---------------------------------------------------------------------
        onLoad(route)
        {
            this.route = route;
            this.setViewAndWidth(route.name);
            this.updateQueryFromUrl(route);
        },
        //---------------------------------------------------------------------
        setViewAndWidth(route_name)
        {
            switch (route_name) {
                case 'tenantapps.index':
                    this.view = 'large';
                    this.list_view_width = 12;
                    break;
                default:
                    this.view = 'small';
                    this.list_view_width = 7;
                    break
            }
        },
        //---------------------------------------------------------------------
        isViewLarge()
        {
            return this.view === 'large';
        },
        //---------------------------------------------------------------------
        updateQueryFromUrl(route)
        {
            if (route.query) {
                if (Object.keys(route.query).length > 0) {
                    for (let key in route.query) {
                        this.query[key] = route.query[key];
                    }
                }
            }
        },
        //---------------------------------------------------------------------
        watchRoutes(route)
        {
            this.watch_stopper = watch(route, (newVal, oldVal) =>
                {
                    if (this.watch_stopper && (!newVal.name || !newVal.name.startsWith(this.route_prefix))) {
                        this.watch_stopper();

                        return false;
                    }

                    this.route = newVal;
                    this.setViewAndWidth(newVal.name);

                    if (newVal.params.id) {
                        this.getItem(newVal.params.id);
                    }
                }, {deep: true}
            )
        },
        //---------------------------------------------------------------------
        async getAssets() {
            if (this.assets_is_fetching === true) {
                this.assets_is_fetching = false;

                await saasAjax(
                    this.ajax_url + '/assets',
                    this.afterGetAssets
                );
            }
        },
        //---------------------------------------------------------------------
        afterGetAssets(data, res)
        {
            if (data) {
                this.assets = data;
            }
        },
        //---------------------------------------------------------------------
        async getList() {
            let options = {
                query: vaah().clone(this.query)
            };
            await saasAjax(
                this.ajax_url + '/list',
                this.afterGetList,
                options
            );
        },
        //---------------------------------------------------------------------
        afterGetList(data, res)
        {
            if (data) {
                this.list = data.list;
                this.list_is_empty = (data.list && data.list.total === 0);
                this.query.recount = null;
            }
        },
        //---------------------------------------------------------------------
        async getItem(id) {
            if (id) {
                await saasAjax(
                    this.ajax_url + '/item/' + id,
                    this.afterGetItem
                );
            }
        },
        //---------------------------------------------------------------------
        afterGetItem(data, res)
        {
            if (data) {
                this.item = data;
                this.getItemMenu();
            } else {
                this.item = null;
                this.$router.push({name: 'tenantapps.index'});
            }
        },
        //---------------------------------------------------------------------
        async create(action) {
            this.form.action = action;

            let params = {
                new_item: this.item,
                action: action,
            };

            await saasAjax(
                this.ajax_url + '/create',
                this.afterCreate,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        afterCreate(data, res)
        {
            if (data) {
                this.item = data;
                this.resetBulkAction();
                this.getList();
                this.afterLocalAction();
            }
        },
        //---------------------------------------------------------------------
        async store(action) {
            this.form.action = action;

            let params = {
                item: this.item,
            };

            await saasAjax(
                this.ajax_url + '/store/' + this.item.id,
                this.afterStore,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        afterStore(data, res)
        {
            if (data) {
                this.item = data;
                this.getList();
                this.afterLocalAction();
            }
        },
        //---------------------------------------------------------------------
        afterLocalAction()
        {
            switch (this.form.action) {
                case 'create-and-new':
                    this.resetItem();
                    break;
                case 'create-and-close':
                case 'save-and-close':
                    this.resetItem();
                    this.toList();
                    break;
                case 'create-and-clone':
                case 'save-and-clone':
                    this.toForm(null);
                    break;
                case 'save-and-new':
                    this.resetItem();
                    this.toForm(null);
                    break;
                case 'save':
                    this.toView(this.item);
                    break;
            }

            this.form.action = null;
            this.form.is_button_loading = null;
        },
        //---------------------------------------------------------------------
        async syncTenantApps()
        {
            this.form.is_button_loading_sync = true;

            let params = {
                inputs: ['none'],
                data: [],
            };

            await saasAjax(
                this.ajax_url + '/actions/sync-tenant-apps',
                this.afterBulkAction,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        async bulkAction(action, data = null) {

            if (!action) {
                action = this.bulk_action.action;
            }

            if (!action) {
                vaah().toastErrors(['Select an action']);
                return false;
            }

            if (action === 'bulk-change-status') {
                // `0` is a valid status (Inactive) — only reject an unselected placeholder.
                if (this.bulk_action.data.status === null || this.bulk_action.data.status === undefined || this.bulk_action.data.status === '') {
                    vaah().toastErrors(['Select a status']);
                    return false;
                }
            }

            if (this.bulk_action.selected_items.length < 1) {
                vaah().toastErrors(['Select a record']);
                return false;
            }

            if (data === null) {
                data = this.bulk_action.data;
            }

            let params = {
                inputs: pluckFromObject(this.bulk_action.selected_items, 'id'),
                data: data,
            };

            await saasAjax(
                this.ajax_url + '/actions/' + action,
                this.afterBulkAction,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        afterBulkAction(data, res)
        {
            this.form.is_button_loading_sync = null;
            this.resetBulkAction();
            this.getList();
        },
        //---------------------------------------------------------------------
        confirmDelete()
        {
            if (this.bulk_action.selected_items.length < 1) {
                vaah().toastErrors(['Select a record']);
                return false;
            }
            this.bulk_action.action = 'bulk-delete';
            vaah().confirmDialogDelete(() => {
                this.bulkAction('bulk-delete');
            });
        },
        //---------------------------------------------------------------------
        async deleteItem() {
            let params = {
                inputs: [this.item.id],
                data: {},
            };

            await saasAjax(
                this.ajax_url + '/actions/bulk-delete',
                this.afterDeleteItem,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        afterDeleteItem(data, res)
        {
            if (data) {
                this.resetItem();
                this.getList();
                this.toList();
            }
        },
        //---------------------------------------------------------------------
        async changeStatus(id) {
            let params = {
                inputs: [id],
                data: {},
            };

            await saasAjax(
                this.ajax_url + '/actions/bulk-change-status',
                this.afterBulkAction,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        getItemMenu()
        {
            let item = this.item;
            let tenant = item && item.tenant ? item.tenant : null;

            let item_menu = [];

            //---------database lifecycle actions
            if (item && tenant) {

                if (!tenant.is_database_created_at) {
                    item_menu.push(this.databaseMenuItem('Create Database', 'pi pi-database', 'create', 'p-button-primary'));
                }

                if (!tenant.is_database_user_created_at) {
                    item_menu.push(this.databaseMenuItem('Create Database User', 'pi pi-user', 'create-user', 'p-button-primary'));
                }

                if (tenant.is_database_created_at && !tenant.is_database_user_assigned_at) {
                    item_menu.push(this.databaseMenuItem('Assign User To Database', 'pi pi-key', 'assign-user', 'p-button-primary'));
                }

                if (tenant.is_database_created_at) {
                    item_menu.push(this.databaseMenuItem('Update', 'pi pi-download', 'update', 'p-button-danger'));
                }

                if (tenant.is_database_created_at && tenant.is_database_user_assigned_at) {
                    item_menu.push(this.databaseMenuItem('Run Migration', 'pi pi-server', 'migrate', 'p-button-primary'));
                }

                if (tenant.is_database_created_at && tenant.is_database_user_assigned_at && item.last_migrated_at) {
                    item_menu.push(this.databaseMenuItem('Run Seed', 'pi pi-bars', 'seed', 'p-button-primary'));
                    item_menu.push(this.databaseMenuItem('Insert Sample Data', 'pi pi-file-download', 'insert-sample-data', 'p-button-primary'));
                }
            }
            //---------/database lifecycle actions

            //---------trash / restore / delete
            if (item && item.deleted_at) {
                item_menu.push({
                    label: 'Restore',
                    icon: 'pi pi-refresh',
                    command: () => {
                        this.itemBulkAction('bulk-restore');
                    }
                });
            }

            if (item && item.id && !item.deleted_at) {
                item_menu.push({
                    label: 'Trash',
                    icon: 'pi pi-times',
                    command: () => {
                        this.itemBulkAction('bulk-trash');
                    }
                });
            }

            item_menu.push({
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    this.confirmDeleteItem();
                }
            });
            //---------/trash / restore / delete

            //---------dangerous database actions
            if (item && tenant) {

                if (tenant.is_database_created_at && tenant.is_database_user_assigned_at && item.last_migrated_at) {
                    item_menu.push({separator: true});
                    item_menu.push(this.databaseMenuItem('Migration Rollback', 'pi pi-undo', 'rollback', 'p-button-danger'));
                    item_menu.push(this.databaseMenuItem('Wipe Data', 'pi pi-eraser', 'wipe', 'p-button-danger'));
                }

                if (tenant.is_database_user_created_at) {
                    item_menu.push(this.databaseMenuItem('Delete Database User', 'pi pi-user-delete', 'delete-user', 'p-button-danger'));
                }

                if (tenant.is_database_created_at) {
                    item_menu.push(this.databaseMenuItem('Delete Database', 'pi pi-database', 'delete', 'p-button-danger'));
                }
            }
            //---------/dangerous database actions

            this.item_menu_list = item_menu;
        },
        //---------------------------------------------------------------------
        databaseMenuItem(label, icon, action, acceptClass)
        {
            let item = this.item;
            let tenant = item && item.tenant ? item.tenant : {};
            let self = this;

            let info = {
                'create': {
                    heading: 'Create Database',
                    message: 'Are you sure you want to create <b>' + tenant.database_name +
                        '</b> database on <b>' + tenant.server.name + '</b> server?'
                },
                'create-user': {
                    heading: 'Create Database User',
                    message: 'Are you sure you want to give access of <b>' + tenant.database_name +
                        '</b> database to user <b>' + tenant.database_username +
                        '</b> on <b>' + tenant.server.name + '</b> server?'
                },
                'assign-user': {
                    heading: 'Assign User To Database',
                    message: 'Are you sure? <b>' + tenant.database_username + '</b> will be assigned to ' +
                        '<b>' + tenant.database_name + '</b> database on <b>' + tenant.server.name + '</b> server?'
                },
                'update': {
                    heading: 'Update App',
                    message: 'Are you sure? Update will run <b>migration & seed</b> on ' +
                        '<b>' + tenant.database_name + '</b> database?'
                },
                'migrate': {
                    heading: 'Run Migration',
                    message: 'Are you sure you want to run <b>migration</b> on ' +
                        '<b>' + tenant.database_name + '</b> database?'
                },
                'seed': {
                    heading: 'Run Seed',
                    message: 'Are you sure you want to run <b>seeds</b> on ' +
                        '<b>' + tenant.database_name + '</b> database?'
                },
                'insert-sample-data': {
                    heading: 'Insert Sample Data',
                    message: 'Are you sure? This will insert <b>dummy data</b> on ' +
                        '<b>' + tenant.database_name + '</b> database?'
                },
                'rollback': {
                    heading: 'Migration Rollback',
                    message: 'Are you sure? <b>' + tenant.database_name +
                        '</b> database on <b>' + tenant.server.name + '</b> server will be rolled back?'
                },
                'wipe': {
                    heading: 'Wipe Data',
                    message: 'Are you sure? This will drop all the tables on <b>' + tenant.database_name +
                        '</b> database?'
                },
                'delete-user': {
                    heading: 'Delete Database User',
                    message: 'Are you sure? Database username <b>' + tenant.database_username +
                        '</b> on <b>' + tenant.server.name + '</b> server will be deleted?'
                },
                'delete': {
                    heading: 'Delete Database',
                    message: 'Are you sure? Database <b>' + tenant.database_name +
                        '</b> on <b>' + tenant.server.name + '</b> server will be deleted?'
                },
            };

            return {
                label: label,
                icon: icon,
                command: () => {
                    let t = info[action] ? info[action] : {heading: label, message: 'Are you sure you want to do this action?'};
                    vaah().confirmDialog(
                        t.heading,
                        t.message,
                        () => {
                            self.databaseAction(action);
                        },
                        null,
                        acceptClass
                    );
                }
            };
        },
        //---------------------------------------------------------------------
        async databaseAction(action)
        {
            if (!action) {
                return false;
            }

            this.form.is_button_loading = true;

            let params = {};

            try {
                await saasAjax(
                    this.ajax_url + '/item/' + this.item.id + '/database/actions/' + action,
                    (data, res) => {
                        if (data) {
                            this.getItem(this.item.id);
                            this.getList();
                            this.getItemMenu();
                        }
                    },
                    {method: 'post', params: params}
                );
            } finally {
                this.form.is_button_loading = false;
            }
        },
        //---------------------------------------------------------------------
        async itemBulkAction(action)
        {
            if (!this.item || !this.item.id) {
                return false;
            }

            this.form.is_button_loading = true;

            let params = {
                inputs: [this.item.id],
                data: {},
            };

            try {
                await saasAjax(
                    this.ajax_url + '/actions/' + action,
                    (data, res) => {
                        if (data) {
                            this.getItem(this.item.id);
                            this.getList();
                            this.getItemMenu();
                        }
                    },
                    {method: 'post', params: params}
                );
            } finally {
                this.form.is_button_loading = false;
            }
        },
        //---------------------------------------------------------------------
        confirmDeleteItem()
        {
            let self = this;
            vaah().confirmDialogDelete(() => {
                self.deleteItem();
            });
        },
        //---------------------------------------------------------------------
        async sync() {
            this.query.recount = true;
            await this.getList();
        },
        //---------------------------------------------------------------------
        async paginate(event) {
            this.query.page = event.page + 1;
            await this.getList();
        },
        //---------------------------------------------------------------------
        async delayedSearch() {
            let self = this;
            this.query.page = 1;
            clearTimeout(this.search.delay_timer);
            this.search.delay_timer = setTimeout(async function () {
                await self.updateUrlQueryString(self.query);
                await self.getList();
            }, this.search.delay_time);
        },
        //---------------------------------------------------------------------
        async setFilter() {
            this.query.page = 1;
            await this.updateUrlQueryString(this.query);
            await this.getList();
        },
        //---------------------------------------------------------------------
        async updateUrlQueryString(query)
        {
            //remove reactivity from source object
            query = vaah().clone(query)

            //create query string
            let query_string = qs.stringify(query, {
                skipNulls: true,
            });
            let query_object = qs.parse(query_string);

            //reset url query string
            await this.$router.replace({query: null});

            //replace url query string
            await this.$router.replace({query: query_object});
        },
        //---------------------------------------------------------------------
        async resetQuery()
        {
            for (let key in this.query) {
                if (key === 'page') {
                    this.query[key] = 1;
                } else if (key === 'sort_order') {
                    this.query[key] = 'desc';
                } else {
                    this.query[key] = null;
                }
            }

            this.selected_date = null;
            this.resetBulkAction();
            await this.updateUrlQueryString(this.query);
            await this.getList();
        },
        //---------------------------------------------------------------------
        resetBulkAction()
        {
            this.bulk_action = vaah().clone(empty_bulk_action);
        },
        //---------------------------------------------------------------------
        resetItem()
        {
            this.item = vaah().clone(this.empty_item);
        },
        //---------------------------------------------------------------------
        toList()
        {
            this.$router.push({name: 'tenantapps.index'});
        },
        //---------------------------------------------------------------------
        toForm(item = null)
        {
            let params = {};
            if (item && item.id) {
                params.id = item.id;
                this.item = vaah().clone(item);
            } else {
                this.resetItem();
            }
            this.$router.push({name: 'tenantapps.form', params: params});
        },
        //---------------------------------------------------------------------
        toView(item)
        {
            this.item = vaah().clone(item);
            this.$router.push({name: 'tenantapps.view', params: {id: item.id}});
        },
        //---------------------------------------------------------------------
        toEdit(item)
        {
            this.item = item;
            this.$router.push({name: 'tenantapps.form', params: {id: item.id}});
        },
        //---------------------------------------------------------------------
        toIndexWithSearch(q)
        {
            this.query.q = q;
            this.query.page = 1;
            this.$router.push({name: 'tenantapps.index', query: {q: q}});
        },
        //---------------------------------------------------------------------
    }
});


// Pinia hot reload
if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useTenantAppStore, import.meta.hot))
}
