// Offline component logic only. Run with node --test tests/mobile-service.cjs.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Render only the three components involved in handing a selection to a role link.
const Needs = () => null;
const BeforeHello = () => null;
let frame;
const react = {
  useState(initial) {
    const { state, index } = frame;
    frame.index++;
    if (!(index in state)) state[index] = initial;
    return [state[index], value => { state[index] = value; }];
  },
  useRef: current => ({ current }),
  useEffect: fn => { if (frame.first) frame.effects.push(fn); },
};
const modules = {
  react,
  'react/jsx-runtime': require('react/jsx-runtime'),
  './needs': Needs,
  './before-hello': BeforeHello,
  './scroll-film': () => null,
  './ui-icon': () => null,
};
const browser = {
  URLSearchParams, window: { location: { search: '' } },
  document: {
    getElementById(id) {
      assert.equal(id, 'start-a-conversation');
      return { scrollIntoView() {} };
    },
  },
  matchMedia: query => ({
    matches: !query.includes('prefers-reduced-motion') && browser.short,
    addEventListener() {}, removeEventListener() {},
  }),
};
function load(name) {
  if (Object.hasOwn(modules, name)) return modules[name];
  const file = join(__dirname, '../app', name + (name.endsWith('service-data') ? '.ts' : '.tsx'));
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  const result = {};
  vm.runInNewContext(outputText, { ...browser, exports: result, require: load }, { filename: file });
  return modules[name] = result;
}
const { default: Hero } = load('./hero');
const { default: Services } = load('./services');
const { default: Contact } = load('./contact');
const { serviceGroups } = load('./our-services/service-data');

function mount(component) {
  const state = [];
  let first = true;
  return props => {
    frame = { state, first, effects: [], index: 0 };
    const tree = component(props);
    first = false;
    frame.effects.forEach(fn => fn());
    return tree;
  };
}
function find(tree, type) {
  if (Array.isArray(tree)) return tree.flatMap(item => find(item, type));
  if (!tree?.props) return [];
  return [...(tree.type === type ? [tree.props] : []), ...find(tree.props.children, type)];
}
function setup(search = '') {
  browser.window.location.search = search;
  const home = mount(Hero);
  const services = mount(Services);
  const child = type => find(home(), type)[0];
  const cards = () => services(child(Services));
  home();
  cards();
  function checkLinks(service) {
    const links = find(Contact(child(Contact)), 'a');
    assert.ok(links.some(link => link.href === '/contact'));
    const roles = links.filter(link => link.className === 'home-referral-choice');
    assert.deepEqual(roles.map(link => link.href), ['self', 'someone', 'professional'].map(
      role => '/make-a-referral?path=' + role + (service ? '&support=' + service : ''),
    ));
  }
  return { home, child, cards, checkLinks };
}

test('Each service reaches all three referral roles even after card reordering', () => {
  const lookup = {
    'Positive Behaviour Support': 'positive-behaviour-support',
    'Support Coordination': 'support-coordination',
    'Psychosocial Recovery': 'psychosocial-recovery-coaching',
  };
  for (const [width, height] of [[320,568], [360,680], [390,844], [430,932]]) {
    browser.short = height <= 610 || (width <= 360 && height <= 700);
    const { child, cards, checkLinks } = setup();
    assert.equal(cards().props.className.includes('services-static'), browser.short);
    checkLinks('');
    for (const preferred of [null, 0, 1, 2]) {
      child(Needs).onChoose(preferred);
      const articles = find(cards(), 'article');
      assert.equal(articles.length, 3);
      for (const article of articles) {
        const id = lookup[article['aria-label']];
        assert.ok(id);
        find(article.children, 'button')[0].onClick({});
        checkLinks(id);
      }
    }
  }
});

test('All published services carry through, arbitrary URL values do not', () => {
  for (const { id } of serviceGroups.flatMap(group => group.items)) {
    setup('?support=' + id + '&utm_source=example').checkLinks(id);
  }
  setup('?support=unlisted%26path%3Dprofessional').checkLinks('');
});

test('Generic actions clear both an explicit choice and a service-page default', () => {
  const { home, child, cards, checkLinks } = setup('?support=speech-pathology');
  checkLinks('speech-pathology');
  find(home(), 'button').find(button => button.className === 'primary').onClick({});
  checkLinks('');
  for (const component of [Needs, BeforeHello]) {
    find(cards(), 'button')[0].onClick({});
    checkLinks('positive-behaviour-support');
    child(component).onConnect({});
    checkLinks('');
  }
});
