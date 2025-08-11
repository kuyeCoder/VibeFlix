# VibeFlix - Movie Discovery App

A beautiful, responsive movie discovery application that uses the TMDb (The Movie Database) API to search and display movie information.

## Features

- 🎬 Search for movies by title
- 🌟 Display movie ratings and release years
- 📱 Fully responsive design (mobile-first)
- 🎨 Dark theme with glowing hover effects
- ⚡ Real-time search with debouncing
- 🔄 Loading states and error handling
- 🎯 Popular movies loaded by default

## Setup Instructions

### 1. Get Your TMDb API Key

1. Visit [The Movie Database (TMDb)](https://www.themoviedb.org/)
2. Create a free account or sign in
3. Go to your account settings: [API Settings](https://www.themoviedb.org/settings/api)
4. Request an API key (choose "Developer" option)
5. Fill out the application form (you can use "Personal/Educational" for the use case)
6. Copy your API key once approved

### 2. Configure the App

1. Open the `script.js` file
2. Find the line: `const API_KEY = 'YOUR_TMDB_API_KEY_HERE';`
3. Replace `'YOUR_TMDB_API_KEY_HERE'` with your actual API key
4. Save the file

### 3. Run the App

1. Open `index.html` in your web browser
2. The app will load popular movies by default
3. Use the search box to find specific movies
4. Click on movie cards to see basic details (alert popup)

## File Structure

```
vibeflix-movie-app/
├── index.html          # Main HTML structure
├── styles.css          # CSS styles and animations
├── script.js           # JavaScript functionality and API integration
└── README.md           # This file
```

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Grid, Flexbox, and animations
- **Vanilla JavaScript** - API integration and DOM manipulation
- **TMDb API** - Movie data source

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## API Usage

This app uses the TMDb API v3 with the following endpoints:

- `/movie/popular` - Get popular movies
- `/search/movie` - Search for movies by title

## Future Enhancements

- Movie detail modal with full information
- Pagination for search results
- Genre filtering
- Watchlist functionality
- Movie trailers integration
- User ratings and reviews

## License

This project is for educational purposes. Movie data provided by TMDb.

## Troubleshooting

**Movies not loading?**
- Check that your API key is correctly set in `script.js`
- Ensure you have an internet connection
- Check the browser console for error messages

**Search not working?**
- Verify your API key is valid and active
- Try searching with different keywords
- Check for any console errors

## Credits

- Movie data provided by [The Movie Database (TMDb)](https://www.themoviedb.org/)
- Icons and design inspired by modern movie streaming platforms

