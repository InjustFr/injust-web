const entries = '^assets/[^/]+\\.js$';
const domain = '^assets/vue/domain/';
const infrastructure = '^assets/vue/infrastructure/';
const application = '^assets/vue/application/';
const i18n = '^assets/vue/i18n/';
const presentation = '^assets/vue/presentation/';
const ui = '^assets/vue/presentation/ui/';
const components = '^assets/vue/presentation/(ui/|auth/AuthMessage\\.vue$)';
const pages = '^assets/vue/presentation/(admin/pages/|auth/LoginPage\\.vue$)';
const islands = '^assets/vue/presentation/site/islands/';
const composables = '^assets/vue/presentation/composables/';
const site = '^assets/(site\\.js|vue/presentation/site/)';
const admin = '^assets/(admin\\.js|vue/presentation/admin/)';
const tests = '\\.test\\.js$';
const packages = '(^|/)node_modules/';
const testRunner = '(^|/)node_modules/(vitest|@vitest)/';

const componentsUsingInfrastructure = [
    'components/music/|pages/MusicPage\\.vue$',
    'components/beats/|pages/BeatsPage\\.vue$',
    'components/lessons/|pages/LessonsPage\\.vue$',
    'components/production/|pages/ProductionPage\\.vue$',
    'components/orders/|pages/OrdersPage\\.vue$',
    'components/messages/|pages/MessagesPage\\.vue$',
    'components/links/|pages/LinksPage\\.vue$',
    'components/seo/|pages/SeoPage\\.vue$',
    'components/settings/|pages/SettingsPage\\.vue$',
    'components/legal/|pages/LegalPage\\.vue$',
    'AdminShell\\.vue$|pages/DashboardPage\\.vue$',
].map((area) => `^assets/vue/presentation/admin/(${area})`);

const layer = (name, folder, allowed) => [
    {
        name: `${name}-imports`,
        severity: 'error',
        from: { path: folder, pathNot: tests },
        to: { pathNot: allowed },
    },
    {
        name: `${name}-test-imports`,
        severity: 'error',
        from: { path: `${folder}.*${tests}` },
        to: { pathNot: [...allowed, testRunner], dependencyTypesNot: ['core'] },
    },
];

module.exports = {
    forbidden: [
        ...layer('domain', domain, [domain]),
        ...layer('infrastructure', infrastructure, [domain, infrastructure, packages]),
        ...layer('application', application, [domain, infrastructure, application, i18n, packages]),
        ...layer('i18n', i18n, [domain, i18n, packages]),
        {
            name: 'presentation-not-infrastructure',
            severity: 'error',
            from: { path: presentation, pathNot: componentsUsingInfrastructure },
            to: { path: infrastructure },
        },
        {
            name: 'site-never-reaches-memory-or-vue-i18n',
            severity: 'error',
            from: { path: site },
            to: { path: ['^assets/vue/infrastructure/responseCache\\.js$', '(^|/)node_modules/vue-i18n/'], reachable: true },
        },
        {
            name: 'ui-is-leaf',
            severity: 'error',
            from: { path: ui },
            to: { path: ['^assets/vue/presentation/(?!ui/|composables/)', entries] },
        },
        {
            name: 'components-not-pages',
            severity: 'error',
            from: { path: components },
            to: { path: [pages, islands] },
        },
        {
            name: 'pages-islands-only-from-entries',
            severity: 'error',
            from: { pathNot: [entries, '^assets/vue/presentation/admin/router\\.js$', pages, islands, tests] },
            to: { path: [pages, islands] },
        },
        {
            name: 'composables-no-components',
            severity: 'error',
            from: { path: composables },
            to: { path: ['\\.vue$', components, pages, islands] },
        },
        {
            name: 'site-not-admin',
            severity: 'error',
            from: { path: site },
            to: { path: admin },
        },
        {
            name: 'admin-not-site',
            severity: 'error',
            from: { path: admin },
            to: { path: site },
        },
        { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
        { name: 'not-to-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
    ],
    options: {
        doNotFollow: { path: 'node_modules' },
        moduleSystems: ['es6'],
        enhancedResolveOptions: { extensions: ['.js', '.vue', '.json'] },
    },
};
