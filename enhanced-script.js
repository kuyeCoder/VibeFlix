// Enhanced TMDb API Configuration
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
const paginationContainer = document.getElementById('pagination-container');

// State Management
let currentSearchTerm = '';
let currentPage = 1;
let totalPages = 1;
let isLoading = false;
let searchMode = false;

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
    
    if (searchTerm === currentSearchTerm && currentPage === 1) return;
    
    currentSearchTerm = searchTerm;
    currentPage = 1;
    
    if (searchTerm === '') {
        searchMode = false;
        loadPopularMovies();
        return;
    }
    
    if (searchTerm.length < 2) return;
    
    searchMode = true;
    await searchMovies(searchTerm, 1);
}

// Search Movies via TMDb API with pagination
async function searchMovies(query, page = 1) {
    if (isLoading) return;
    
    showLoading();
    hideError();
    hideNoResults();
    
    try {
        const response = await fetch(
            `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        hideLoading();
        
        if (data.results && data.results.length > 0) {
            currentPage = page;
            totalPages = Math.min(data.total_pages, 500); // TMDb limits to 500 pages
            displayMovies(data.results);
            updatePagination();
        } else {
            showNoResults();
            hidePagination();
        }
        
    } catch (error) {
        console.error('Error searching movies:', error);
        hideLoading();
        showError('Failed to search movies. Please check your API key and try again.');
        hidePagination();
    }
}

// Load Popular Movies with pagination
async function loadPopularMovies(page = 1) {
    if (isLoading) return;
    
    showLoading();
    hideError();
    hideNoResults();
    
    try {
        const response = await fetch(
            `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        hideLoading();
        
        if (data.results && data.results.length > 0) {
            currentPage = page;
            totalPages = Math.min(data.total_pages, 500); // TMDb limits to 500 pages
            displayMovies(data.results);
            updatePagination();
        } else {
            showError('No popular movies found.');
            hidePagination();
        }
        
    } catch (error) {
        console.error('Error loading popular movies:', error);
        hideLoading();
        showError('Failed to load movies. Please check your API key and internet connection.');
        hidePagination();
    }
}

// Display Movies in Grid (up to 4 rows = 16 movies)
function displayMovies(movies) {
    moviesGrid.innerHTML = '';
    
    // Display up to 16 movies (4 rows of 4)
    const moviesToShow = movies.slice(0, 16);
    
    moviesToShow.forEach((movie, index) => {
        const movieCard = createMovieCard(movie, index);
        moviesGrid.appendChild(movieCard);
    });
}

// Create Movie Card Element with trailer support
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
        <div class="movie-poster-container">
            <img 
                src="${posterPath}" 
                alt="Poster for ${movie.title}" 
                class="movie-poster"
                loading="lazy"
                onerror="this.src='https://via.placeholder.com/500x750/333/fff?text=No+Image'"
            >
            <div class="play-overlay">
                <div class="play-button">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="5,3 19,12 5,21"></polygon>
                    </svg>
                </div>
            </div>
        </div>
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
    const handleMovieSelect = () => playMovieTrailer(movie);
    
    card.addEventListener('click', handleMovieSelect);
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleMovieSelect();
        }
    });
    
    return card;
}

// Play Movie Trailer
async function playMovieTrailer(movie) {
    try {
        showLoading();
        
        // Fetch movie videos (trailers)
        const response = await fetch(
            `${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        hideLoading();
        
        // Find YouTube trailer
        const trailer = data.results.find(video => 
            video.type === 'Trailer' && video.site === 'YouTube'
        );
        
        if (trailer) {
            openTrailerModal(movie, trailer);
        } else {
            showMovieDetails(movie);
        }
        
    } catch (error) {
        console.error('Error fetching trailer:', error);
        hideLoading();
        showMovieDetails(movie);
    }
}

// Open Trailer Modal
function openTrailerModal(movie, trailer) {
    const modal = document.createElement('div');
    modal.className = 'trailer-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${movie.title} - Trailer</h2>
                <button class="close-modal" aria-label="Close trailer">×</button>
            </div>
            <div class="video-container">
                <iframe 
                    src="https://www.youtube.com/embed/${trailer.key}?autoplay=1" 
                    frameborder="0" 
                    allowfullscreen
                    allow="autoplay; encrypted-media"
                ></iframe>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal events
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => closeTrailerModal(modal));
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeTrailerModal(modal);
        }
    });
    
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
            closeTrailerModal(modal);
            document.removeEventListener('keydown', escapeHandler);
        }
    });
}

// Close Trailer Modal
function closeTrailerModal(modal) {
    modal.remove();
}

// Show Movie Details (fallback when no trailer available)
function showMovieDetails(movie) {
    const modal = document.createElement('div');
    modal.className = 'details-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${movie.title}</h2>
                <button class="close-modal" aria-label="Close details">×</button>
            </div>
            <div class="movie-details">
                <div class="details-poster">
                    <img src="${movie.poster_path ? IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/300x450/333/fff?text=No+Image'}" alt="${movie.title}">
                </div>
                <div class="details-info">
                    <p><strong>Rating:</strong> ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}/10</p>
                    <p><strong>Release Date:</strong> ${movie.release_date || 'Unknown'}</p>
                    <p><strong>Overview:</strong></p>
                    <p>${movie.overview || 'No overview available.'}</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal events
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => modal.remove());
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Pagination Functions
function updatePagination() {
    if (!paginationContainer) return;
    
    paginationContainer.innerHTML = '';
    
    if (totalPages <= 1) {
        hidePagination();
        return;
    }
    
    const pagination = document.createElement('div');
    pagination.className = 'pagination';
    
    // Previous button
    if (currentPage > 1) {
        const prevBtn = createPaginationButton('Previous', () => {
            if (searchMode) {
                searchMovies(currentSearchTerm, currentPage - 1);
            } else {
                loadPopularMovies(currentPage - 1);
            }
        });
        pagination.appendChild(prevBtn);
    }
    
    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPaginationButton(i.toString(), () => {
            if (searchMode) {
                searchMovies(currentSearchTerm, i);
            } else {
                loadPopularMovies(i);
            }
        }, i === currentPage);
        pagination.appendChild(pageBtn);
    }
    
    // Next button
    if (currentPage < totalPages) {
        const nextBtn = createPaginationButton('Next', () => {
            if (searchMode) {
                searchMovies(currentSearchTerm, currentPage + 1);
            } else {
                loadPopularMovies(currentPage + 1);
            }
        });
        pagination.appendChild(nextBtn);
    }
    
    paginationContainer.appendChild(pagination);
    showPagination();
}

function createPaginationButton(text, onClick, isActive = false) {
    const button = document.createElement('button');
    button.className = `pagination-btn ${isActive ? 'active' : ''}`;
    button.textContent = text;
    button.addEventListener('click', onClick);
    return button;
}

// UI State Management Functions
function showLoading() {
    isLoading = true;
    loadingSpinner.classList.remove('hidden');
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
}

function hideNoResults() {
    noResults.classList.add('hidden');
}

function showPagination() {
    if (paginationContainer) {
        paginationContainer.classList.remove('hidden');
    }
}

function hidePagination() {
    if (paginationContainer) {
        paginationContainer.classList.add('hidden');
    }
}

// API Key Validation
function validateApiKey() {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE' || !API_KEY) {
        showError('Please add your TMDb API key to the enhanced-script.js file. Get your free API key at https://www.themoviedb.org/settings/api');
        return false;
    }
    return true;
}

// Check API key on load
if (!validateApiKey()) {
    console.warn('TMDb API key not configured. Please add your API key to enhanced-script.js');
}

