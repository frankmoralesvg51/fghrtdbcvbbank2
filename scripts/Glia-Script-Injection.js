(function(){

sm.getApi({ version: 'v1' }).then(function(api) {
    let processedCardContainers = [];
    let engagementChat;
    
    const sendSelectedChoice = function({ selectedText, selectedValue }) {
    engagementChat.sendMessage(selectedText, {
    attachment: {
    type: 'single_choice_response',
    selected_option: selectedValue
    }
    });
    };
    
    const buildCardOptions = function(message) {
    const cardOptions = document.createElement('div');
    cardOptions.classList.add('sm-choice-card-options');
    
    const cardOptionsContainer = document.createElement('div');
    
    // Ensure buttons exist in the metadata
    if (message.metadata && message.metadata.buttons) {
    message.metadata.buttons.forEach(function(eachButton, index) {
    const option = document.createElement('div');
    option.innerHTML = eachButton.buttonName;
    option.addEventListener('click', function() {
    sendSelectedChoice({
    selectedText: eachButton.buttonName,
    selectedValue: eachButton.buttonValue
    });
    
    processedCardContainers.push(message.id);
    });
    option.setAttribute(
    'style',
    `cursor:pointer; background:#002956; color:white; font-weight:bold;`
    );
    cardOptionsContainer.appendChild(option);
    });
    }
    
    cardOptions.appendChild(cardOptionsContainer);
    
    return cardOptions;
    };
    
    const customCard = (message) => {
    // Define the inline styles for the card
    const inlineStyles = `
    padding: 0px;
    border-radius: 5px;
    width: inherit;
    font-family: Arial, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    `;
    
    // Define the inline styles for links and strong tags
    const linkStyles = `
    color: #0072bc;
    text-decoration: underline; /* Underline the text by default */
    font-weight: 600; /* Make the text thicker */
    cursor: pointer; /* Ensure the cursor is a pointer */
    `;
    
    const strongStyles = `
    font-weight: bold;
    color: #333;
    `;
    
    // Inject the content along with the styles (skip altering <ul> and <li> here)
    return `
    <div style="${inlineStyles}" class="custom-card">
    ${message.metadata.content
    .replace(/<a /g, `<a style="${linkStyles}" class="custom-link"`)
    .replace(/<strong>/g, `<strong style="${strongStyles}">`)
    .replace(/<ol>/g, `<ol style="list-style-type: decimal; list-style-position: inside;">`)
    }
    </div>
    `;
    };
    
    const createCustomCard = function(metadata) {
    const element = document.createElement('div');
    element.innerHTML = customCard(metadata);
    
    // Add the styles directly to the unordered list using CSS selectors in <style> tag
    const styleElement = document.createElement('style');
    styleElement.textContent = `
    .custom-link:hover {
    text-decoration: underline ; /* Ensure underline on hover */
    font-weight: 700 ; /* Optionally make it bolder on hover */
    }
    .custom-link {
    word-wrap: break-word ;
    overflow-wrap: break-word ;
    cursor: pointer ; /* Ensure cursor is a pointer */
    }
    .custom-card ul {
    padding-left: 0px ; /* Remove left padding on unordered list */
    margin-left: 0px ; /* Align list with surrounding text */
    list-style-type: disc ; /* Force disc bullets for unordered list */
    list-style-position: inside ; /* Position bullets inside content flow */
    }
    
    /* Make the selector more specific to override the global rule */
    div.custom-card ol {
    list-style-type: decimal !important;
    list-style-position: inside !important;
    }
    .custom-card ol li, .custom-card ul li {
    list-style-type: inherit !important; /* Inherit the list style from the parent list */
    margin-left: 20px !important; /* Align list text with surrounding content */
    margin-bottom: 10px !important; /* Add space between list items */
    display: list-item !important; /* Ensure list item display behavior */
    word-wrap: break-word !important; /* Ensure text breaks to the next line properly */
    }
    .custom-card ol {
    padding-left: 0px ; /* Optional: Add padding to align numbers properly */
    margin-left: 0px; /* Align list with surrounding text */
    list-style-type: decimal !important; /* Force numbers for ordered list */
    list-style-position: inside !important; /* Position numbers inside content flow */
    }
    .custom-card p{
    margin-bottom:10px !important;
	line-height:1.25 !important;
    }
    
    `;
    element.appendChild(styleElement);
    
    return element.outerHTML;
    };
    
    api.addEventListener(api.EVENTS.ENGAGEMENT_START, (engagement) => {
    engagementChat = engagement.chat;
    });
    
    api.visitorApp.setChatMessageRenderer((message) => {
    if (!message.metadata) {
    return false;
    }
    
    
    
    // Ensure metadata exists before trying to render buttons
    else if (message.metadata && message.metadata.content) {
    const cardContainer = document.createElement('div');
    cardContainer.classList.add('sm-choice-card-container');
    
    cardContainer.innerHTML = createCustomCard(message);
    
    if (message.metadata.buttons) {
    cardContainer.appendChild(buildCardOptions(message));
    }
    
    return cardContainer;
    }
	else{
		return false;
	}
    });
    });
})();