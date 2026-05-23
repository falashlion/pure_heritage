// Seed data — the design's hardcoded menu/events/promos/notifs/settings
// in a normalized shape ready to write to data/db.json.

const FOOD_CATEGORIES = [
  { id: 'starters',  name: 'Starters & Salads',  sub: 'To open the table' },
  { id: 'rice',      name: 'Rice & Pasta',       sub: 'House staples, generously plated' },
  { id: 'soups',     name: 'Soups & Stews',      sub: 'Traditional African soups and house stews' },
  { id: 'local',     name: 'Local Delicacies',   sub: 'Cameroonian specialties from the heart' },
  { id: 'grills',    name: 'Grills & Proteins',  sub: 'From the open flame' },
  { id: 'platters',  name: 'Protein Platters',   sub: 'Built to be shared — the house showpieces', isPlatter: true },
  { id: 'burgers',   name: 'Burgers, Pizzas & Wraps', sub: 'Casual classics' },
  { id: 'breakfast', name: 'Breakfast',          sub: 'Served from the kitchen each morning' },
];

let _sort = 0;
const o = (cat, group, groupSub, name, opts = {}) => ({
  id: `i-${cat}-${name}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').slice(0, 80),
  category_id: cat,
  category_name: FOOD_CATEGORIES.find((c) => c.id === cat).name,
  group_title: group,
  group_sub: groupSub || null,
  is_platter: false,
  name,
  desc: opts.desc || null,
  price: typeof opts.price === 'number' ? opts.price : null,
  price_text: opts.price_text || null,
  available: opts.available !== false,
  featured: !!opts.featured,
  sort_order: _sort++,
});

const p = (cat, n, title, contents, price) => ({
  id: `i-platter-${n.toLowerCase()}`,
  category_id: cat,
  category_name: FOOD_CATEGORIES.find((c) => c.id === cat).name,
  group_title: null,
  group_sub: null,
  is_platter: true,
  platter_n: n,
  platter_title: title,
  name: title,
  desc: contents,
  price,
  price_text: null,
  available: true,
  featured: n === 'V',
  sort_order: _sort++,
});

const FOOD_ITEMS = [
  // Starters & Salads
  o('starters', 'Salads', 'To open the table', 'Chicken Caesar Salad', { price: 4000 }),
  o('starters', 'Salads', 'To open the table', 'Garden Salad', { price: 2000 }),
  o('starters', 'Salads', 'To open the table', 'Shrimp Salad', { price: 4000 }),
  o('starters', 'Salads', 'To open the table', 'Cold Meat Salad', { price: 4000 }),
  o('starters', 'Salads', 'To open the table', 'Fresh Fruit Salad', { price: 2000 }),

  // Rice & Pasta
  o('rice', 'Rice & Pasta Dishes', null, 'Coconut Rice with meat', { price: 4000 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Fried Rice with meat', { price: 3500 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Fried Rice with shrimp', { price: 5000 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Fried Rice with goat meat', { price: 5000 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Jollof Rice with meat', { price: 3500 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Spaghetti with Meatballs', { price: 4000 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Singapore Noodles with shrimps', { price: 5000 }),
  o('rice', 'Rice & Pasta Dishes', null, 'Singapore Noodles with chicken breast', { price: 5000 }),

  // Soups & Stews — Traditional Stews & Sauces
  o('soups', 'Traditional Stews & Sauces', null, 'Tomato Stew',           { price: 3000, desc: 'served with white rice, fried plantains' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Garden Egg Stew',       { price: 3500, desc: 'served with boiled or fried plantains' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Kanda Stew',            { price: 4000, desc: 'served with kwacoco bible' }),
  o('soups', 'Traditional Stews & Sauces', null, 'White Cream Sauce',     { price: 4500, desc: 'served with white rice' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Alfredo Sauce with Shrimps', { price: 5000, desc: 'served with pasta' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Beef Stir Fry',         { price: 4000, desc: 'served with white rice, fried plantains' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Shrimp Stir Fry',       { price: 5000, desc: 'served with white rice, fried plantains' }),
  o('soups', 'Traditional Stews & Sauces', null, 'Black Beans',           { price: 3500, desc: 'served with white rice, puff puff, fried plantains' }),

  // Soups & Stews — African Soups
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Egusi Soup',            { price: 4000, desc: 'Garri, yam fufu, or corn fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Okra Soup',             { price: 3500, desc: 'Garri, yam fufu, or corn fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Seafood Okra Soup',     { price: 5000, desc: 'Garri, yam fufu, or corn fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Ogbono Soup',           { price: 3500, desc: 'Garri, yam fufu, or water fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Oha Soup',              { price: 4000, desc: 'Garri, yam fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Achi Soup',             { price: 4000, desc: 'Garri, yam fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Okra Groundnut Soup',   { price: 4000, desc: 'Garri, kwacoco' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Banga Soup',            { price: 4000, desc: 'Kwacoco' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Huckleberry',           { price: 3500, desc: 'Corn fufu, Ibo coco yams' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Eru',                   { price: 3500, desc: 'Water fufu, Garri' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Edika-Ikong',           { price: 4000, desc: 'Water fufu, Garri' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Vegetable Soup',        { price: 3500, desc: 'Water fufu, Garri' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Sweet Bitterleaf Soup', { price: 3500, desc: 'Water fufu, yam fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Ndolé with meat',       { price: 3500, desc: 'Miondo, plantains, yam, fried plantains' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Ndolé with Shrimps',    { price: 4000, desc: 'Miondo, plantains, yam, fried plantains' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Country Bitterleaf Soup', { price: 3500, desc: 'Corn fufu, Akwa fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Okongohbong Egusi Soup',  { price: 4000, desc: 'Plantains, yams' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Achu Soup',             { price: 3000, desc: 'Achu fufu' }),
  o('soups', 'African Soups', 'served with choice of fufu or side as indicated', 'Garden Eggs with Greens', { price: 3500, desc: 'Plantains' }),

  // Soups & Stews — Pepper Soups
  o('soups', 'Pepper Soups', null, 'Fresh Sea Fish Pepper Soup', { price: 4000, desc: 'served with plantains, potatoes, or yams' }),
  o('soups', 'Pepper Soups', null, 'Oxtail Pepper Soup',         { price: 3500, desc: 'served with plantains, potatoes, or yams' }),
  o('soups', 'Pepper Soups', null, 'Ox Feet Pepper Soup',        { price: 3500, desc: 'served with plantains, potatoes, or yams' }),

  // Local Delicacies
  o('local', 'House Delicacies', null, 'Ekwang',     { price: 4000 }),
  o('local', 'House Delicacies', null, 'Corn Chaff', { price: 3500 }),
  o('local', 'House Delicacies', null, 'Pomme Pilé', { price: 3500 }),
  o('local', 'House Delicacies', null, 'Nangtarré',  { price: 3500 }),

  // Grills & Proteins — Grills & Sautés
  o('grills', 'Grills & Sautés', null, 'Grilled Steak',          { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Smoked Pork',            { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Grilled Pork Chops',     { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Grilled Pork Ribs',      { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Grilled Lamb Chops',     { price: 4000, available: false }),
  o('grills', 'Grills & Sautés', null, 'Sautéed Lamb',           { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Spiced Goat',            { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Steamed Goat',           { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Sautéed Bush Meat',      { price: 5000, available: false, featured: true }),
  o('grills', 'Grills & Sautés', null, 'Sautéed Chicken Wings',  { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Sautéed Turkey Wings',   { price: 4000 }),
  o('grills', 'Grills & Sautés', null, 'Sautéed Land Snails',    { price: 5000 }),

  // Grills & Proteins — By the Portion
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Grilled Chicken', { price_text: '4,000 / 6,000 / 12,000 frs', desc: '¼ · ½ · Whole' }),
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Dj Poulet',       { price_text: '4,000 / 6,000 / 12,000 frs', desc: '¼ · ½ · Whole' }),
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Grilled Fish',    { price_text: '6,000 / 8,000 / 14,000 frs', desc: 'small · medium · large' }),
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Grilled Prawns',  { price: 6000 }),
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Grilled Shrimps', { price: 5000 }),
  o('grills', 'By the Portion', 'Quarter · Half · Whole', 'Seafood Boil',    { price_text: '10,000 / 15,000 / 20,000 frs', desc: 'three sizes to share' }),

  // Platters
  p('platters', 'I',   'Platter One',      '½ grilled chicken · 2 prawns · 3 slices of grilled pork · vegetables · mashed plantains', 20000),
  p('platters', 'II',  'Platter Two',      '1 whole grilled chicken · 4 prawns · 4 slices of grilled pork · coleslaw · mashed plantains · fries', 30000),
  p('platters', 'III', 'Platter Three',    '1 whole chicken · 6 prawns · 6 slices of grilled pork · 1 grilled fish · vegetables · mashed plantains · fries', 40000),
  p('platters', 'IV',  'Seafood Platter',  '1 bar fish · 1 sol fish · prawns · shrimp · steamed vegetables · miondo · fried ripe plantains', 40000),
  p('platters', 'V',   'Heritage Platter', '1 whole chicken · 6 prawns · 6 slices of grilled pork · 1 grilled fish · 4 sausages · 2 tortilla wraps · vegetables · mashed plantains · fries', 50000),

  // Burgers, Pizzas & Wraps
  o('burgers', 'Burgers & Wraps', null, 'Hamburger',              { price: 2000 }),
  o('burgers', 'Burgers & Wraps', null, 'Chicken Burger',         { price: 2500 }),
  o('burgers', 'Burgers & Wraps', null, 'Bacon Cheddar Burger',   { price: 3000 }),
  o('burgers', 'Burgers & Wraps', null, 'Beef Tortilla Wraps',    { price: 2000 }),
  o('burgers', 'Burgers & Wraps', null, 'Chicken Tortilla Wraps', { price: 2000 }),
  o('burgers', 'Pizzas', 'Small · Medium · Large', 'Meat Lovers Pizza', { price_text: '5,000 / 10,000 / 15,000 frs' }),
  o('burgers', 'Pizzas', 'Small · Medium · Large', 'Chicken Pizza',     { price_text: '6,000 / 12,000 / 18,000 frs' }),
  o('burgers', 'Pizzas', 'Small · Medium · Large', 'Vegetable Pizza',   { price_text: '6,000 frs (small)' }),

  // Breakfast
  o('breakfast', 'Hot Drinks', null, 'Espresso',        { price: 1000 }),
  o('breakfast', 'Hot Drinks', null, 'Americano',       { price: 1000 }),
  o('breakfast', 'Hot Drinks', null, 'Latte',           { price: 2000 }),
  o('breakfast', 'Hot Drinks', null, 'Cappuccino',      { price: 2000 }),
  o('breakfast', 'Hot Drinks', null, 'Hot Chocolate',   { price: 1000 }),
  o('breakfast', 'Cold Drinks', null, 'Iced Coffee',    { price: 1500 }),
  o('breakfast', 'Cold Drinks', null, 'Iced Tea',       { price: 2000 }),
  o('breakfast', 'Breakfast Meals', null, 'Toast with Butter & Jam',  { price: 1000 }),
  o('breakfast', 'Breakfast Meals', null, 'Plain Omelette',           { price: 1500 }),
  o('breakfast', 'Breakfast Meals', null, 'Sausage or Tuna Omelette', { price: 2000 }),
  o('breakfast', 'Breakfast Meals', null, 'Croissant',                { price: 1000 }),
  o('breakfast', 'Breakfast Meals', null, 'Pain au Chocolat',         { price: 1000 }),
  o('breakfast', 'Breakfast Meals', null, 'Continental Breakfast',    { price: 4000, desc: 'plain omelette, bread, croissant or pain au chocolat, any coffee & natural juice' }),
];

const BEVERAGES = {
  hot:       { title: 'Hot Drinks',  sub: 'Espresso bar', items: [['Espresso','finely-ground · single shot'],['Americano','long pour'],['Latte','silk-textured milk'],['Cappuccino','a quarter of foam'],['Hot Chocolate','house blend']] },
  cold:      { title: 'Cold Drinks', sub: 'Over ice',     items: [['Iced Coffee',''],['Iced Tea','']] },
  water:     { title: 'Water',       sub: 'Still — Supermont · Tangui', items: [['1.5 L','1,000 frs'],['0.5 L','500 frs']] },
  soft:      { title: 'Soft Drinks', sub: '1,000 frs',    chips: ['Coca-Cola','Fanta','Sprite','Schweppes','Top Ananas','Top Orange','Top Grenadine','Vimto','Cocktails de Fruits'] },
  juice:     { title: 'Natural Fruit Juices', sub: 'Pressed daily · 1 L for 2,000 frs', chips: ['Pineapple, Ginger & Turmeric','Pineapple','Orange','Carrot','Green Juice — cucumber, celery, green apples, lemon, ginger','Red Delight — Foléré','House Cocktail'] },
  beers:     { title: 'Beers',       sub: 'Bottled & on draft', items: [['33 Export','1,500 frs'],['Guinness 33cl','1,500 frs'],['Guinness 65cl','2,000 frs'],['Malta Guinness','1,000 frs'],['Heineken','1,500 frs'],['Bavaria','1,500 frs'],['Pression (Draft) 1 L / 50 cl','on tap'],['Tango 1 L / 50 cl','on tap']] },
  wines:     { title: 'Wines',       sub: 'White · Rosé · Red · Prosecco', chips: ['Sauvignon Blanc','Chardonnay','Prosecco','Moscato','Rosé (selection)','Red (selection)'] },
  aperitifs: { title: 'Apéritifs',   sub: 'Pre-dinner', chips: ['Martini','Campari','Ricard / Pastis','Vermouth'] },
  cocktails: { title: 'Classic Cocktails', sub: 'Built or stirred', chips: ['Dry Martini','Long Island Iced Tea','Bloody Mary','Cosmopolitan','White Russian','Mojito','Piña Colada','Margarita','Tequila Sunrise','Negroni','Americano','Old Fashioned','Espresso Martini','Manhattan'] },
  mocktails: { title: 'Classic Mocktails', sub: 'No alcohol, all spirit', items: [['Pussyfoot','pineapple · lemon · orange · grenadine'],['Panoramix','orange · pineapple · passion fruit · banana'],['Banana Island','guava · mango · banana'],['Virgin Colada','pineapple · coconut milk syrup'],['Virgin Mojito','fresh mint · lemon · syrup · sprite'],['House Shake','banana · pineapple · pawpaw'],['Seasonal Smoothie','fruit of the season'],['Milkshake','classic']] },
  whisky:    { title: 'Whisky',      sub: 'Scotch, Bourbon & Blends', chips: ["Grant's",'Johnnie Walker Red','Johnnie Walker Black','Johnnie Walker Gold','Johnnie Walker Platinum','Chivas Regal 12','Chivas Regal 15','Chivas Regal 18','Glenfiddich 12','Glenfiddich 15','Glenfiddich 18',"Jack Daniel's"] },
  spirits:   { title: 'Cognac · Gin · Vodka · Rum · Tequila', sub: 'Top shelf', chips: ['Hennessy VS','Hennessy VSOP','Hennessy XO','Absolut Vodka','Cîroc','Havana Club','Saint James Rum','Tequila'] },
};

const EVENTS = [
  { id: 'e1', title: 'Heritage Jazz Night',     date: '2026-05-24', time: '20:00', capacity: 60,  booked: 47, status: 'published', desc: "Live trio in the lounge — small plates and a cocktail menu by the bar manager." },
  { id: 'e2', title: "Sunday Brunch — Mother's Day", date: '2026-06-15', time: '11:00', capacity: 80,  booked: 24, status: 'published', desc: 'Continental + Cameroonian brunch with bottomless juice. Reserve a table for two or twelve.' },
  { id: 'e3', title: 'Wine Pairing Dinner',     date: '2026-06-28', time: '19:30', capacity: 36,  booked: 0,  status: 'draft',     desc: 'Five-course tasting with a guest sommelier. Capped at six tables.' },
  { id: 'e4', title: 'Bamenda Food Forum',      date: '2026-07-12', time: '18:00', capacity: 120, booked: 0,  status: 'draft',     desc: 'A panel on West African culinary heritage, followed by tasting plates.' },
];

const PROMOTIONS = [
  { id: 'p1', title: 'Weekday Lunch — 15% off',     code: 'LUNCH15',   discount: 15,   kind: 'percent', from: '2026-05-01', to: '2026-06-30', status: 'active',    redemptions: 124, channel: ['site','app'] },
  { id: 'p2', title: 'Two Cocktails for One',       code: '2FOR1',     discount: 50,   kind: 'percent', from: '2026-05-15', to: '2026-05-31', status: 'active',    redemptions: 38,  channel: ['site'] },
  { id: 'p3', title: 'Family Platter — 5,000 frs off', code: 'FAMILY5K', discount: 5000, kind: 'fixed',  from: '2026-06-01', to: '2026-06-15', status: 'scheduled', redemptions: 0,   channel: ['site','sms'] },
  { id: 'p4', title: 'Heritage Hour — Free Bites',  code: 'HOUR',      discount: 0,    kind: 'gift',    from: '2026-04-01', to: '2026-04-30', status: 'expired',   redemptions: 412, channel: ['site','app'] },
];

const NOTIFICATIONS = [
  { id: 'n1', title: 'Tonight: Live Jazz from 8pm',           body: 'Join us in the lounge — small plates till midnight.', target: 'all',    sentAt: '2026-05-19 17:00', opens: 412 },
  { id: 'n2', title: 'New on the menu: Goat Pepper Soup',     body: 'Slow-cooked, served with plantain or yam.',          target: 'members', sentAt: '2026-05-12 10:30', opens: 188 },
  { id: 'n3', title: 'Weekend brunch is back',                body: 'Saturdays and Sundays, 9 till 1.',                    target: 'all',    sentAt: '2026-05-04 09:00', opens: 287 },
];

const SETTINGS = {
  house: {
    name: 'Pure Heritage',
    address: 'Upstation, Bamenda',
    region: 'North-West, Cameroon',
    phone: '+237 6 00 00 00 00',
    email: 'hello@pureheritage.cm',
    instagram: '@pureheritage',
    facebook: 'pureheritagebamenda',
  },
  hours: {
    mon: '7:00 – 23:00',
    tue: '7:00 – 23:00',
    wed: '7:00 – 23:00',
    thu: '7:00 – 23:00',
    fri: '7:00 – 01:00',
    sat: '7:00 – 01:00',
    sun: '8:00 – 23:00',
  },
};

const ACTIVITY = [
  { id: 'a1', kind: 'reservation', text: '**New reservation** — party of 4 for Saturday 21:00',                       at: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
  { id: 'a2', kind: 'menu',        text: '**Item updated** — Grilled Lamb Chops set to *out of stock*',               at: new Date(Date.now() - 32 * 60 * 1000).toISOString() },
  { id: 'a3', kind: 'promo',       text: '**Promo redeemed** — 2FOR1 used by a member at table 12',                   at: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
  { id: 'a4', kind: 'notif',       text: '**Push sent** — Tonight: Live Jazz · 412 opens',                            at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: 'a5', kind: 'reservation', text: '**New reservation** — party of 2 for tonight 19:30',                        at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
  { id: 'a6', kind: 'event',       text: "**Event published** — Sunday Brunch · Mother's Day",                        at: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString() },
];

const RESERVATIONS = [
  { id: 'r1', name: 'Aicha Mballa', email: 'aicha@example.com', phone: '+237 6 12 34 56 78', party: 4, date: '2026-05-23', time: '21:00', notes: 'Window booth if possible.', status: 'confirmed', createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
  { id: 'r2', name: 'Eric Nfor',    email: 'eric@example.com',  phone: '+237 6 87 65 43 21', party: 2, date: '2026-05-20', time: '19:30', notes: '',                          status: 'pending',   createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
];

const SEED = {
  food: FOOD_ITEMS,
  food_categories: FOOD_CATEGORIES,
  beverages: BEVERAGES,
  events: EVENTS,
  promotions: PROMOTIONS,
  notifications: NOTIFICATIONS,
  reservations: RESERVATIONS,
  activity: ACTIVITY,
  settings: SETTINGS,
};

module.exports = { SEED, FOOD_CATEGORIES, FOOD_ITEMS, BEVERAGES, EVENTS, PROMOTIONS, NOTIFICATIONS, RESERVATIONS, SETTINGS, ACTIVITY };
