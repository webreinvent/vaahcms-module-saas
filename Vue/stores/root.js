import {defineStore, acceptHMRUpdate} from 'pinia';
import {saasAjax} from '../utils';

let base_url = document.getElementsByTagName('base')[0].getAttribute("href");
let ajax_url = base_url + "/saas";

export const useRootStore = defineStore({
    id: 'saas_root',
    state: () => ({
        base_url: base_url,
        ajax_url: ajax_url,
        assets: null,
        assets_is_fetching: true,
        permissions: null,
    }),
    getters: {},
    actions: {
        async getAssets() {
            if (this.assets_is_fetching === true) {
                this.assets_is_fetching = false;

                await saasAjax(
                    this.ajax_url + '/assets',
                    this.afterGetAssets,
                    {method: 'post'}
                );
            }
        },
        afterGetAssets(data, res) {
            if (data) {
                this.assets = data;
            }
        },
        async to(path) {
            this.$router.push({path: path});
        },
    }
})


// Pinia hot reload
if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useRootStore, import.meta.hot))
}
