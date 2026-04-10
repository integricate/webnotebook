// Background service worker for the extension

// Create context menu items when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "takeNote",
    title: "📝 Save to Notion",
    contexts: ["selection"]
  });
  
  chrome.contextMenus.create({
    id: "pronounceText",
    title: "🔊 Pronounce Text",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.selectionText) {
    if (info.menuItemId === "takeNote") {
      saveToNotion(info.selectionText);
    } else if (info.menuItemId === "pronounceText") {
      pronounceText(info.selectionText);
    }
  }
});

// Save text to Notion
async function saveToNotion(text) {
  // Get stored Notion API key and database ID
  const storage = await chrome.storage.sync.get(['notionApiKey', 'notionDatabaseId']);
  
  if (!storage.notionApiKey || !storage.notionDatabaseId) {
    // Send message to show popup for configuration
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "showConfigRequired",
          message: "Please configure your Notion API key and Database ID in the extension settings."
        });
      }
    });
    return;
  }

  try {
    // Create a new page in Notion database
    const response = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${storage.notionApiKey}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28'
      },
      body: JSON.stringify({
        parent: {
          database_id: storage.notionDatabaseId
        },
        properties: {
          "Name": {
            "title": [
              {
                "text": {
                  "content": text.substring(0, 50) + (text.length > 50 ? "..." : "")
                }
              }
            ]
          },
          "Content": {
            "rich_text": [
              {
                "text": {
                  "content": text
                }
              }
            ]
          },
          "Source URL": {
            "url": tab?.url || window.location.href
          }
        }
      })
    });

    if (response.ok) {
      const result = await response.json();
      chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: "showNotification",
            message: "✅ Note saved to Notion successfully!",
            type: "success"
          });
        }
      });
    } else {
      const error = await response.json();
      throw new Error(error.message || 'Failed to save to Notion');
    }
  } catch (error) {
    console.error('Error saving to Notion:', error);
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "showNotification",
          message: "❌ Failed to save note: " + error.message,
          type: "error"
        });
      }
    });
  }
}

// Pronounce text using Google TTS
function pronounceText(text) {
  // Use Web Speech API for pronunciation (works offline and free)
  if ('speechSynthesis' in window) {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; // Default to English
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0; // Normal pitch
    
    // Try to get a good voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || voice.name.includes('Natural')
    );
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
    
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "showNotification",
          message: "🔊 Speaking...",
          type: "info"
        });
      }
    });
  } else {
    // Fallback: Use Google Translate TTS (limited but works)
    const encodedText = encodeURIComponent(text.substring(0, 200)); // Limit text length
    const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=${encodedText}`;
    
    const audio = new Audio(audioUrl);
    audio.play().catch(error => {
      console.error('Error playing audio:', error);
      chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: "showNotification",
            message: "❌ Could not play pronunciation",
            type: "error"
          });
        }
      });
    });
    
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "showNotification",
          message: "🔊 Speaking...",
          type: "info"
        });
      }
    });
  }
}

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "saveToNotion") {
    saveToNotion(request.text);
    sendResponse({status: "processing"});
  } else if (request.action === "pronounceText") {
    pronounceText(request.text);
    sendResponse({status: "processing"});
  } else if (request.action === "getStorage") {
    chrome.storage.sync.get(request.keys).then(sendResponse);
    return true; // Keep message channel open for async response
  } else if (request.action === "setStorage") {
    chrome.storage.sync.set(request.data).then(sendResponse);
    return true; // Keep message channel open for async response
  }
});
