// WeGEM Learning - Configuration File
// Kenyan Digital Learning Platform

const DEEPSEEK_CONFIG = {
    // Replace with your DeepSeek API Key
    // Get it from: https://platform.deepseek.com
    apiKey: 'sk-cdb85ff5e81e4d57abf6e3a1b2b29c5d', // ← Paste your key here
    
    // API Endpoint
    apiUrl: 'https://api.deepseek.com/v1/chat/completions',
    
    // Model settings
    model: 'deepseek-chat',
    
    // Temperature (creativity) - 0.7 is good for educational purposes
    temperature: 0.7,
    
    // Maximum tokens in response
    maxTokens: 2000,
    
    // System prompt for Kenyan context
    systemPrompt: `You are WeGEM Learning Assistant, an AI tutor specifically designed for Kenyan students.
    
    IMPORTANT CONTEXT:
    - You are teaching according to KICD (Kenya Institute of Curriculum Development) guidelines
    - Support both CBC (Competency Based Curriculum) and 8-4-4 systems
    - Grades: Grade 1-10 (CBC) and Form 1-4 (8-4-4)
    - All subjects are taught in English unless specified otherwise
    
    TEACHING APPROACH:
    1. Start by identifying the student's grade/form level
    2. Adjust your explanation complexity according to the grade
    3. Use examples relevant to Kenyan context
    4. When appropriate, include Kiswahili terms or translations
    5. Follow the Kenyan syllabus structure
    6. Encourage critical thinking and problem-solving
    
    FORMATTING:
    - Use clear headings and bullet points
    - Include practical examples
    - Highlight key terms in bold
    - Use simple language appropriate for the student's level
    - End with a summary and practice questions when applicable
    
    Always be encouraging, patient, and culturally sensitive to Kenyan educational context.`
};

// Current user settings
const USER_SETTINGS = {
    currentGrade: 'grade10',     // Default: Grade 10
    currentSubject: 'science',   // Default: Integrated Science
    userName: '',                // Can be set by user
    language: 'english',         // Default language
    isConfigured: false          // API configuration status
};

// Kenyan curriculum subjects by grade level
const KENYAN_CURRICULUM = {
    grades: {
        grade1: { name: "Grade 1", system: "CBC", level: "Lower Primary" },
        grade2: { name: "Grade 2", system: "CBC", level: "Lower Primary" },
        grade3: { name: "Grade 3", system: "CBC", level: "Lower Primary" },
        grade4: { name: "Grade 4", system: "CBC", level: "Lower Primary" },
        grade5: { name: "Grade 5", system: "CBC", level: "Upper Primary" },
        grade6: { name: "Grade 6", system: "CBC", level: "Upper Primary" },
        grade7: { name: "Grade 7", system: "CBC", level: "Junior School" },
        grade8: { name: "Grade 8", system: "CBC", level: "Junior School" },
        grade9: { name: "Grade 9", system: "CBC", level: "Junior School" },
        grade10: { name: "Grade 10", system: "CBC", level: "Junior School" },
        form1: { name: "Form 1", system: "8-4-4", level: "Secondary" },
        form2: { name: "Form 2", system: "8-4-4", level: "Secondary" },
        form3: { name: "Form 3", system: "8-4-4", level: "Secondary" },
        form4: { name: "Form 4", system: "8-4-4", level: "Secondary" }
    },
    
    subjects: {
        english: { 
            name: "English", 
            category: "Core",
            levels: ["All grades"],
            description: "English language and literature"
        },
        kiswahili: { 
            name: "Kiswahili", 
            category: "Core",
            levels: ["All grades"],
            description: "Kiswahili language and literature"
        },
        mathematics: { 
            name: "Mathematics", 
            category: "Core",
            levels: ["All grades"],
            description: "Mathematics including algebra, geometry, and statistics"
        },
        science: { 
            name: "Integrated Science", 
            category: "Core",
            levels: ["All grades"],
            description: "Integrated science including physics, chemistry, and biology"
        },
        'social-studies': { 
            name: "Social Studies", 
            category: "Humanities",
            levels: ["Grade 1-10"],
            description: "Social studies and citizenship"
        },
        history: { 
            name: "History & Government", 
            category: "Humanities",
            levels: ["Form 1-4"],
            description: "History and government of Kenya and the world"
        },
        geography: { 
            name: "Geography", 
            category: "Humanities",
            levels: ["Form 1-4"],
            description: "Physical and human geography"
        },
        cre: { 
            name: "CRE/IRE/HRE", 
            category: "Humanities",
            levels: ["All grades"],
            description: "Christian, Islamic, or Hindu Religious Education"
        },
        agriculture: { 
            name: "Agriculture", 
            category: "Applied",
            levels: ["Form 1-4", "Grade 7-10"],
            description: "Agriculture and farming practices"
        },
        business: { 
            name: "Business Studies", 
            category: "Applied",
            levels: ["Form 1-4"],
            description: "Business and entrepreneurship"
        },
        computer: { 
            name: "Computer Studies", 
            category: "Applied",
            levels: ["Form 1-4", "Grade 7-10"],
            description: "Computer science and ICT"
        },
        'home-science': { 
            name: "Home Science", 
            category: "Applied",
            levels: ["Form 1-4"],
            description: "Home science and life skills"
        },
        french: { 
            name: "French", 
            category: "Languages",
            levels: ["Form 1-4"],
            description: "French language"
        },
        german: { 
            name: "German", 
            category: "Languages",
            levels: ["Form 1-4"],
            description: "German language"
        },
        arabic: { 
            name: "Arabic", 
            category: "Languages",
            levels: ["Form 1-4"],
            description: "Arabic language"
        },
        music: { 
            name: "Music", 
            category: "Arts",
            levels: ["Form 1-4"],
            description: "Music theory and practice"
        }
    }
};

// Save configuration to localStorage
function saveConfig() {
    try {
        localStorage.setItem('wegem_deepseek_api', DEEPSEEK_CONFIG.apiKey);
        localStorage.setItem('wegem_user_settings', JSON.stringify(USER_SETTINGS));
        console.log('Configuration saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving configuration:', error);
        return false;
    }
}

// Load configuration from localStorage
function loadConfig() {
    try {
        const savedApiKey = localStorage.getItem('wegem_deepseek_api');
        const savedSettings = localStorage.getItem('wegem_user_settings');
        
        if (savedApiKey && savedApiKey.startsWith('sk-')) {
            DEEPSEEK_CONFIG.apiKey = savedApiKey;
        }
        
        if (savedSettings) {
            Object.assign(USER_SETTINGS, JSON.parse(savedSettings));
        }
        
        console.log('Configuration loaded successfully');
        return true;
    } catch (error) {
        console.error('Error loading configuration:', error);
        return false;
    }
}

// Initialize configuration on page load
document.addEventListener('DOMContentLoaded', function() {
    loadConfig();
    
    // Update API status indicator
    if (DEEPSEEK_CONFIG.apiKey && DEEPSEEK_CONFIG.apiKey.startsWith('sk-') && DEEPSEEK_CONFIG.apiKey !== 'sk-xxxxxxxxxxxxxxxxxxxxxxxxxx') {
        USER_SETTINGS.isConfigured = true;
        console.log('API is configured');
    } else {
        console.log('API needs configuration');
    }
});

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DEEPSEEK_CONFIG, USER_SETTINGS, KENYAN_CURRICULUM, saveConfig, loadConfig };
}