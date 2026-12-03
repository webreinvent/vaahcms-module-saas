<script setup>
import {onMounted} from "vue";
import {useRoute} from 'vue-router';

import {useTenantAppStore} from '../../stores/store-tenantapps'

import Actions from "./components/Actions.vue";
import Table from "./components/Table.vue";

const store = useTenantAppStore();
const route = useRoute();


onMounted(async () => {

    document.title = "Tenant's Apps - Saas";
    /**
     * call onLoad action when List view loads
     */
    await store.onLoad(route);

    /**
     * watch routes to update view and
     * get new item when route is changed
     */
    await store.watchRoutes(route);

    /**
     * fetch assets required for the crud
     * operation
     */
    await store.getAssets();

    /**
     * fetch list of records
     */
    await store.getList();
});

</script>
<template>

    <div class="grid" v-if="store.assets">

        <div :class="'col-' + store.list_view_width">
            <Panel class="is-small">

                <template class="p-1" #header>

                    <div class="flex flex-row">
                        <div>
                            <b class="mr-1">Tenant's Apps</b>
                            <Badge v-if="store.list && store.list.total > 0"
                                   :value="store.list.total">
                            </Badge>
                        </div>

                    </div>

                </template>

                <template #icons>
                    <InputGroup>
                        <Button class="p-button-sm saas-panel-action vaah-btn-primary"
                                icon="pi pi-plus mr-1"
                                label="Create"
                                data-testid="tenantapps-list-create"
                                @click="store.toForm()">
                        </Button>

                        <Button class="p-button-sm saas-panel-action"
                                icon="pi pi-sync"
                                data-testid="tenantapps-list-sync"
                                :loading="store.form.is_button_loading_sync"
                                @click="store.syncTenantApps()">
                        </Button>
                    </InputGroup>
                </template>

                <Actions/>

                <Table/>

            </Panel>
        </div>

        <RouterView/>

    </div>

</template>
