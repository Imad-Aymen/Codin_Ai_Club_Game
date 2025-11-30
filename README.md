# Memory Card Game

A web-based memory card game featuring programming language recognition, device fingerprinting, and real-time leaderboards.

## Features

### 🎮 Game Mechanics

- **Memory Card Matching**: Find pairs of programming language icons
- **Progressive Hints**: Get letter-by-letter hints on incorrect attempts
- **Timer Tracking**: Accurate time tracking from start to finish
- **8 Languages**: HTML, CSS, JavaScript, PHP, Python, Java, C++, Ruby

### 🔐 Authentication & Security

- **Device Fingerprinting**: Prevents multiple accounts from same device
- **Browser-based Identification**: Uses Canvas, WebGL, fonts, and hardware data
- **Auto Login/Register**: Seamless user experience
- **Session Management**: Secure session handling with PHP

### 📊 Leaderboard

- **Real-time Stats**: Total players, games played, best times
- **Sortable Columns**: Sort by rank, time, games, or last played
- **Search Functionality**: Find specific players
- **Auto-refresh**: Updates every 30 seconds

### 🎨 Design

- **Dark Theme**: Modern glassmorphism design
- **Smooth Animations**: 3D card flips and transitions
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Premium Aesthetics**: Gradient effects and micro-animations

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Security**: SHA-256 hashing, PDO prepared statements
- **CSS Framework**: Custom design system with CSS variables

## Quick Start

```bash
# 1. Setup database
mysql -u root -p < database/schema.sql

# 2. Configure database credentials
# Edit backend/config.php

# 3. Start PHP server
php -S localhost:8000

# 4. Open in browser
http://localhost:8000/login.html
```

For detailed setup instructions, see [SETUP.md](SETUP.md)

## Project Structure

```
game/
├── backend/
│   ├── api/
│   │   ├── register.php         # User registration endpoint
│   │   ├── login.php            # User login endpoint
│   │   ├── save-time.php        # Save completion time
│   │   └── get-leaderboard.php  # Fetch leaderboard data
│   └── config.php               # Database configuration
├── css/
│   └── common.css               # Shared design system
├── database/
│   └── schema.sql               # Database schema
├── js/
│   ├── fingerprint.js           # Device fingerprinting library
│   ├── login.js                 # Login page logic
│   ├── game.js                  # Game mechanics
│   └── admin.js                 # Admin dashboard logic
├── login.html                   # Login/registration page
├── game.html                    # Main game interface
├── admin.html                   # Leaderboard dashboard
├── SETUP.md                     # Setup instructions
└── README.md                    # This file
```

## How to Play

1. **Login**: Enter a unique username (first-time users are auto-registered)
2. **Match Cards**: Click cards to flip and find matching pairs
3. **Name Languages**: When you match a pair, type the programming language name
4. **Get Hints**: Wrong answers reveal progressive letter hints
5. **Complete**: Finish matching all 8 pairs to save your time
6. **Compete**: Check the leaderboard to see how you rank!

## Game Rules

- Match all 8 programming language pairs
- Correctly name each language when matched
- Wrong answers provide progressive hints (one letter at a time)
- Fastest completion time wins
- One account per device (enforced by fingerprinting)

## API Endpoints

### POST `/backend/api/register.php`

Register a new user with device fingerprint

### POST `/backend/api/login.php`

Login existing user with device verification

### POST `/backend/api/save-time.php`

Save game completion time (requires authentication)

### GET `/backend/api/get-leaderboard.php`

Retrieve all users and their best times

## Security Features

- **SQL Injection Protection**: PDO prepared statements
- **XSS Prevention**: HTML escaping in admin dashboard
- **Device Uniqueness**: Multi-factor browser fingerprinting
- **Session Management**: PHP session handling
- **Input Validation**: Client and server-side validation

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Known Limitations

- Device fingerprinting can be bypassed with different browsers or incognito mode
- No email verification (by design for simplicity)
- Admin dashboard has no authentication (recommended for production use)

## Future Enhancements

- [ ] Admin authentication
- [ ] Multiple difficulty levels
- [ ] Custom language packs
- [ ] Multiplayer mode
- [ ] Achievement system
- [ ] Email notifications

## License

MIT License - Feel free to use and modify for your own projects!

## Credits

Created as a web programming educational project demonstrating:

- Full-stack development
- Database design
- Security best practices
- Modern UI/UX design
- Browser APIs and fingerprinting
