const $ = (selector) => document.querySelector(selector);

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const MEAL_TYPES = ['Завтрак', 'Обед', 'Ужин', 'Перекус', 'Дополнительное блюдо'];

const bases = [
  {name:'рис', group:'grain', gluten:false}, {name:'гречка', group:'grain', gluten:false},
  {name:'киноа', group:'grain', gluten:false}, {name:'паста', group:'grain', gluten:true},
  {name:'булгур', group:'grain', gluten:true}, {name:'картофель', group:'vegetable', gluten:false},
  {name:'кус-кус', group:'grain', gluten:true}, {name:'лапша', group:'grain', gluten:true},
  {name:'чечевица', group:'legume', gluten:false}, {name:'нут', group:'legume', gluten:false}
];
const mains = [
  {name:'курицей', group:'meat', protein:true}, {name:'индейкой', group:'meat', protein:true},
  {name:'лососем', group:'fish', protein:true}, {name:'тунцом', group:'fish', protein:true},
  {name:'тофу', group:'plant', protein:true}, {name:'нутом', group:'plant', protein:true},
  {name:'говядиной', group:'meat', protein:true}, {name:'яйцом', group:'egg', protein:true},
  {name:'фасолью', group:'plant', protein:true}, {name:'креветками', group:'fish', protein:true}
];
const vegetables = ['брокколи','сладким перцем','кабачком','морковью','шпинатом','томатами','цветной капустой','стручковой фасолью','баклажаном','горошком'];
const sauces = ['сливочно-чесночным соусом','томатным соусом','соусом терияки','лимонно-травяной заправкой','соусом карри','песто','йогуртовым соусом','кунжутной заправкой','соусом из паприки','кокосовым соусом'];
const styles = ['домашнее рагу','ароматная боул-тарелка','запечённое блюдо','тёплый салат','сытная сковородка','пряное карри','лёгкая паста','овощная запеканка','азиатский вок','средиземноморская тарелка'];
const images = {
  grain:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&auto=format&fit=crop',
  meat:'https://images.unsplash.com/photo-1547592180-85f173990554?w=700&auto=format&fit=crop',
  fish:'https://images.unsplash.com/photo-1467282935908-0a1ba6a0a9c5?w=700&auto=format&fit=crop',
  plant:'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop',
  egg:'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=700&auto=format&fit=crop',
  vegetable:'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=700&auto=format&fit=crop'
};

const money = n => new Intl.NumberFormat('ru-RU', {style:'currency', currency:'RUB', maximumFractionDigits:0}).format(n);
const clean = value => value.toLocaleLowerCase('ru').trim();
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));


// Оценка стоимости ингредиентов в стиле ценников Пятёрочки.
// Это ориентиры, а не онлайн-каталог: цена зависит от города, магазина и акций.
const STORE_PRICES = {
  rice: 185, buckwheat: 78, quinoa: 520, pasta: 225, bulgur: 210,
  potato: 36, couscous: 230, noodles: 190, lentils: 180, chickpeas: 170,
  chicken: 470, turkey: 620, salmon: 1250, tuna: 950, tofu: 650,
  beef: 780, egg: 13, beans: 160, shrimp: 1150,
  vegetables: 170, sauce: 95, oil: 160, spices: 18
};
function estimatePortionCost(base, main) {
  const baseKey = ({'рис':'rice','гречка':'buckwheat','киноа':'quinoa','паста':'pasta',
    'булгур':'bulgur','картофель':'potato','кус-кус':'couscous','лапша':'noodles',
    'чечевица':'lentils','нут':'chickpeas'})[base.name] || 'rice';
  const mainKey = ({'курицей':'chicken','индейкой':'turkey','лососем':'salmon',
    'тунцом':'tuna','тофу':'tofu','нутом':'chickpeas','говядиной':'beef',
    'яйцом':'egg','фасолью':'beans','креветками':'shrimp'})[main.name] || 'chicken';
  return Math.round(
    STORE_PRICES[baseKey] * 0.08 +
    STORE_PRICES[mainKey] * (mainKey === 'egg' ? 1 : 0.12) +
    STORE_PRICES.vegetables * 0.12 +
    STORE_PRICES.sauce * 0.025 +
    STORE_PRICES.oil * 0.008 +
    STORE_PRICES.spices * 0.004
  );
}

function buildCatalog() {
  const catalog = [];
  // 10 × 10 × 10 = 1 000 сочетаний основы, главного ингредиента и овоща.
  for (let b=0; b<bases.length; b++) {
    for (let m=0; m<mains.length; m++) {
      for (let v=0; v<vegetables.length; v++) {
        const base = bases[b], main = mains[m], veg = vegetables[v];
        const sauce = sauces[(b*3 + m*2 + v) % sauces.length];
        const style = styles[(b + m + v) % styles.length];
        const time = 20 + ((b*7 + m*5 + v*3) % 46);
        const difficulty = time < 31 ? 'Легко' : time < 51 ? 'Средне' : 'Сложно';
        const price = estimatePortionCost(base, main);
        catalog.push({
          id: catalog.length + 1,
          title: `${style[0].toUpperCase()+style.slice(1)} с ${main.name}, ${base.name} и ${veg}`,
          base, main, veg, sauce, time, difficulty, price,
          image: images[main.group] || images.grain,
          ingredients: [
            `${base.name} — 80 г`, `${main.name} — 120 г`, `${veg} — 100 г`,
            `${sauce} — 2 ст. л.`, 'оливковое масло — 1 ч. л.',
            'соль, перец и специи — по вкусу'
          ]
        });
      }
    }
  }
  return catalog;
}
const catalog = buildCatalog();

function getFilters() {
  return {
    excluded: $('#exclude').value.split(',').map(clean).filter(Boolean),
    prefs: [...document.querySelectorAll('input[name="pref"]:checked')].map(x => x.value),
    budgetType: $('#budgetType').value,
    budget: Math.max(10, Number($('#budget').value) || 100),
    guests: Math.max(1, Number($('#guests').value) || 1),
    difficulty: $('#difficulty').value,
    maxTime: Number($('#maxTime').value),
    meals: Number($('#mealsPerDay').value)
  };
}

function filterCatalog(f) {
  let list = catalog.filter(r => {
    const text = clean([r.title, r.base.name, r.main.name, r.veg, r.sauce].join(' '));
    if (f.excluded.some(word => word && text.includes(word))) return false;
    if (f.difficulty !== 'any' && r.difficulty !== f.difficulty) return false;
    if (r.time > f.maxTime) return false;
    if (f.prefs.includes('vegetarian') && !['plant','egg'].includes(r.main.group)) return false;
    if (f.prefs.includes('vegan') && r.main.group !== 'plant') return false;
    if (f.prefs.includes('high-protein') && !r.main.protein) return false;
    if (f.prefs.includes('quick') && r.time > 30) return false;
    if (f.prefs.includes('gluten-free') && (r.base.gluten || r.base.name === 'паста')) return false;
    return true;
  });
  if (f.prefs.includes('budget')) list.sort((a,b) => a.price-b.price);
  else list.sort((a,b) => a.time-b.time);
  return list;
}

function makeSteps(recipe, guests) {
  const scale = guests;
  return [
    `Подготовьте ингредиенты: промойте ${recipe.base.name} и ${recipe.veg}, нарежьте овощи. Отмерьте порции на ${scale} чел.`,
    `Приготовьте ${recipe.base.name} по инструкции на упаковке. Если используете картофель, отварите или запеките его до мягкости.`,
    `На сковороде разогрейте немного масла. Приготовьте ${recipe.main.name} до полной готовности, периодически помешивая.`,
    `Добавьте ${recipe.veg} и готовьте 5–8 минут. Вмешайте ${recipe.sauce}, приправьте солью и перцем.`,
    `Соедините с основой, прогрейте ещё 1–2 минуты и подавайте.`
  ];
}

function renderDish(recipe, type, guests) {
  const ingredients = recipe.ingredients.map(item => {
    const match = item.match(/^(.*?) — (.*)$/);
    if (!match) return `<li>${escapeHTML(item)}</li>`;
    const amount = match[2].replace(/(\d+(?:\.\d+)?)\s*г/, (_,n) => `${Math.round(Number(n)*guests)} г`);
    return `<li>${escapeHTML(match[1])} — ${escapeHTML(amount)}</li>`;
  }).join('');
  const steps = makeSteps(recipe, guests).map(step => `<li>${escapeHTML(step)}</li>`).join('');
  return `<article class="dish">
    <img src="${recipe.image}" alt="${escapeHTML(recipe.title)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=700&auto=format&fit=crop'">
    <div>
      <span class="dish-type">${escapeHTML(type)}</span>
      <h4>${escapeHTML(recipe.title)}</h4>
      <div class="meta">
        <span>◷ ${recipe.time} мин</span><span>${escapeHTML(recipe.difficulty)}</span>
        <span>≈ ${money(recipe.price*guests)} на ${guests} чел.</span>
      </div>
      <div class="recipe"><details>
        <summary>Посмотреть рецепт и ингредиенты</summary>
        <div class="recipe-content">
          <strong>Ингредиенты на ${guests} чел.</strong><ul>${ingredients}</ul>
          <strong>Приготовление</strong><ol>${steps}</ol>
        </div>
      </details></div>
    </div>
  </article>`;
}

function generateMenu() {
  const f = getFilters();
  const candidates = filterCatalog(f);
  const targetCount = 7 * f.meals;
  if (!candidates.length) {
    $('#weekMenu').innerHTML = '<div class="panel">По таким условиям блюда не нашлись. Попробуйте увеличить время готовки или изменить фильтры.</div>';
    $('#summary').textContent = 'Измените фильтры, чтобы получить меню.';
    $('#results').hidden = false;
    return;
  }
  const picked = [];
  // Перемешиваем каталог, сохраняя приоритет сортировки по времени/цене.
  const pool = candidates.slice();
  while (picked.length < targetCount && pool.length) {
    const index = Math.floor(Math.random() * Math.min(pool.length, Math.max(1, Math.ceil(pool.length * .35))));
    picked.push(pool.splice(index, 1)[0]);
  }
  const dailyBudget = f.budgetType === 'day' ? f.budget : f.budget / 7;
  const estimatedDay = picked.reduce((sum,r,i) => sum + (i < f.meals ? r.price*f.guests : 0), 0);
  $('#summary').textContent = `7 дней · ${f.guests} чел. · ${f.meals} блюда в день · доступно вариантов: ${candidates.length.toLocaleString('ru-RU')} из 1 000`;
  $('#weekMenu').innerHTML = DAYS.map((day, dayIndex) => {
    const daily = picked.slice(dayIndex*f.meals, (dayIndex+1)*f.meals);
    const total = daily.reduce((sum,r) => sum + r.price*f.guests, 0);
    return `<section class="day-card">
      <div class="day-heading"><h3>${day}</h3><span class="day-total">≈ ${money(total)} за день</span></div>
      <div class="dish-list">${daily.map((r,i) => renderDish(r, MEAL_TYPES[i] || 'Блюдо', f.guests)).join('')}</div>
    </section>`;
  }).join('');
  const weekCost = picked.reduce((sum,r) => sum + r.price*f.guests, 0);
  const limit = f.budgetType === 'week' ? f.budget : f.budget*7;
  const status = weekCost <= limit ? 'Меню укладывается в заданный бюджет по приблизительной оценке.' : `Оценка меню (${money(weekCost)}) выше заданного лимита (${money(limit)}).`;
  $('#summary').textContent += ` · ${status}`;
  $('#results').hidden = false;
}

$('#filtersForm').addEventListener('submit', event => {
  event.preventDefault();
  generateMenu();
  $('#results').scrollIntoView({behavior:'smooth', block:'start'});
});
$('#regenerate').addEventListener('click', generateMenu);
