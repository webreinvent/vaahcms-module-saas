import {watch} from 'vue'
import {acceptHMRUpdate, defineStore} from 'pinia'
import qs from 'qs'
import {vaah} from '../vaahvue/pinia/vaah'
import {saasAjax, pluckFromObject} from '../utils'

let base_url = document.getElementsByTagName('base')[0].getAttribute("href");
let ajax_url = base_url + "/saas/apps";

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
    app_type: null,
    name: null,
    slug: null,
    relative_path: null,
    migration_path: null,
    seed_class: null,
    sample_data_class: null,
    excerpt: null,
    notes: null,
    is_active: null,
};

export const useAppStore = defineStore({
    id: 'saas_apps',
    state: () => ({
        base_url: base_url,
        ajax_url: ajax_url,
        route_prefix: 'apps.',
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
        },
        //tenants of the active app
        app_tenants: null,
        app_tenants_page: 1,
        app_tenants_q: null,
        app_tenants_is_fetching: false,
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
                case 'apps.index':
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
                this.$router.push({name: 'apps.index'});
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
        /**
         * Fetch tenants installed on the active app
         */
        async getItemTenants() {
            if (this.app_tenants_is_fetching === true) {
                return false;
            }

            this.app_tenants_is_fetching = true;

            let params = {
                q: this.app_tenants_q,
                page: this.app_tenants_page,
            };

            await saasAjax(
                this.ajax_url + '/item/' + this.item.id + '/tenants',
                this.afterGetItemTenants,
                {method: 'post', params: params}
            );
        },
        //---------------------------------------------------------------------
        afterGetItemTenants(data, res)
        {
            this.app_tenants_is_fetching = false;

            if (data) {
                this.item = data.item;
                this.app_tenants = data.list;
            } else {
                this.item = null;
                this.$router.push({name: 'apps.index'});
            }
        },
        //---------------------------------------------------------------------
        paginateItemTenants(event)
        {
            this.app_tenants_page = event.page + 1;
            this.getItemTenants();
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

            let item_menu = [];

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

            this.item_menu_list = item_menu;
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
            this.$router.push({name: 'apps.index'});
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
            this.$router.push({name: 'apps.form', params: params});
        },
        //---------------------------------------------------------------------
        toView(item)
        {
            this.item = vaah().clone(item);
            this.$router.push({name: 'apps.view', params: {id: item.id}});
        },
        //---------------------------------------------------------------------
        toEdit(item)
        {
            this.item = item;
            this.$router.push({name: 'apps.form', params: {id: item.id}});
        },
        //---------------------------------------------------------------------
        /**
         * The Tenants count opens the Tenant's Apps list filtered to this
         * app (search_by=app & q=<app name>), matching the reference.
         */
        toTenants(item)
        {
            this.$router.push({name: 'tenantapps.index', query: {search_by: 'app', q: item.name}});
        },
        //---------------------------------------------------------------------
    }
});


// Pinia hot reload
if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useAppStore, import.meta.hot))
}
