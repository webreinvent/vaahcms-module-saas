<script setup>
import { useTenantStore } from '../../../stores/store-tenants'

import Filters from './Filters.vue'

const store = useTenantStore();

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
                        data-testid="tenants-actions-bulk"
                        class="p-inputtext-sm"
                        :options="store.assets.bulk_actions"
                        optionLabel="name"
                        optionValue="slug"
                        style="width: 170px;">
                </Select>

                <Select v-if="store.bulk_action.action === 'bulk-change-status'"
                        v-model="store.bulk_action.data.status"
                        placeholder="- Select Status -"
                        data-testid="tenants-actions-bulk-status"
                        class="p-inputtext-sm"
                        style="width: 130px;">
                    <option value=""></option>
                    <option :value="1">Active</option>
                    <option :value="0">Inactive</option>
                </Select>

                <Button label="Apply"
                        class="p-button-sm p-button-primary"
                        data-testid="tenants-actions-bulk-apply"
                        @click="store.bulkAction()">
                </Button>
            </div>
            <!--/left-->

            <!--right: search / filters / reset-->
            <div class="flex align-items-center gap-2">

                <Select v-model="store.query.search_by"
                        @change="store.setFilter()"
                        data-testid="tenants-actions-search-by"
                        class="p-inputtext-sm"
                        style="width: 110px;">
                    <option value="">All</option>
                    <option value="name">Name</option>
                    <option value="slug">Slug</option>
                </Select>

                <div class="p-inputgroup"
                     style="width: 240px;">
                    <InputText v-model="store.query.q"
                               class="p-inputtext-sm"
                               @keyup.enter="store.delayedSearch()"
                               data-testid="tenants-actions-search"
                               placeholder="Search"/>
                    <Button @click="store.delayedSearch()"
                            data-testid="tenants-actions-search-button"
                            icon="pi pi-search"
                            class="p-button-sm"
                    />
                </div>

                <Button type="button"
                        v-if="store.isViewLarge()"
                        class="p-button-sm"
                        data-testid="tenants-actions-show-filters"
                        @click="store.show_filters = true">
                    Filters
                </Button>

                <Button type="button"
                        v-if="store.isViewLarge()"
                        icon="pi pi-filter-slash"
                        data-testid="tenants-actions-reset-filters"
                        class="p-button-sm"
                        label="Reset"
                        @click="store.resetQuery()" />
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

:deep(.p-button.p-button-icon-only) {
    width: 2.5714rem;
    min-width: 2.5714rem;
}
</style>
