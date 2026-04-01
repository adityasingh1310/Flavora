// Global Recipe Data Array
let recipesData = [];

// DOM Elements
const recipeGrid = document.getElementById('recipeGrid');
const searchInput = document.getElementById('searchInput');
const filterChips = document.getElementById('filterChips');
const emptyState = document.getElementById('emptyState');

// Local Storage functionality for Likes
const getLikedRecipes = () => {
  const saved = localStorage.getItem('craveLikedRecipes');
  return saved ? JSON.parse(saved) : [];
};

const toggleLikeStorage = (id) => {
  let likedIds = getLikedRecipes();
  if (likedIds.includes(id)) {
    likedIds = likedIds.filter(likedId => likedId !== id);
  } else {
    likedIds.push(id);
  }
  localStorage.setItem('craveLikedRecipes', JSON.stringify(likedIds));
  return likedIds.includes(id);
};

// Render function
const renderRecipes = (recipes) => {
  recipeGrid.innerHTML = '';
  const likedIds = getLikedRecipes();

  if (recipes.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    recipes.forEach(recipe => {
      const isLiked = likedIds.includes(recipe.id);
      const iconClass = isLiked ? 'bi-heart-fill' : 'bi-heart';
      const likeBtnClass = isLiked ? 'like-btn liked' : 'like-btn';

      const card = document.createElement('article');
      card.className = 'recipe-card';
      card.innerHTML = `
        <div class="card-image-wrapper">
          <span class="category-tag">${recipe.category}</span>
          <button class="${likeBtnClass}" data-id="${recipe.id}" aria-label="Like recipe">
            <i class="bi ${iconClass}"></i>
          </button>
          <img src="${recipe.image}" alt="${recipe.title}" class="card-image" loading="lazy">
        </div>
        <div class="card-content">
          <h3 class="recipe-title">${recipe.title}</h3>
          <div class="recipe-meta">
            <span class="meta-item"><i class="bi bi-clock"></i> ${recipe.time}</span>
            <span class="meta-item"><i class="bi bi-fire"></i> <span class="like-count" data-count="${recipe.likes}">${recipe.likes + (isLiked ? 1 : 0)}</span> likes</span>
          </div>
        </div>
      `;
      recipeGrid.appendChild(card);
    });
  }
};

// Search & Filter Logic
let currentCategory = 'All';
let currentSearch = '';

const filterAndRender = () => {
  const filtered = recipesData.filter(recipe => {
    const matchesCategory = currentCategory === 'All' || recipe.category === currentCategory;
    const matchesSearch = recipe.title.toLowerCase().includes(currentSearch);
    return matchesCategory && matchesSearch;
  });
  renderRecipes(filtered);
};

// Render Filter Chips dynamically
const renderFilters = () => {
  const categories = ['All', ...new Set(recipesData.map(r => r.category))];
  
  filterChips.innerHTML = ''; // Clear chips
  categories.forEach(category => {
    const btn = document.createElement('button');
    btn.className = `chip ${category === currentCategory ? 'active' : ''}`;
    btn.setAttribute('data-category', category);
    btn.textContent = category === 'All' ? 'All Recipes' : category;
    filterChips.appendChild(btn);
  });
};

// API Fetch & Initialization
const initAPI = async () => {
  try {
    // Show a loading state conceptually
    recipeGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; color: var(--text-muted); font-size: 1.2rem;">Loading premium recipes...</p>';
    
    // Fetch data from TheMealDB API
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=');
    const data = await res.json();
    
    if (data.meals) {
      // Map API data to our structure
      recipesData = data.meals.map(meal => ({
        id: parseInt(meal.idMeal),
        title: meal.strMeal,
        category: meal.strCategory,
        time: Math.floor(Math.random()*(45 - 15 + 1) + 15) + " min", 
        likes: Math.floor(Math.random()*800) + 50,
        image: meal.strMealThumb
      }));
      
      renderFilters();
      filterAndRender();
    } else {
      recipesData = [];
      filterAndRender();
    }
  } catch (error) {
    console.error("Error fetching recipes: ", error);
    recipeGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; color: var(--accent); font-size: 1.2rem;">Failed to load recipes. Please try again later.</p>';
  }
};

// Event Listeners
searchInput.addEventListener('input', (e) => {
  currentSearch = e.target.value.toLowerCase();
  filterAndRender();
});

filterChips.addEventListener('click', (e) => {
  if (e.target.classList.contains('chip')) {
    document.querySelectorAll('.chip').forEach(chip => chip.classList.remove('active'));
    e.target.classList.add('active');
    
    currentCategory = e.target.getAttribute('data-category');
    filterAndRender();
  }
});

recipeGrid.addEventListener('click', (e) => {
  const likeBtn = e.target.closest('.like-btn');
  if (likeBtn) {
    const id = parseInt(likeBtn.getAttribute('data-id'));
    const isNowLiked = toggleLikeStorage(id);
    
    // Update button visual state
    const icon = likeBtn.querySelector('i');
    const likeCountSpan = likeBtn.closest('.recipe-card').querySelector('.like-count');
    const baseCount = parseInt(likeCountSpan.getAttribute('data-count'));

    if (isNowLiked) {
      likeBtn.classList.add('liked');
      icon.classList.replace('bi-heart', 'bi-heart-fill');
      likeCountSpan.textContent = baseCount + 1;
    } else {
      likeBtn.classList.remove('liked');
      icon.classList.replace('bi-heart-fill', 'bi-heart');
      likeCountSpan.textContent = baseCount;
    }
  }
});

// Start API fetch on DOM Load
document.addEventListener('DOMContentLoaded', initAPI);
