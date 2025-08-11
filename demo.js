// Demo version with mock data for testing without API key
// This allows users to see the app functionality before setting up their own API key

// Mock movie data for demonstration
const mockMovies = [
    {
        id: 1,
        title: "Oppenheimer",
        poster_path: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        vote_average: 8.3,
        release_date: "2023-07-20",
        overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II."
    },
    {
        id: 2,
        title: "Barbie",
        poster_path: "/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
        vote_average: 7.2,
        release_date: "2023-07-21",
        overview: "Barbie and Ken are having the time of their lives in the colorful and seemingly perfect world of Barbie Land."
    },
    {
        id: 3,
        title: "Guardians of the Galaxy Vol. 3",
        poster_path: "/r2J02Z2OpNTctfOSN1Ydgii51I3.jpg",
        vote_average: 8.0,
        release_date: "2023-05-05",
        overview: "Peter Quill, still reeling from the loss of Gamora, must rally his team around him to defend the universe."
    },
    {
        id: 4,
        title: "Spider-Man: Across the Spider-Verse",
        poster_path: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        vote_average: 8.6,
        release_date: "2023-06-02",
        overview: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People."
    },
    {
        id: 5,
        title: "John Wick: Chapter 4",
        poster_path: "/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
        vote_average: 7.8,
        release_date: "2023-03-24",
        overview: "John Wick uncovers a path to defeating The High Table."
    },
    {
        id: 6,
        title: "The Super Mario Bros. Movie",
        poster_path: "/qNBAXBIQlnOThrVvA6mA2B5ggV6.jpg",
        vote_average: 7.0,
        release_date: "2023-04-05",
        overview: "A plumber named Mario travels through an underground labyrinth with his brother Luigi."
    }
];

// Demo mode flag
let isDemoMode = true;

// Override the original functions for demo
function searchMoviesDemo(query) {
    showLoading();
    hideError();
    hideNoResults();
    
    // Simulate API delay
    setTimeout(() => {
        const filteredMovies = mockMovies.filter(movie => 
            movie.title.toLowerCase().includes(query.toLowerCase())
        );
        
        hideLoading();
        
        if (filteredMovies.length > 0) {
            displayMovies(filteredMovies);
        } else {
            showNoResults();
        }
    }, 800);
}

function loadPopularMoviesDemo() {
    showLoading();
    hideError();
    hideNoResults();
    
    // Simulate API delay
    setTimeout(() => {
        hideLoading();
        displayMovies(mockMovies);
    }, 1000);
}

// Check if we should use demo mode
function initializeDemoMode() {
    const API_KEY = 'YOUR_TMDB_API_KEY_HERE';
    
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE' || !API_KEY) {
        isDemoMode = true;
        
        // Show demo notice
        const demoNotice = document.createElement('div');
        demoNotice.id = 'demo-notice';
        demoNotice.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 193, 7, 0.9);
            color: #000;
            padding: 15px;
            border-radius: 10px;
            font-size: 14px;
            max-width: 300px;
            z-index: 1000;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 193, 7, 0.3);
        `;
        demoNotice.innerHTML = `
            <strong>Demo Mode</strong><br>
            Using sample data. Add your TMDb API key to script.js for live data.
            <button onclick="this.parentElement.remove()" style="float: right; background: none; border: none; font-size: 16px; cursor: pointer;">×</button>
        `;
        document.body.appendChild(demoNotice);
        
        // Override search and load functions
        window.searchMovies = searchMoviesDemo;
        window.loadPopularMovies = loadPopularMoviesDemo;
        
        return true;
    }
    
    return false;
}

// Initialize demo mode if needed
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        initializeDemoMode();
    });
}

