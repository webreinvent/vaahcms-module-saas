<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useServerStore} from '../../stores/store-servers'
import {localTimeShortFormat} from '../../utils'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useServerStore();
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
     * Fetch the record from the database
     */
    if (!store.item || Object.keys(store.item).length < 1) {
        await store.getItem(route.params.id);
    }

    /**
     * Build the item action menu
     */
    store.getItemMenu();
});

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

    <div class="col-5">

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
                            data-testid="servers-view-item_id"
                            @click="copyId"/>

                    <Button class="p-button-sm"
                            label="Edit"
                            icon="pi pi-pencil"
                            data-testid="servers-view-to-edit"
                            @click="store.toEdit(store.item)"/>

                    <!--item_menu-->
                    <Button type="button"
                            class="p-button-sm"
                            icon="pi pi-angle-down"
                            aria-label="Show actions menu"
                            data-testid="servers-view-menu"
                            @click="toggleItemMenu"
                            aria-haspopup="true"/>

                    <Menu ref="item_menu_state"
                          :model="store.item_menu_list"
                          :popup="true"/>
                    <!--/item_menu-->

                    <Button class="p-button-sm"
                            icon="pi pi-times"
                            aria-label="Back to list"
                            data-testid="servers-view-to-list"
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
                                    data-testid="servers-view-restore"
                                    @click="store.itemBulkAction('bulk-restore')"/>
                        </div>

                    </div>

                </Message>

                <!--
                    Every field the API returns is rendered (matching the
                    reference View page, which iterates the whole item).
                    `meta` expands into one row per key, as in the
                    reference TableTrMeta.
                -->
                <div class="p-datatable p-component servers-item-stripes">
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

                        <template v-else-if="column === 'meta' && typeof value === 'object' && value !== null">
                            <VhViewRow v-for="(meta_value, meta_key) in value"
                                      :key="meta_key"
                                      :label="meta_key"
                                      :value="formatValue(meta_value)"/>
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
.servers-item-stripes :deep(tr:nth-child(odd)) {
    background: var(--p-datatable-row-striped-background);
}
</style>
