import { ClientFunction, RequestMock, Selector } from 'testcafe';

const APP_URL = 'http://localhost:3000/';
const API_URL = 'http://localhost:3000/api/fruits';

function parseRequestBody(body) {
  if (typeof body === 'string') {
    return JSON.parse(body);
  }

  if (body && typeof body.toString === 'function') {
    return JSON.parse(body.toString());
  }

  return {};
}

function buildFruitApiMock() {
  let fruits = [
    {
      id: 1,
      name: 'Apple',
      color: 'Red',
      taste: 'Sweet',
      calories: 52,
      price_per_kg: 3.5,
    },
    {
      id: 2,
      name: 'Banana',
      color: 'Yellow',
      taste: 'Creamy',
      calories: 89,
      price_per_kg: 2.25,
    },
  ];
  let nextId = 3;

  return RequestMock()
    .onRequestTo((request) => request.url.startsWith(API_URL))
    .respond((req, res) => {
      const requestUrl = new URL(req.url);
      const pathParts = requestUrl.pathname.split('/').filter(Boolean);
      const maybeId = pathParts[pathParts.length - 1];
      const fruitId = Number(maybeId);
      const hasId = Number.isFinite(fruitId) && maybeId !== 'fruits';
      const method = req.method.toUpperCase();

      res.headers['access-control-allow-origin'] = '*';
      res.headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
      res.headers['access-control-allow-headers'] = 'content-type';
      res.headers['content-type'] = 'application/json';

      if (method === 'OPTIONS') {
        res.statusCode = 204;
        res.setBody('');
        return;
      }

      if (method === 'GET' && !hasId) {
        res.statusCode = 200;
        res.setBody(JSON.stringify({ fruits }));
        return;
      }

      if (method === 'POST' && !hasId) {
        const payload = parseRequestBody(req.body);
        const createdFruit = { id: nextId++, ...payload };

        fruits.push(createdFruit);
        res.statusCode = 201;
        res.setBody(JSON.stringify({ fruit: createdFruit }));
        return;
      }

      if (method === 'PUT' && hasId) {
        const payload = parseRequestBody(req.body);
        const fruitIndex = fruits.findIndex((fruit) => fruit.id === fruitId);

        if (fruitIndex === -1) {
          res.statusCode = 404;
          res.setBody(JSON.stringify({ message: 'Fruit not found' }));
          return;
        }

        fruits[fruitIndex] = { ...fruits[fruitIndex], ...payload, id: fruitId };
        res.statusCode = 200;
        res.setBody(JSON.stringify({ fruit: fruits[fruitIndex] }));
        return;
      }

      if (method === 'DELETE' && hasId) {
        fruits = fruits.filter((fruit) => fruit.id !== fruitId);
        res.statusCode = 204;
        res.setBody('');
        return;
      }

      res.statusCode = 405;
      res.setBody(JSON.stringify({ message: 'Unsupported request' }));
    });
}

const apiMock = buildFruitApiMock();

const getLocation = ClientFunction(() => window.location.pathname);

fixture`Fruit directory CRUD flow`
  .page(APP_URL)
  .requestHooks(apiMock);

test('fetches fruits on the homepage, adds a fruit, updates it, and deletes it', async (t) => {
  const pageTitle = Selector('h1');
  const fruitCards = Selector('.fruit-card');
  const manageButtonForDragonFruit = Selector('.fruit-card')
    .withText('Dragon Fruit')
    .find('a')
    .withText('Manage');

  await t
    .expect(pageTitle.withText('Fresh Fruits Directory').exists)
    .ok()
    .expect(Selector('.message').withText('Loading fresh fruits...').exists)
    .notOk({ timeout: 10000 })
    .expect(fruitCards.count)
    .eql(2)
    .expect(Selector('.fruit-card').withText('Apple').exists)
    .ok()
    .expect(Selector('.fruit-card').withText('Banana').exists)
    .ok();

  await t
    .click(Selector('a').withText('Add New Fruit'))
    .expect(getLocation())
    .eql('/fruit/new')
    .typeText(Selector('input[name="name"]'), 'Dragon Fruit')
    .typeText(Selector('input[name="color"]'), 'Pink')
    .typeText(Selector('input[name="taste"]'), 'Mildly Sweet')
    .typeText(Selector('input[name="calories"]'), '60')
    .typeText(Selector('input[name="price_per_kg"]'), '8.75')
    .click(Selector('button').withText('Add Fruit'))
    .expect(getLocation())
    .eql('/fruit/3')
    .expect(Selector('h2').withText('Dragon Fruit').exists)
    .ok()
    .expect(Selector('button').withText('Delete Fruit').exists)
    .ok();

  await t
    .click(Selector('a').withText('Directory'))
    .expect(getLocation())
    .eql('/')
    .expect(fruitCards.count)
    .eql(3)
    .expect(Selector('.fruit-card').withText('Dragon Fruit').exists)
    .ok();

  await t
    .click(manageButtonForDragonFruit)
    .click(Selector('input[name="taste"]'))
    .pressKey('ctrl+a delete')
    .typeText(Selector('input[name="taste"]'), 'More Sweet')
    .click(Selector('input[name="price_per_kg"]'))
    .pressKey('ctrl+a delete')
    .typeText(Selector('input[name="price_per_kg"]'), '9.5')
    .click(Selector('button').withText('Save Changes'))
    .expect(Selector('.preview-panel').withText('More Sweet').exists)
    .ok()
    .expect(Selector('.preview-panel').withText('$9.50 / kg').exists)
    .ok();

  await t
    .setNativeDialogHandler(() => true)
    .click(Selector('button').withText('Delete Fruit'))
    .expect(getLocation())
    .eql('/')
    .expect(Selector('.fruit-card').withText('Dragon Fruit').exists)
    .notOk()
    .expect(fruitCards.count)
    .eql(2);
});
