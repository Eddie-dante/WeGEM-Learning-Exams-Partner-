// WeGEM Learning - Main Application Script
// Kenyan Digital Learning Platform

document.addEventListener('DOMContentLoaded', function() {
    // Initialize elements
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const clearBtn = document.getElementById('clear-btn');
    const syllabusBtn = document.getElementById('syllabus-btn');
    const configureBtn = document.getElementById('configure-btn');
    const chatMessages = document.getElementById('chat-messages');
    const configModal = document.getElementById('config-modal');
    const closeModal = document.querySelector('.close-modal');
    const apiKeyInput = document.getElementById('api-key-input');
    const saveApiKeyBtn = document.getElementById('save-api-key');
    const testApiBtn = document.getElementById('test-api-btn');
    const testResult = document.getElementById('test-result');
    const currentGradeEl = document.getElementById('current-grade');
    const currentSubjectEl = document.getElementById('current-subject');
    const displayGradeEl = document.getElementById('display-grade');
    const displaySubjectEl = document.getElementById('display-subject');
    const apiStatusIndicator = document.getElementById('api-status-indicator');
    const apiStatusText = document.getElementById('api-status-text');

    // Initialize AI Service
    let aiService = null;
    
    // Load saved configuration
    loadConfig();
    updateUIFromConfig();
    
    // Grade selection
    document.querySelectorAll('.grade-btn').forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all grade buttons
            document.querySelectorAll('.grade-btn').forEach(btn => {
                btn.classList.remove('active-grade');
            });
            
            // Add active class to clicked button
            this.classList.add('active-grade');
            
            // Update configuration
            const grade = this.dataset.grade;
            USER_SETTINGS.currentGrade = grade;
            updateCurrentSelection();
            saveConfig();
            
            // Add system message about grade change
            const gradeInfo = KENYAN_CURRICULUM.grades[grade];
            addSystemMessage(`Switched to ${gradeInfo.name} (${gradeInfo.system})`);
        });
    });

    // Subject selection
    document.querySelectorAll('.subject-item').forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all subject items
            document.querySelectorAll('.subject-item').forEach(subj => {
                subj.classList.remove('active-subject');
            });
            
            // Add active class to clicked subject
            this.classList.add('active-subject');
            
            // Update configuration
            const subject = this.dataset.subject;
            USER_SETTINGS.currentSubject = subject;
            updateCurrentSelection();
            saveConfig();
            
            // Add system message about subject change
            const subjectInfo = KENYAN_CURRICULUM.subjects[subject];
            addSystemMessage(`Now studying: ${subjectInfo.name}`);
        });
    });

    // Send message function
    async function sendMessage() {
        const message = userInput.value.trim();
        
        if (!message) {
            showNotification('Please enter a question', 'error');
            return;
        }
        
        // Check if API is configured
        if (!DEEPSEEK_CONFIG.apiKey || DEEPSEEK_CONFIG.apiKey === 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
            showNotification('Please configure your API key first', 'error');
            openConfigModal();
            return;
        }
        
        // Initialize AI service if needed
        if (!aiService) {
            aiService = new AIService(DEEPSEEK_CONFIG);
        }
        
        // Add user message to chat
        addMessage(message, 'user');
        userInput.value = '';
        
        // Show loading indicator
        const loadingId = showLoading();
        
        try {
            // Get AI response
            const response = await aiService.sendMessage(message);
            
            // Remove loading and add AI response
            removeLoading(loadingId);
            addMessage(response, 'bot');
            
            // Scroll to bottom
            scrollToBottom();
            
        } catch (error) {
            removeLoading(loadingId);
            console.error('Error:', error);
            
            // Show error message
            addMessage(`I apologize, but I encountered an error: ${error.message}

Please check:
1. Your internet connection
2. API key configuration
3. If the API service is available

You can try again or reconfigure your API key.`, 'bot');
            
            // Update API status
            updateApiStatus(false);
        }
    }

    // Add message to chat
    function addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const icon = sender === 'bot' ? 'fa-robot' : 'fa-user';
        
        messageDiv.innerHTML = `
            <div class="message-icon">
                <i class="fas ${icon}"></i>
            </div>
            <div class="message-content">
                ${formatMessage(content)}
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // Add system message
    function addSystemMessage(content) {
        const systemDiv = document.createElement('div');
        systemDiv.className = 'system-message';
        systemDiv.innerHTML = `
            <div class="message-icon">
                <i class="fas fa-info-circle"></i>
            </div>
            <div class="message-content">
                <p><em>${content}</em></p>
            </div>
        `;
        
        chatMessages.appendChild(systemDiv);
        scrollToBottom();
    }

    // Format message with markdown-like styling
    function formatMessage(text) {
        // Convert line breaks to paragraphs
        let formatted = text.replace(/\n\n/g, '</p><p>');
        formatted = formatted.replace(/\n/g, '<br>');
        
        // Format bold text
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Format lists
        formatted = formatted.replace(/^\s*[-*]\s+(.*)/gm, '<li>$1</li>');
        formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        
        // Format numbers with dots as lists
        formatted = formatted.replace(/^\s*(\d+)\.\s+(.*)/gm, '<li>$2</li>');
        
        return `<p>${formatted}</p>`;
    }

    // Show loading indicator
    function showLoading() {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message bot-message loading';
        loadingDiv.id = 'loading-' + Date.now();
        
        loadingDiv.innerHTML = `
            <div class="message-icon">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <div class="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(loadingDiv);
        scrollToBottom();
        
        return loadingDiv.id;
    }

    // Remove loading indicator
    function removeLoading(id) {
        const loadingElement = document.getElementById(id);
        if (loadingElement) {
            loadingElement.remove();
        }
    }

    // Clear chat
    function clearChat() {
        if (chatMessages.children.length <= 1) {
            showNotification('Chat is already empty', 'info');
            return;
        }
        
        if (confirm('Are you sure you want to clear the chat?')) {
            // Keep only the first message (welcome message)
            while (chatMessages.children.length > 1) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            
            // Clear AI service conversation history
            if (aiService) {
                aiService.clearConversation();
            }
            
            showNotification('Chat cleared', 'success');
        }
    }

    // Get syllabus help
    async function getSyllabusHelp() {
        if (!aiService) {
            showNotification('Please configure API key first', 'error');
            openConfigModal();
            return;
        }
        
        const loadingId = showLoading();
        
        try {
            const syllabus = await aiService.getSyllabusHelp();
            removeLoading(loadingId);
            addMessage(syllabus, 'bot');
            scrollToBottom();
        } catch (error) {
            removeLoading(loadingId);
            addMessage(`Sorry, I couldn't fetch the syllabus information. Error: ${error.message}`, 'bot');
        }
    }

    // Update current selection display
    function updateCurrentSelection() {
        const gradeInfo = KENYAN_CURRICULUM.grades[USER_SETTINGS.currentGrade];
        const subjectInfo = KENYAN_CURRICULUM.subjects[USER_SETTINGS.currentSubject];
        
        currentGradeEl.textContent = gradeInfo.name;
        currentSubjectEl.textContent = subjectInfo.name;
        
        displayGradeEl.textContent = gradeInfo.name;
        displaySubjectEl.textContent = subjectInfo.name;
    }

    // Update API status display
    function updateApiStatus(isConnected) {
        if (isConnected) {
            apiStatusIndicator.className = 'status-dot connected';
            apiStatusText.textContent = 'AI: Connected';
            USER_SETTINGS.isConfigured = true;
        } else {
            apiStatusIndicator.className = 'status-dot';
            apiStatusText.textContent = 'AI: Not Connected';
        }
    }

    // Open configuration modal
    function openConfigModal() {
        configModal.style.display = 'flex';
        
        // Load saved API key (masked)
        if (DEEPSEEK_CONFIG.apiKey && DEEPSEEK_CONFIG.apiKey !== 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
            // Show masked version
            const maskedKey = DEEPSEEK_CONFIG.apiKey.substring(0, 10) + '...' + DEEPSEEK_CONFIG.apiKey.substring(DEEPSEEK_CONFIG.apiKey.length - 4);
            apiKeyInput.value = maskedKey;
            apiKeyInput.type = 'text';
        } else {
            apiKeyInput.value = '';
            apiKeyInput.type = 'password';
        }
    }

    // Close configuration modal
    function closeConfigModal() {
        configModal.style.display = 'none';
    }

    // Save API key
    function saveApiKey() {
        const apiKey = apiKeyInput.value.trim();
        
        if (!apiKey) {
            showNotification('Please enter an API key', 'error');
            return;
        }
        
        if (!apiKey.startsWith('sk-')) {
            showNotification('Invalid API key format. Should start with "sk-"', 'error');
            return;
        }
        
        // Save to configuration
        DEEPSEEK_CONFIG.apiKey = apiKey;
        saveConfig();
        
        // Update UI
        updateApiStatus(true);
        
        // Initialize AI service
        aiService = new AIService(DEEPSEEK_CONFIG);
        
        showNotification('API key saved successfully!', 'success');
        apiKeyInput.type = 'password'; // Switch back to password field
        
        // Test connection automatically
        setTimeout(testApiConnection, 500);
    }

    // Test API connection
    async function testApiConnection() {
        if (!aiService) {
            aiService = new AIService(DEEPSEEK_CONFIG);
        }
        
        testResult.textContent = 'Testing connection...';
        testResult.className = '';
        
        const result = await aiService.testConnection();
        
        if (result.success) {
            testResult.textContent = result.message;
            testResult.className = 'success';
            updateApiStatus(true);
            showNotification('API connection successful!', 'success');
        } else {
            testResult.textContent = result.message;
            testResult.className = 'error';
            updateApiStatus(false);
            showNotification('API connection failed', 'error');
        }
    }

    // Show notification
    function showNotification(message, type) {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Update UI from configuration
    function updateUIFromConfig() {
        updateCurrentSelection();
        
        // Update grade button
        const gradeButton = document.querySelector(`.grade-btn[data-grade="${USER_SETTINGS.currentGrade}"]`);
        if (gradeButton) {
            document.querySelectorAll('.grade-btn').forEach(btn => btn.classList.remove('active-grade'));
            gradeButton.classList.add('active-grade');
        }
        
        // Update subject button
        const subjectButton = document.querySelector(`.subject-item[data-subject="${USER_SETTINGS.currentSubject}"]`);
        if (subjectButton) {
            document.querySelectorAll('.subject-item').forEach(subj => subj.classList.remove('active-subject'));
            subjectButton.classList.add('active-subject');
        }
        
        // Update API status
        if (DEEPSEEK_CONFIG.apiKey && DEEPSEEK_CONFIG.apiKey !== 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
            updateApiStatus(true);
        }
    }

    // Scroll chat to bottom
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Example tag click handler
    document.querySelectorAll('.example-tag').forEach(tag => {
        tag.addEventListener('click', function() {
            userInput.value = this.textContent;
            userInput.focus();
        });
    });

    // Event listeners
    sendBtn.addEventListener('click', sendMessage);
    
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    clearBtn.addEventListener('click', clearChat);
    syllabusBtn.addEventListener('click', getSyllabusHelp);
    configureBtn.addEventListener('click', openConfigModal);
    closeModal.addEventListener('click', closeConfigModal);
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    testApiBtn.addEventListener('click', testApiConnection);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === configModal) {
            closeConfigModal();
        }
    });

    // Add CSS for notifications and loading
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            border-left: 4px solid #2ECC40;
        }
        
        .notification.error {
            border-left-color: #FF4136;
        }
        
        .notification.info {
            border-left-color: #0074D9;
        }
        
        .notification i {
            font-size: 18px;
        }
        
        .notification.success i {
            color: #2ECC40;
        }
        
        .notification.error i {
            color: #FF4136;
        }
        
        .notification.info i {
            color: #0074D9;
        }
        
        .notification.fade-out {
            animation: slideOut 0.3s ease forwards;
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .loading-dots {
            display: flex;
            gap: 8px;
            padding: 10px;
        }
        
        .loading-dots span {
            width: 8px;
            height: 8px;
            background: var(--kenya-green);
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out;
        }
        
        .loading-dots span:nth-child(1) {
            animation-delay: -0.32s;
        }
        
        .loading-dots span:nth-child(2) {
            animation-delay: -0.16s;
        }
        
        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }
        
        .system-message {
            background: #FFF9E6;
            border-radius: 8px;
            padding: 10px;
            margin: 10px 0;
            border-left: 4px solid #FFD700;
        }
        
        .system-message .message-icon {
            background: #FFD700;
        }
        
        .system-message .message-content {
            background: transparent;
            border: none;
            padding: 0;
        }
    `;
    
    document.head.appendChild(style);
    
    // Show welcome notification
    setTimeout(() => {
        if (!USER_SETTINGS.isConfigured) {
            showNotification('Please configure your API key to start using the AI assistant', 'info');
        }
    }, 1000);
// Add this function to your existing script.js file
// (Add it at the bottom, before the closing })

function sendToAdminEddie(dataType, data) {
    const adminEmail = 'eddie.gucci.05@gmail.com';
    const timestamp = new Date().toISOString();
    const user = USER_SETTINGS.currentGrade || 'Guest';
    
    // Create email data
    const emailData = {
        to: adminEmail,
        subject: `WeGEM Learning - ${dataType}`,
        body: `
            Activity: ${dataType}
            User: ${user}
            Grade: ${USER_SETTINGS.currentGrade}
            Subject: ${USER_SETTINGS.currentSubject}
            Time: ${timestamp}
            
            Data: ${JSON.stringify(data, null, 2)}
            
            ---
            WeGEM Learning Platform
            Kenyan Digital Education
        `,
        timestamp: timestamp
    };
    
    // Log to console (in real app, this would send email)
    console.log('Sending to admin:', emailData);
    
    // Store in localStorage for admin to view
    const adminLogs = JSON.parse(localStorage.getItem('wegem_admin_logs') || '[]');
    adminLogs.push(emailData);
    localStorage.setItem('wegem_admin_logs', JSON.stringify(adminLogs));
    
    // Show notification
    showNotification(`Data sent to admin (${dataType})`, 'success');
    
    return true;
}

// Add this function to show notifications
function showNotification(message, type = 'info') {
    // Add notification system to your existing code
    console.log(`Notification (${type}):`, message);
}
});
