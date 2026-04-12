let recipesData = [];

const recipeGrid = document.getElementById('recipeGrid');
const searchInput = document.getElementById('searchInput');
const filterChips = document.getElementById('filterChips');
const emptyState = document.getElementById('emptyState');
const sortSelect = document.getElementById('sortSelect');

/* THEME */
const themeToggle = document.getElementById('themeToggle');

const applyTheme = (theme) => {
  if (theme === 'light') {
    document.body.classList.add('light-mode');
    themeToggle.innerHTML = '<i class="bi bi-sun"></i>';
  } else {
    document.body.classList.remove('light-mode');
    themeToggle.innerHTML = '<i class="bi bi-moon"></i>';
  }
};

themeToggle.addEventListener('click', () => {
  const isLight = document.body.classList.contains('light-mode');
  const newTheme = isLight ? 'dark' : 'light';
  localStorage.setItem('theme', newTheme);
  applyTheme(newTheme);
});

applyTheme(localStorage.getItem('theme') || 'dark');

/* FILTER + SORT */
let currentCategory = 'All';
let currentSearch = '';
let currentSort = 'default';

const renderRecipes = (recipes) => {
  recipeGrid.innerHTML = '';

  if (recipes.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  recipes.forEach(r => {
    recipeGrid.innerHTML += `
      <div class="recipe-card">
        <img src="${r.image}">
        <h3>${r.title}</h3>
        <p>${r.time} • ${r.likes} likes</p>
      </div>
    `;
  });
};

const filterAndRender = () => {
  let filtered = recipesData.filter(r => {
    return (
      (currentCategory === 'All' || r.category === currentCategory) &&
      r.title.toLowerCase().includes(currentSearch)
    );
  });

  if (currentSort === 'time-low') {
    filtered.sort((a, b) => parseInt(a.time) - parseInt(b.time));
  } else if (currentSort === 'time-high') {
    filtered.sort((a, b) => parseInt(b.time) - parseInt(a.time));
  } else if (currentSort === 'likes-high') {
    filtered.sort((a, b) => b.likes - a.likes);
  }

  renderRecipes(filtered);
};

/* EVENTS */
searchInput.addEventListener('input', (e) => {
  currentSearch = e.target.value.toLowerCase();
  filterAndRender();
});

sortSelect.addEventListener('change', (e) => {
  currentSort = e.target.value;
  filterAndRender();
});

/* API */
const initAPI = async () => {
  const res = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=');
  const data = await res.json();

  recipesData = data.meals.map(meal => ({
    id: meal.idMeal,
    title: meal.strMeal,
    category: meal.strCategory,
    time: Math.floor(Math.random()*30 + 15) + " min",
    likes: Math.floor(Math.random()*500),
    image: meal.strMealThumb
  }));

  filterAndRender();
};

document.addEventListener('DOMContentLoaded', initAPI);