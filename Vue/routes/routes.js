let routes = [];

import dashboard from "./vue-routes-dashboard";
import tenants from "./vue-routes-tenants";
import tenantapps from "./vue-routes-tenantapps";
import apps from "./vue-routes-apps";
import servers from "./vue-routes-servers";

/**
 * The module root ('/' — the index of the Default layout) has no page of its
 * own. Opening the SaaS module (the "SaaS" sidebar link, or a bare
 * /backend/saas URL) should land on the tenant list instead of an empty
 * content area.
 */
routes = routes.concat([
    {
        path: '',
        redirect: '/tenants'
    }
]);

routes = routes.concat(dashboard);
routes = routes.concat(tenants);
routes = routes.concat(tenantapps);
routes = routes.concat(apps);
routes = routes.concat(servers);

export default routes;
