# WeGEM Learning - Kenyan Digital Learning Platform

![WeGEM Learning](https://img.shields.io/badge/WeGEM-Learning-green)
![Kenyan Curriculum](https://img.shields.io/badge/Curriculum-Kenyan%20CBC%20%26%208--4--4-red)
![Powered by DeepSeek AI](https://img.shields.io/badge/Powered%20by-DeepSeek%20AI-blue)

A digital learning platform designed specifically for Kenyan students, supporting both CBC (Competency Based Curriculum) and 8-4-4 systems with AI-powered tutoring.

## 📚 Features

### 🇰🇪 Kenyan Curriculum Support
- **Grades 1-10** (CBC System)
- **Forms 1-4** (8-4-4 System)
- All subjects aligned with KICD guidelines
- Context-aware learning assistance

### 🎯 Subjects Covered
- **Core Subjects**: English, Kiswahili, Mathematics, Integrated Science
- **Humanities**: Social Studies, History & Government, Geography, CRE/IRE/HRE
- **Applied Subjects**: Agriculture, Business Studies, Computer Studies, Home Science
- **Languages**: French, German, Arabic
- **Arts**: Music

### 🤖 AI-Powered Learning
- DeepSeek AI integration for instant tutoring
- Grade-appropriate explanations
- Kenyan context-aware responses
- Homework and exam preparation support

## 🚀 Quick Setup

### 1. Get Your FREE DeepSeek API Key
1. Visit [DeepSeek Platform](https://platform.deepseek.com)
2. Sign up with your email (100% FREE, no credit card required)
3. Go to "API Keys" section
4. Click "Create new API key"
5. Copy your key (starts with `sk-`)

### 2. Configure the Platform
1. Open `config.js` in a text editor
2. Paste your API key:
```javascript
const DEEPSEEK_CONFIG = {
    apiKey: 'sk-your-actual-key-here', // ← Paste your key here
};