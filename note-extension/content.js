// Content script - handles text selection and shows custom context menu

let selectedText = '';
let popupElement = null;

// Listen for text selection
document.addEventListener('mouseup', handleTextSelection);
document.addEventListener('keyup', handleTextSelection);

function handleTextSelection() {
  const selection = window.getSelection();
  selectedText = selection.toString().trim();
  
  if (selectedText.length > 0) {
    // Small delay to allow context menu to appear
    setTimeout(() => {
      showCustomPopup(selection);
    }, 100);
  } else {
    hideCustomPopup();
  }
}

function showCustomPopup(selection) {
  // Remove existing popup if any
  hideCustomPopup();
  
  // Create popup element
  popupElement = document.createElement('div');
  popupElement.id = 'quick-note-popup';
  popupElement.innerHTML = `
    <div class="popup-content">
      <button id="btn-take-note" title="Save to Notion">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
        Save Note
      </button>
      <button id="btn-pronounce" title="Pronounce Text">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        </svg>
        Pronounce
      </button>
    </div>
  `;
  
  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    #quick-note-popup {
      position: fixed;
      z-index: 999999;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      padding: 8px;
      display: flex;
      gap: 4px;
      animation: fadeIn 0.2s ease-in-out;
    }
    
    #quick-note-popup .popup-content {
      display: flex;
      gap: 4px;
    }
    
    #quick-note-popup button {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      border: none;
      background: #f0f0f0;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      color: #333;
      transition: all 0.2s;
    }
    
    #quick-note-popup button:hover {
      background: #e0e0e0;
      transform: translateY(-1px);
    }
    
    #quick-note-popup button#btn-take-note:hover {
      background: #000;
      color: white;
    }
    
    #quick-note-popup button#btn-pronounce:hover {
      background: #4CAF50;
      color: white;
    }
    
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .quick-note-notification {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 999999;
      padding: 12px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideIn 0.3s ease-out;
    }
    
    .quick-note-notification.success {
      background: #4CAF50;
    }
    
    .quick-note-notification.error {
      background: #f44336;
    }
    
    .quick-note-notification.info {
      background: #2196F3;
    }
    
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  
  if (!document.getElementById('quick-note-styles')) {
    style.id = 'quick-note-styles';
    document.head.appendChild(style);
  }
  
  // Position popup near the selection
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  
  popupElement.style.top = (rect.bottom + window.scrollY + 10) + 'px';
  popupElement.style.left = (rect.left + window.scrollX) + 'px';
  
  document.body.appendChild(popupElement);
  
  // Add event listeners
  document.getElementById('btn-take-note').addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: "saveToNotion",
      text: selectedText
    });
    hideCustomPopup();
  });
  
  document.getElementById('btn-pronounce').addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: "pronounceText",
      text: selectedText
    });
    hideCustomPopup();
  });
  
  // Hide popup when clicking elsewhere
  setTimeout(() => {
    document.addEventListener('mousedown', hideOnOutsideClick);
  }, 100);
}

function hideOnOutsideClick(event) {
  if (popupElement && !popupElement.contains(event.target)) {
    hideCustomPopup();
    document.removeEventListener('mousedown', hideOnOutsideClick);
  }
}

function hideCustomPopup() {
  if (popupElement) {
    popupElement.remove();
    popupElement = null;
  }
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showNotification") {
    showNotification(request.message, request.type);
  } else if (request.action === "showConfigRequired") {
    showNotification(request.message, "error");
    // Optionally open popup
    chrome.runtime.openOptionsPage();
  }
});

function showNotification(message, type = "info") {
  // Remove existing notifications
  const existing = document.querySelectorAll('.quick-note-notification');
  existing.forEach(el => el.remove());
  
  const notification = document.createElement('div');
  notification.className = `quick-note-notification ${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add slideOut animation
const slideOutStyle = document.createElement('style');
slideOutStyle.textContent = `
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
slideOutStyle.id = 'quick-note-slideout-styles';
if (!document.getElementById('quick-note-slideout-styles')) {
  document.head.appendChild(slideOutStyle);
}
