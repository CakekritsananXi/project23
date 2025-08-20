# ContentFlow Pro - Ayrshare Integration

A comprehensive social media management application built with Expo, featuring Ayrshare integration for seamless social media account linking.

## Features

- **Social Media Account Linking**: Connect multiple social platforms through Ayrshare's secure linking process
- **Beautiful UI**: Modern design with Tailwind-inspired styling and Lucide React Native icons
- **Tab Navigation**: Intuitive navigation between Home, Social, Analytics, and Settings
- **Real-time Updates**: Live status updates for linked social accounts
- **Responsive Design**: Optimized for both iOS and Android devices

## Ayrshare Integration

This app integrates with Ayrshare to provide:

1. **Secure Social Linking**: Users can connect their social media accounts through Ayrshare's white-labeled interface
2. **Multi-Platform Support**: Support for Facebook, Instagram, Twitter, LinkedIn, TikTok, YouTube, and Pinterest
3. **Deep Link Handling**: Seamless return to the app after account linking
4. **Account Management**: View and manage connected social accounts

### How It Works

1. User taps "Link Social Accounts" button
2. App generates a secure linking URL through your backend (calls Ayrshare's `/generateJWT` endpoint)
3. Opens Ayrshare's social linking page in an in-app browser
4. User connects their social accounts
5. Ayrshare redirects back to the app via deep link
6. App updates to show newly connected accounts

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Deep Linking

The app is already configured with the scheme `contentflow://` in `app.json`. You can customize this:

```json
{
  "expo": {
    "scheme": "your-app-scheme"
  }
}
```

### 3. Backend Integration

You'll need to create backend endpoints to securely communicate with Ayrshare:

#### Required Endpoints:

1. **POST /api/ayrshare/generate-link-url**
   - Generates JWT token for social linking
   - Calls Ayrshare's `/generateJWT` endpoint
   - Returns the social linking URL

2. **POST /api/ayrshare/create-profile**
   - Creates user profiles in Ayrshare
   - Calls Ayrshare's profile creation endpoint

3. **GET /api/ayrshare/linked-accounts/:userId**
   - Retrieves user's linked social accounts
   - Returns array of connected platforms

#### Example Backend Implementation (Node.js/Express):

```javascript
// Generate social linking URL
app.post('/api/ayrshare/generate-link-url', async (req, res) => {
  const { userId, redirectUrl } = req.body;
  
  try {
    const response = await fetch('https://app.ayrshare.com/api/generateJWT', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${AYRSHARE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        profileKey: `user_${userId}`,
        redirectUrl: redirectUrl
      })
    });
    
    const data = await response.json();
    res.json({ success: true, url: data.url });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

### 4. Environment Variables

Create a `.env` file with your Ayrshare credentials:

```env
AYRSHARE_API_KEY=your_ayrshare_api_key
AYRSHARE_PRIVATE_KEY=your_ayrshare_private_key
```

### 5. Update Service Configuration

In `services/ayrshare.ts`, set `mockMode` to `false` and update the API endpoints:

```typescript
const AYRSHARE_CONFIG = {
  baseUrl: 'https://your-backend.com/api',
  mockMode: false, // Set to false for production
};
```

## File Structure

```
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigation layout
│   │   ├── index.tsx            # Home screen
│   │   ├── social.tsx           # Social accounts management
│   │   ├── analytics.tsx        # Analytics dashboard
│   │   └── settings.tsx         # Settings screen
│   └── _layout.tsx              # Root layout
├── components/
│   ├── SocialLinker.tsx         # Main social linking component
│   └── SocialAccountsManager.tsx # Full social accounts manager
├── services/
│   └── ayrshare.ts              # Ayrshare API service
├── types/
│   └── ayrshare.ts              # TypeScript type definitions
└── README.md
```

## Key Components

### SocialLinker
The main component for social media account linking. Features:
- Loading states and error handling
- Deep link processing
- Beautiful UI with icons and animations
- Customizable styling

### SocialAccountsManager
A comprehensive social accounts management interface:
- View all connected accounts
- Add new accounts
- Refresh account status
- Platform-specific styling

### AyrshareService
Service class for interacting with Ayrshare API:
- JWT generation for social linking
- User profile management
- Account status retrieval
- URL parsing for deep link handling

## Customization

### Styling
The app uses a custom color palette inspired by modern design trends:
- Sage: `#497552` (primary)
- Warm Blue: `#6B8CAE`
- Dusty Purple: `#8B7BA8`
- Warm Amber: `#C4956C`
- Muted Rose: `#B8868B`
- Soft Emerald: `#7BA05B`

### Icons
Uses Lucide React Native for consistent, beautiful icons throughout the app.

### Deep Link Scheme
Customize the deep link scheme in `app.json` to match your brand.

## Testing

### Development Mode
The app includes a mock mode for testing without a backend:
- Set `mockMode: true` in `services/ayrshare.ts`
- Mock responses simulate the Ayrshare integration
- Test the UI and flow without API calls

### Production Testing
1. Set up your backend endpoints
2. Configure environment variables
3. Set `mockMode: false`
4. Test the full integration flow

## Deployment

### Expo Development Build
For testing with real devices:
```bash
expo install expo-dev-client
expo run:ios # or expo run:android
```

### Production Build
```bash
expo build:ios
expo build:android
```

## Support

For Ayrshare-specific questions, refer to:
- [Ayrshare Documentation](https://docs.ayrshare.com)
- [User Integration Guide](https://docs.ayrshare.com/multiple-users/user-integration)

For Expo-related questions:
- [Expo Documentation](https://docs.expo.dev)
- [Expo Router Documentation](https://expo.github.io/router)

## License

MIT License - see LICENSE file for details.