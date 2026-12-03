let routes = [];

import dashboard from "./vue-routes-dashboard";
import tenants from "./vue-routes-tenants";
import tenantapps from "./vue-routes-tenantapps";
import apps from "./vue-routes-apps";
import servers from "./vue-routes-servers";

routes = routes.concat(dashboard);
routes = routes.concat(tenants);
routes = routes.concat(tenantapps);
routes = routes.concat(apps);
routes = routes.concat(servers);

export default routes;
