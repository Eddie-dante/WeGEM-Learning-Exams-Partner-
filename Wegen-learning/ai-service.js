// WeGEM Learning - AI Service Handler
// Handles communication with DeepSeek AI s for Kenyan educational context

class AIService {
    constructor(config) {
        this.config = config;
        this.isProcessing = false;
        this.conversationHistory = [];
        this.initializeConversation();
    }

    // Initialize conversation with system prompt
    initializeConversation() {
        this.conversationHistory = [{
            role: "system",
            content: this.config.systemPrompt
        }];
    }

    // Get current context for Kenyan curriculum
    getCurrentContext() {
        const gradeInfo = KENYAN_CURRICULUM.grades[USER_SETTINGS.currentGrade];
        const subjectInfo = KENYAN_CURRICULUM.subjects[USER_SETTINGS.currentSubject];
        
        return `Current Student Context:
- Grade/Form: ${gradeInfo.name} (${gradeInfo.system} - ${gradeInfo.level})
- Subject: ${subjectInfo.name} (${subjectInfo.category})
- Curriculum: Kenyan ${gradeInfo.system} Curriculum
- Language: English (with Kiswahili integration when helpful)
- Level: ${gradeInfo.level}

Please tailor your response appropriately for this grade and subject level.`;
    }

    // Send message to AI
    async sendMessage(userMessage) {
        if (this.isProcessing) {
            throw new Error("AI is already processing a request");
        }

        if (!this.config.apiKey || this.config.apiKey === 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
            throw new Error("Please configure your DeepSeek API key first");
        }

        this.isProcessing = true;

        try {
            // Add context to user message
            const context = this.getCurrentContext();
            const fullMessage = `${context}\n\nStudent Question: ${userMessage}`;

            // Add user message to history
            this.conversationHistory.push({
                role: "user",
                content: fullMessage
            });

            // Prepare API request
            const requestData = {
                model: this.config.model,
                messages: this.conversationHistory,
                temperature: this.config.temperature,
                max_tokens: this.config.maxTokens,
                stream: false
            };

            // Make API call
            const response = await fetch(this.config.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`API Error ${response.status}: ${errorData.message || 'Unknown error'}`);
            }

            const data = await response.json();

            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error("Invalid response format from API");
            }

            const aiResponse = data.choices[0].message.content;

            // Add AI response to history
            this.conversationHistory.push({
                role: "assistant",
                content: aiResponse
            });

            // Keep conversation history manageable (last 20 messages)
            if (this.conversationHistory.length > 20) {
                this.conversationHistory = [
                    this.conversationHistory[0], // Keep system prompt
                    ...this.conversationHistory.slice(-19) // Keep last 19 messages
                ];
            }

            return aiResponse;

        } catch (error) {
            console.error("AI Service Error:", error);
            
            // Provide user-friendly error messages
            if (error.message.includes("API key")) {
                throw new Error("Invalid API key. Please check your DeepSeek API configuration.");
            } else if (error.message.includes("network") || error.message.includes("fetch")) {
                throw new Error("Network error. Please check your internet connection.");
            } else if (error.message.includes("quota") || error.message.includes("limit")) {
                throw new Error("API limit reached. Please check your DeepSeek account quota.");
            } else {
                throw new Error(`AI Service Error: ${error.message}`);
            }
        } finally {
            this.isProcessing = false;
        }
    }

    // Clear conversation history
    clearConversation() {
        this.initializeConversation();
        return "Conversation cleared. Ready for new questions.";
    }

    // Get syllabus help for current subject and grade
    async getSyllabusHelp() {
        const gradeInfo = KENYAN_CURRICULUM.grades[USER_SETTINGS.currentGrade];
        const subjectInfo = KENYAN_CURRICULUM.subjects[USER_SETTINGS.currentSubject];
        
        const syllabusPrompt = `Provide a brief overview of the ${gradeInfo.name} ${subjectInfo.name} syllabus according to Kenyan ${gradeInfo.system} curriculum.

Please include:
1. Main topics covered
2. Key learning objectives
3. Important concepts
4. Typical assessment areas
5. Practical applications for Kenyan students

Keep it concise and structured for easy understanding.`;

        return await this.sendMessage(syllabusPrompt);
    }

    // Test API connection
    async testConnection() {
        if (!this.config.apiKey || this.config.apiKey === 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
            return {
                success: false,
                message: "API key not configured"
            };
        }

        try {
            // Simple test request
            const testData = {
                model: this.config.model,
                messages: [{ role: "user", content: "Hello" }],
                max_tokens: 10
            };

            const response = await fetch(this.config.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify(testData)
            });

            if (response.ok) {
                return {
                    success: true,
                    message: "✓ API connection successful!"
                };
            } else {
                const errorData = await response.json();
                return {
                    success: false,
                    message: `API Error: ${errorData.message || 'Unknown error'}`
                };
            }
        } catch (error) {
            return {
                success: false,
                message: `Connection failed: ${error.message}`
            };
        }
    }
}

// Create global AI service instance
let aiService = null;

// Initialize AI service when configuration is ready
function initializeAIService() {
    if (!aiService && DEEPSEEK_CONFIG.apiKey && DEEPSEEK_CONFIG.apiKey !== 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d') {
        aiService = new AIService(DEEPSEEK_CONFIG);
        console.log("AI Service initialized");
    }
    return aiService;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AIService, initializeAIService };
}
