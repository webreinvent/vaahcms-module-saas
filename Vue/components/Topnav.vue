<script setup>
import {ref} from 'vue';
import {RouterLink, useRoute} from 'vue-router';

import Menubar from 'openvue/menubar';

const height = ref(window.innerHeight)

const items = ref([
    {
        label: 'Dashboard',
        icon: 'pi pi-th-large',
        to: '/dashboard'
    },
    {
        label: 'Tenants',
        icon: 'pi pi-globe',
        to: '/'
    },
    {
        label: "Tenant's Apps",
        icon: 'pi pi-sitemap',
        to: '/tenantapps'
    },
    {
        label: 'Apps',
        icon: 'pi pi-box',
        to: '/apps'
    },
    {
        label: 'Servers',
        icon: 'pi pi-server',
        to: '/servers'
    },
]);

const route = useRoute();

// "Tenants" is the app root ('/'), so RouterLink's descendant-active match would
// flag it on every page. Compute the active item explicitly instead.
const isActive = (item) => {
    if (item.to === '/') {
        return route.path === '/' || (typeof route.name === 'string' && route.name.startsWith('tenants.'));
    }
    return route.path === item.to || route.path.startsWith(item.to + '/');
};

</script>
<template>

    <div v-if="height" class="saas-topnav">
        <Menubar :model="items"
                 class="p-2">
            <!-- Each item is a real <RouterLink> (hyperlinks + active-route class)
                 with the native Menubar item structure. RouterLink navigates via
                 the Saas router (programmatic), so the vaahtwo shell's hash guard —
                 which trips on a plain <a href> default navigation — is never hit. -->
            <template #item="{ item, label }">
                <RouterLink :to="item.to"
                            class="saas-topnav-link"
                            :class="{ 'saas-topnav-link-active': isActive(item) }"
                            tabindex="-1">
                    <span v-if="item.icon" :class="['saas-topnav-icon', item.icon]"/>
                    <span class="saas-topnav-label">{{ label }}</span>
                </RouterLink>
            </template>
        </Menubar>
    </div>

</template>

<style scoped>
.saas-topnav .p-menubar {
    border: none;
    background: transparent;
    padding: 0;
}

.saas-topnav-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    color: inherit;
    text-decoration: none;
    white-space: nowrap;
    border-radius: 0.375rem;
    transition: background-color .15s ease, color .15s ease;
}

.saas-topnav-icon {
    font-size: 1rem;
    line-height: 1;
}

.saas-topnav-label {
    font-size: 0.95rem;
}

.saas-topnav-link:hover {
    background-color: rgba(128, 128, 128, 0.16);
}

.saas-topnav-link:focus-visible {
    outline: 2px solid var(--p-primary-color, #1c58fd);
    outline-offset: -2px;
}

.saas-topnav-link-active {
    color: var(--p-primary-color, #1c58fd);
    background-color: color-mix(in srgb, var(--p-primary-color, #1c58fd) 12%, transparent);
}
</style>
