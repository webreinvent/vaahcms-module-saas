<script setup>
import { useTenantAppStore } from '../../../stores/store-tenantapps'

import Filters from './Filters.vue'

const store = useTenantAppStore();

const search_by_options = [
    {label: "All", value: ""},
    {label: "Name", value: "name"},
    {label: "App", value: "app"},
];
const bulk_status_options = [
    {label: "- Select Status -", value: ""},
    {label: "Active", value: 1},
    {label: "Inactive", value: 0},
];

</script>

<template>
    <div>

        <!--actions-->
        <div class="mt-2 mb-2"
             :class="{'flex justify-content-between align-items-center flex-wrap gap-3': store.isViewLarge()}">

            <!--left: bulk actions-->
            <div v-if="store.view === 'large'"
                 class="flex align-items-center gap-2">

                <Select v-model="store.bulk_action.action"
                        placeholder="- Bulk Actions -"
                        data-testid="tenantapps-actions-bulk"
                        class="p-inputtext-sm"
                        :options="store.assets.bulk_actions"
                        optionLabel="name"
                        optionValue="slug"
                        style="width: 170px;">
                </Select>

                <Select v-if="store.bulk_action.action === 'bulk-change-status'"
                        v-model="store.bulk_action.data.status"
                        :options="bulk_status_options"
                        optionLabel="label"
                        optionValue="value"
                        placeholder="- Select Status -"
                        data-testid="tenantapps-actions-bulk-status"
                        class="p-inputtext-sm"
                        style="width: 130px;">
                </Select>

                <Button label="Apply"
                        class="p-button-sm p-button-primary"
                        data-testid="tenantapps-actions-bulk-apply"
                        @click="store.bulkAction()">
                </Button>
            </div>
            <!--/left-->

            <!--right: search cluster — one connected group (input + search +
                 Filters + Reset flush), like the core User registrations toolbar-->
            <div class="flex flex-wrap align-items-center gap-2"
                 style="margin-left: auto;">

                <Select v-model="store.query.search_by"
                        :options="search_by_options"
                        optionLabel="label"
                        optionValue="value"
                        @change="store.setFilter()"
                        data-testid="tenantapps-actions-search-by"
                        class="p-inputtext-sm"
                        style="width: 110px;"
                        placeholder="All">
                </Select>

                <InputGroup class="w-full saas-list-search"
                            style="flex: 1 1 340px; min-width: 0; max-width: 520px; width: 100%;">
                    <InputText v-model="store.query.q"
                               class="p-inputtext-sm w-full"
                               @keyup.enter="store.delayedSearch()"
                               data-testid="tenantapps-actions-search"
                               placeholder="Search"/>
                    <Button @click="store.delayedSearch()"
                            data-testid="tenantapps-actions-search-button"
                            icon="pi pi-search"
                            class="p-button-sm"/>
                    <Button type="button"
                            v-if="store.isViewLarge()"
                            class="p-button-sm"
                            data-testid="tenantapps-actions-show-filters"
                            @click="store.show_filters = true">
                        Filters
                    </Button>
                    <Button type="button"
                            v-if="store.isViewLarge()"
                            icon="pi pi-filter-slash"
                            data-testid="tenantapps-actions-reset-filters"
                            class="p-button-sm"
                            label="Reset"
                            @click="store.resetQuery()"/>
                </InputGroup>
            </div>
            <!--/right-->

        </div>
        <!--/actions-->

        <Filters v-if="store.isViewLarge()"/>

    </div>
</template>

<style scoped>
/* One toolbar control height (36px = the admin density controlHeight) so the
   dropdown, buttons and search field line up — matching the core list toolbars
   (e.g. User registrations). */
:deep(.p-select),
:deep(.p-button),
:deep(.p-inputtext) {
    height: 2.5714rem;
}

/* inside the connected group: the field grows, the buttons keep their
   width, and the input shrinks to fit so no button is clipped */
:deep(.p-inputgroup .p-inputtext) {
    flex: 1 1 auto;
    min-width: 0;
}

:deep(.p-inputgroup .p-button) {
    flex: 0 0 auto;
}

:deep(.p-button.p-button-icon-only) {
    width: 2.5714rem;
    min-width: 2.5714rem;
}

/* the icon-only search button's `p-button-sm` shrinks the glyph to ~12px,
   where the thin magnifier is barely visible; restore it to the base size. */
:deep(.p-button-icon-only .p-button-icon) {
    font-size: 1rem;
}
</style>
