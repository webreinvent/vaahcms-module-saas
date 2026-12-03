let routes = [];

import Index from '../pages/dashboard/Index.vue'

let routes_list = {

    path: '/dashboard',
    name: 'saas.dashboard',
    component: Index,
    props: true
};

routes.push(routes_list);

export default routes;
