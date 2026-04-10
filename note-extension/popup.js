// Popup script for managing settings

document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('notion-api-key');
  const databaseIdInput = document.getElementById('notion-database-id');
  const saveBtn = document.getElementById('save-btn');
  const statusMessage = document.getElementById('status-message');
  
  // Load saved settings
  loadSettings();
  
  // Save settings button click
  saveBtn.addEventListener('click', saveSettings);
});

async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get(['notionApiKey', 'notionDatabaseId']);
    
    if (result.notionApiKey) {
      document.getElementById('notion-api-key').value = result.notionApiKey;
    }
    
    if (result.notionDatabaseId) {
      document.getElementById('notion-database-id').value = result.notionDatabaseId;
    }
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('Error loading settings', 'error');
  }
}

async function saveSettings() {
  const apiKey = document.getElementById('notion-api-key').value.trim();
  const databaseId = document.getElementById('notion-database-id').value.trim();
  
  if (!apiKey) {
    showStatus('Please enter your Notion API key', 'error');
    return;
  }
  
  if (!databaseId) {
    showStatus('Please enter your Notion Database ID', 'error');
    return;
  }
  
  try {
    await chrome.storage.sync.set({
      notionApiKey: apiKey,
      notionDatabaseId: databaseId
    });
    
    showStatus('Settings saved successfully! ✅', 'success');
    
    // Clear status after 3 seconds
    setTimeout(() => {
      statusMessage.className = 'status';
      statusMessage.textContent = '';
    }, 3000);
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings: ' + error.message, 'error');
  }
}

function showStatus(message, type) {
  const statusMessage = document.getElementById('status-message');
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`;
}
