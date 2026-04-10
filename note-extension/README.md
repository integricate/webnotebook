# Quick Note & Pronunciation - Browser Extension

A powerful browser extension that lets you save selected text to Notion and pronounce text using Google's free TTS API.

## Features

- 📝 **Save to Notion**: Select any text on a webpage and save it directly to your Notion database
- 🔊 **Pronounce Text**: Hear the selected text spoken aloud using Web Speech API or Google TTS
- ⚡ **Quick Access**: Right-click context menu or inline popup when selecting text
- 🌐 **Cross-Browser**: Works on Chrome, Firefox, Edge, and other Chromium-based browsers

## Installation

### Chrome/Chromium-based browsers (Chrome, Edge, Brave, etc.)

1. Open your browser and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `note-extension` folder from this repository
5. The extension icon should appear in your toolbar

### Firefox

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Navigate to the `note-extension` folder and select `manifest.json`
4. Note: This loads the extension temporarily until Firefox restarts

For permanent Firefox installation, you'll need to package the extension as an `.xpi` file and sign it through Firefox Add-ons.

## Setup

### 1. Configure Notion Integration

Before using the note-taking feature, you need to set up Notion:

#### Get your Notion API Key:
1. Visit [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "+ New integration"
3. Give it a name (e.g., "Quick Note Extension")
4. Select your workspace
5. Click "Submit"
6. Copy the "Internal Integration Token" (starts with `secret_`)

#### Create a Database in Notion:
1. Create a new database in Notion (Table view recommended)
2. Add the following properties:
   - **Name** (Type: Title) - for the note title
   - **Content** (Type: Text) - for the full text content
   - **Source URL** (Type: URL) - optional, for the webpage URL
3. Click "•••" → "Connect to" → Select your integration

#### Get Database ID:
1. Open your Notion database
2. Click "•••" → "Copy link"
3. The URL will look like: `https://www.notion.so/your-workspace/DATABASE_ID?v=...`
4. Copy the DATABASE_ID (the long string between `/` and `?`)

#### Configure the Extension:
1. Click the extension icon in your browser toolbar
2. Enter your Notion API Key
3. Enter your Notion Database ID
4. Click "Save Settings"

## Usage

### Save Text to Notion
1. Select any text on a webpage
2. Either:
   - Click the "📝 Save Note" button in the popup that appears
   - Right-click and select "📝 Save to Notion" from the context menu
3. You'll see a success notification when saved

### Pronounce Text
1. Select any text on a webpage
2. Either:
   - Click the "🔊 Pronounce" button in the popup that appears
   - Right-click and select "🔊 Pronounce Text" from the context menu
3. The text will be spoken aloud

## How It Works

### Pronunciation
The extension uses two methods for text-to-speech:
1. **Web Speech API** (Primary): Built-in browser TTS that works offline
2. **Google Translate TTS** (Fallback): Uses Google's free TTS service

### Notion Integration
The extension communicates with the Notion API to create new pages in your specified database with:
- The selected text (truncated for title, full for content)
- The source webpage URL

## File Structure

```
note-extension/
├── manifest.json      # Extension configuration
├── background.js      # Service worker for context menus and API calls
├── content.js         # Content script for handling text selection
├── styles.css         # Styling for popups and notifications
├── popup.html         # Settings popup interface
├── popup.js           # Settings popup logic
├── icons/             # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

## Permissions Explained

- `activeTab`: Access the current tab to inject scripts
- `contextMenus`: Add items to the right-click menu
- `storage`: Save your Notion API credentials locally
- `clipboardWrite`: Copy text to clipboard if needed
- `host_permissions`: Access Notion API endpoints

## Troubleshooting

### Notes not saving to Notion
- Verify your API key is correct
- Ensure the database is connected to your integration
- Check that the database has the required properties (Name, Content)
- Make sure you've shared the database with your integration

### Pronunciation not working
- Some websites may block audio autoplay
- Try adjusting your browser's sound settings
- The Web Speech API requires user interaction first

### Extension not appearing
- Make sure Developer Mode is enabled
- Try reloading the extension from the extensions page
- Check the browser console for errors

## Privacy & Security

- Your Notion API key is stored locally in your browser
- No data is sent to any server except Notion's API
- The extension does not track your browsing history
- All pronunciation happens client-side using browser APIs

## Development

To modify the extension:

1. Edit the files in the `note-extension` folder
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test your changes

## License

This extension is provided as-is for educational purposes. Feel free to modify and distribute.

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify your Notion setup
3. Ensure all permissions are granted

---

**Enjoy taking notes and learning pronunciation!** 🎉
