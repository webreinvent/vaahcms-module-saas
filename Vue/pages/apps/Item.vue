<script setup>
import {onMounted, ref, watch} from "vue";
import {useRoute} from 'vue-router';

import {useAppStore} from '../../stores/store-apps'
import {localTimeShortFormat} from '../../utils'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useAppStore();
const route = useRoute();
const useVaah = vaah();

defineOptions({
    inheritAttrs: false
});

onMounted(async () => {

    /**
     * If record id is not set in url then
     * redirect user to list view
     */
    if (route.params && !route.params.id) {
        store.toList();
        return false;
    }

    /**
     * Fetch the record from the database.
     * On the tenants view the tenants list comes
     * together with the record. getItemTenants reads
     * item.id, so the record must be loaded first.
     */
    if (route.name === 'apps.tenants') {
        if (!store.item || Object.keys(store.item).length < 1) {
            await store.getItem(route.params.id);
        }
        await store.getItemTenants();
    } else if (!store.item || Object.keys(store.item).length < 1) {
        await store.getItem(route.params.id);
    }

    /**
     * Build the item action menu
     */
    store.getItemMenu();
});

//--------tenants search
const search_tenants = ref(null);

watch(search_tenants, (value) => {
    store.app_tenants_q = value || null;
    store.app_tenants_page = 1;
    store.getItemTenants();
});
//--------/tenants search

//--------item menu
const item_menu_state = ref();

const toggleItemMenu = (event) => {
    item_menu_state.value.toggle(event);
};
//--------/item menu

const copyId = () => {
    useVaah.copy(store.item.id);
};

/**
 * Render a raw item value: datetime strings are shown in local
 * short format, everything else as-is.
 */
const formatValue = (value) => {
    if (value === null || value === undefined) {
        return '';
    }
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}[T ]/.test(value)) {
        return localTimeShortFormat(value);
    }
    return value;
};

</script>
<template>

    <div class="col-12" v-if="route.name === 'apps.tenants'">

        <Panel v-if="store && store.item" class="is-small mb-3">

            <template class="p-1" #header>

                <div class="flex flex-row py-1">
                    <div class="p-panel-title">
                        <span>Tenants of {{ store.item.name }}</span>
                        <Badge v-if="store.app_tenants && store.app_tenants.total > 0"
                               class="ml-2"
                               :value="store.app_tenants.total">
                        </Badge>
                    </div>
                </div>

            </template>

            <template #icons>

                <div class="p-inputgroup">
                    <InputText v-model="search_tenants"
                               class="p-inputtext-sm"
                               data-testid="apps-tenants-search"
                               placeholder="Search tenants" />
                </div>

            </template>

            <div class="p-2">

                <DataTable v-if="store.app_tenants"
                           :value="store.app_tenants.data"
                           dataKey="id"
                           class="p-datatable-sm"
                           stripedRows
                           responsiveLayout="scroll">

                    <Column field="name" header="Name">
                    </Column>

                    <Column field="slug" header="Slug">
                    </Column>

                    <Column field="is_active" header="Is Active"
                            style="width:120px;">
                        <template #body="prop">
                            <Tag v-if="(prop.data.pivot_is_active !== null
                                       ? prop.data.pivot_is_active
                                       : prop.data.is_active) === 1"
                                 value="Yes"
                                 severity="success"></Tag>
                            <Tag v-else
                                 value="No"
                                 severity="danger"></Tag>
                        </template>
                    </Column>

                    <template #empty>
                        <div class="p-3 text-center text-muted">
                            No tenants found.
                        </div>
                    </template>

                </DataTable>

                <Paginator v-if="store.app_tenants"
                           :rows="20"
                           :totalRecords="store.app_tenants.total"
                           @page="store.paginateItemTenants($event)"
                           class="bg-white-alpha-0 py-2"
                           template="PrevPageLink PageLinks NextPageLink"
                           :pt="{ root: 'p-0 pt-1'}"
                >
                </Paginator>

            </div>

        </Panel>

    </div>

    <div :class="route.name === 'apps.tenants' ? 'col-12' : 'col-5'">

        <Panel v-if="store && store.item" class="vc-dense">

            <template class="p-1" #header>

                <div class="flex flex-row">
                    <div class="font-semibold vc-text-16">
                        {{ store.item.name || 'Details' }}
                    </div>
                </div>

            </template>

            <template #icons>

                <div class="p-inputgroup">

                    <Button class="p-button-sm"
                            :label="'#' + store.item.id"
                            data-testid="apps-view-item_id"
                            @click="copyId"/>

                    <Button class="p-button-sm"
                            label="Edit"
                            icon="pi pi-pencil"
                            data-testid="apps-view-to-edit"
                            @click="store.toEdit(store.item)"/>

                    <!--item_menu-->
                    <Button type="button"
                            class="p-button-sm"
                            icon="pi pi-angle-down"
                            aria-label="Show actions menu"
                            data-testid="apps-view-menu"
                            @click="toggleItemMenu"
                            aria-haspopup="true"/>

                    <Menu ref="item_menu_state"
                          :model="store.item_menu_list"
                          :popup="true"/>
                    <!--/item_menu-->

                    <Button class="p-button-sm"
                            icon="pi pi-times"
                            aria-label="Back to list"
                            data-testid="apps-view-to-list"
                            @click="store.toList()"/>
                </div>

            </template>

            <div class="mt-2">

                <Message severity="error"
                         class="p-container-message"
                         :closable="false"
                         icon="pi pi-trash"
                         v-if="store.item.deleted_at">

                    <div class="flex align-items-center justify-content-between">

                        <div>
                            Deleted {{ store.item.deleted_at }}
                        </div>

                        <div class="ml-3">
                            <Button label="Restore"
                                    class="p-button-sm"
                                    data-testid="apps-view-restore"
                                    @click="store.itemBulkAction('bulk-restore')"/>
                        </div>

                    </div>

                </Message>

                <!--
                    Every field the API returns is rendered (matching the
                    reference View page, which iterates the whole item).
                    Tenant counters render as tags, as in the reference.
                -->
                <div class="p-datatable p-component apps-item-stripes">
                    <table class="p-datatable-table">
                        <tbody class="p-datatable-tbody">
                    <template v-for="(value, column) in store.item">

                        <template v-if="column === 'name' || column === 'created_by'
                            || column === 'updated_by' || column === 'deleted_by'">
                        </template>

                        <template v-else-if="column === 'id' || column === 'uuid' || column === 'slug'">
                            <VhViewRow :label="column" :value="value" can_copy/>
                        </template>

                        <template v-else-if="(column === 'created_by_user' || column === 'updated_by_user'
                            || column === 'deleted_by_user') && typeof value === 'object' && value !== null">
                            <VhViewRow :label="column" :value="value" type="user"/>
                        </template>

                        <template v-else-if="column === 'is_active'">
                            <VhViewRow :label="column" :value="value" type="yes-no"/>
                        </template>

                        <template v-else-if="column === 'count_tenants' || column === 'count_tenants_active'">
                            <tr>
                                <td style="width: 150px">
                                    <b>{{ column === 'count_tenants' ? 'Count Tenants' : 'Count Tenants Active' }}</b>
                                </td>
                                <td colspan="2">
                                    <Tag :value="value"/>
                                </td>
                            </tr>
                        </template>

                        <template v-else>
                            <VhViewRow :label="column" :value="formatValue(value)"/>
                        </template>

                    </template>
                        </tbody>
                    </table>
                </div>

            </div>

        </Panel>

    </div>

</template>

<style scoped>
/* Local replacement for the v3 striped-row class on this hand-rolled view
   table (same pattern as the core users Item page): the v4 striped rule
   targets a row class only the <DataTable> component emits, so plain
   <tr> rows are striped here, bound to the same theme token the engine
   uses for stripedRows, identical in light and dark. */
.apps-item-stripes :deep(tr:nth-child(odd)) {
    background: var(--p-datatable-row-striped-background);
}
</style>
