// TMDb API Configuration
const API_KEY = 'YOUR_TMDB_API_KEY_HERE'; // Users will need to replace this
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const moviesGrid = document.getElementById('movies-grid');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessage = document.getElementById('error-message');
const noResults = document.getElementById('no-results');

// State Management
let currentSearchTerm = '';
let isLoading = false;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadPopularMovies(); // Load popular movies on initial load
});

// Event Listeners
function initializeEventListeners() {
    // Search input event listener
    searchInput.addEventListener('input', debounce(handleSearch, 500));
    
    // Search button click
    searchButton.addEventListener('click', () => {
        handleSearch();
    });
    
    // Enter key press in search input
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
}

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle Search
async function handleSearch() {
    const searchTerm = searchInput.value.trim();
    
    if (searchTerm === currentSearchTerm) return;
    
    currentSearchTerm = searchTerm;
    
    if (searchTerm === '') {
        loadPopularMovies();
        return;
    }
    
    if (searchTerm.length < 2) return;
    
    await searchMovies(searchTerm);
}

// Search Movies via TMDb API
async function searchMovies(query) {
    if (isLoading) return;
    
    showLoading();
    hideError();
    hideNoResults();
    
    try {
        const response = await fetch(
            `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=1`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        hideLoading();
        
        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
        } else {
            showNoResults();
        }
        
    } catch (error) {
        console.error('Error searching movies:', error);
        hideLoading();
        showError('Failed to search movies. Please check your API key and try again.');
    }
}

// Load Popular Movies (default view)
async function loadPopularMovies() {
    if (isLoading) return;
    
    showLoading();
    hideError();
    hideNoResults();
    
    try {
        const response = await fetch(
            `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=1`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        hideLoading();
        
        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
        } else {
            showError('No popular movies found.');
        }
        
    } catch (error) {
        console.error('Error loading popular movies:', error);
        hideLoading();
        showError('Failed to load movies. Please check your API key and internet connection.');
    }
}

// Display Movies in Grid
function displayMovies(movies) {
    moviesGrid.innerHTML = '';
    
    movies.forEach((movie, index) => {
        const movieCard = createMovieCard(movie, index);
        moviesGrid.appendChild(movieCard);
    });
}

// Create Movie Card Element
function createMovieCard(movie, index) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.style.animationDelay = `${index * 0.1}s`;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View details for ${movie.title}`);
    
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/500x750/333/fff?text=No+Image';
    
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown';
    
    card.innerHTML = `
        <img 
            src="${posterPath}" 
            alt="Poster for ${movie.title}" 
            class="movie-poster"
            loading="lazy"
            onerror="this.src='https://via.placeholder.com/500x750/333/fff?text=No+Image'"
        >
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <div class="movie-rating" aria-label="Rating ${rating} out of 10">
                <span class="rating-star" aria-hidden="true">★</span>
                <span class="rating-value">${rating}</span>
            </div>
            <div class="movie-year" aria-label="Released in ${year}">${year}</div>
        </div>
    `;
    
    // Add click and keyboard event listeners
    const handleMovieSelect = () => showMovieDetails(movie);
    
    card.addEventListener('click', handleMovieSelect);
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleMovieSelect();
        }
    });
    
    return card;
}

// Show Movie Details (placeholder for future enhancement)
function showMovieDetails(movie) {
    alert(`Movie: ${movie.title}\nRating: ${movie.vote_average}\nOverview: ${movie.overview || 'No overview available.'}`);
}

// UI State Management Functions
function showLoading() {
    isLoading = true;
    loadingSpinner.classList.remove('hidden');
    moviesGrid.innerHTML = '';
}

function hideLoading() {
    isLoading = false;
    loadingSpinner.classList.add('hidden');
}

function showError(message) {
    errorMessage.querySelector('p').textContent = message;
    errorMessage.classList.remove('hidden');
    moviesGrid.innerHTML = '';
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showNoResults() {
    noResults.classList.remove('hidden');
    moviesGrid.innerHTML = '';
}

function hideNoResults() {
    noResults.classList.add('hidden');
}

// API Key Validation
function validateApiKey() {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE' || !API_KEY) {
        showError('Please add your TMDb API key to the script.js file. Get your free API key at https://www.themoviedb.org/settings/api');
        return false;
    }
    return true;
}

// Check API key on load
if (!validateApiKey()) {
    console.warn('TMDb API key not configured. Please add your API key to script.js');
}

