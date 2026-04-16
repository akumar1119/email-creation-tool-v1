import React, { useState } from 'react';
import { Mail, User, Building2, Target, Copy, RefreshCw, Send, Linkedin, FileText } from 'lucide-react';
import './App.css';

const EmailCreationTool = () => {
  const [researchData, setResearchData] = useState('');
  const [linkedinProfile, setLinkedinProfile] = useState('');
  const [prospectName, setProspectName] = useState('');
  const [prospectTitle, setProspectTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: '',
    body: ''
  });
  const [linkedinMessage, setLinkedinMessage] = useState('');
  const [selectedModel, setSelectedModel] = useState('meta-llama/llama-3-70b-instruct');

  // Available models for the dropdown
  const availableModels = [
    { value: 'meta-llama/llama-3-70b-instruct', label: 'LLaMA 3 70B Instruct' },
    { value: 'deepseek-ai/deepseek-coder', label: 'DeepSeek Coder' },
    { value: 'mistralai/mistral-7b-instruct', label: 'Mistral 7B Instruct' },
    { value: 'anthropic/claude-3-sonnet', label: 'Claude 3 Sonnet' }
  ];

  // Helper function to make OpenRouter API calls
  const callOpenRouter = async (prompt, maxTokens = 1000) => {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    
    if (!apiKey || apiKey === 'your-api-key-here') {
      throw new Error('Please set your OPENROUTER_API_KEY in the .env file');
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: "user", content: prompt }
        ],
        max_tokens: maxTokens,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    
    if (!text) {
      throw new Error('No content received from API');
    }
    
    return text;
  };

  const generateEmail = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const emailPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized outreach email using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}

**EMAIL REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: Pain point identification and solution positioning (NOT product advertising)
- Style: Simple, to the point, no fluff, human tone (not AI-sounding)
- Subject line: Catchy question highlighting a pain point
- Call to action: Check availability for Tuesday or Wednesday next week
- Keep it concise and professional (under 100 words)
- DO NOT advertise or pitch Business Network Cloud specifically
- Focus on understanding their pain point and mention we have solutions that can help

**OUTPUT FORMAT:**
Subject: [Catchy subject line as a question about their pain point]

Body: [Personalized email body - 3-4 sentences max, mentioning specific company details from research, identifying a relevant EDI/supply chain pain point, mentioning we have solutions that can help with similar challenges, ending with meeting request for next Tuesday or Wednesday]

Make the email consultative, not sales-focused. Position yourself as someone who understands their challenges and has experience helping similar companies. Focus on greenfield opportunities by leading with pain point identification rather than product promotion.`;

      const linkedinPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized LinkedIn direct message using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}

**LINKEDIN MESSAGE REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: EDI solution (Business Network Cloud)
- Style: Casual, conversational, human tone (not salesy or AI-sounding)
- LinkedIn character limit: Keep under 300 characters for higher response rates
- Call to action: Ask for a brief call next Tuesday or Wednesday
- No formal subject line needed (it's a direct message)

**OUTPUT FORMAT:**
[Personalized LinkedIn message - 2-3 sentences max, mentioning specific company details from research, addressing a relevant EDI/supply chain pain point in a casual way, ending with meeting request for next Tuesday or Wednesday]

Make the message feel like a genuine connection request, not a sales pitch. Focus on being helpful and relevant to their specific business challenges.`;

      // Generate email and LinkedIn message in parallel
      const [emailContent, linkedinContent] = await Promise.all([
        callOpenRouter(emailPrompt, 1000),
        callOpenRouter(linkedinPrompt, 500)
      ]);
      
      // Parse email response
      const subjectMatch = emailContent.match(/Subject:\s*(.+)/);
      const bodyMatch = emailContent.match(/Body:\s*([\s\S]+)/);
      
      const subject = subjectMatch ? subjectMatch[1].trim() : 'Generated Subject';
      const body = bodyMatch ? bodyMatch[1].trim() : emailContent.replace(/Subject:.*\n\n?/, '').trim();

      setEmailData({
        subject: subject,
        body: body
      });

      // Set LinkedIn message (clean up any formatting)
      const cleanLinkedinMessage = linkedinContent.replace(/^\[.*?\]/, '').trim();
      setLinkedinMessage(cleanLinkedinMessage);

    } catch (error) {
      console.error("Error generating content:", error);
      setEmailData({
        subject: 'Error generating subject',
        body: `Error generating email: ${error.message}. Please check your API key and try again.`
      });
      setLinkedinMessage(`Error generating LinkedIn message: ${error.message}. Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Visual feedback could be added here
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const copySubject = () => {
    copyToClipboard(emailData.subject);
  };

  const copyBody = () => {
    copyToClipboard(emailData.body);
  };

  const copyFullEmail = () => {
    const fullEmail = `Subject: ${emailData.subject}\n\n${emailData.body}`;
    copyToClipboard(fullEmail);
  };

  const copyLinkedinMessage = () => {
    copyToClipboard(linkedinMessage);
  };

  const regenerateEmail = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const emailPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized outreach email using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}

**EMAIL REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: Pain point identification and solution positioning (NOT product advertising)
- Style: Simple, to the point, no fluff, human tone (not AI-sounding)
- Subject line: Catchy question highlighting a pain point
- Call to action: Check availability for Tuesday or Wednesday next week
- Keep it concise and professional (under 100 words)
- DO NOT advertise or pitch Business Network Cloud specifically
- Focus on understanding their pain point and mention we have solutions that can help
- Generate a DIFFERENT variation from the previous email

**OUTPUT FORMAT:**
Subject: [Catchy subject line as a question about their pain point]

Body: [Personalized email body - 3-4 sentences max, mentioning specific company details from research, identifying a relevant EDI/supply chain pain point, mentioning we have solutions that can help with similar challenges, ending with meeting request for next Tuesday or Wednesday]

Make the email consultative, not sales-focused. Position yourself as someone who understands their challenges and has experience helping similar companies. Focus on greenfield opportunities by leading with pain point identification rather than product promotion.`;

      const emailContent = await callOpenRouter(emailPrompt, 1000);
      
      // Parse email response
      const subjectMatch = emailContent.match(/Subject:\s*(.+)/);
      const bodyMatch = emailContent.match(/Body:\s*([\s\S]+)/);
      
      const subject = subjectMatch ? subjectMatch[1].trim() : 'Generated Subject';
      const body = bodyMatch ? bodyMatch[1].trim() : emailContent.replace(/Subject:.*\n\n?/, '').trim();

      setEmailData({
        subject: subject,
        body: body
      });

    } catch (error) {
      console.error("Error regenerating email:", error);
      setEmailData({
        subject: 'Error generating subject',
        body: `Error generating email: ${error.message}. Please try again.`
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateLinkedin = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const linkedinPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized LinkedIn direct message using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}

**LINKEDIN MESSAGE REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: EDI solution (Business Network Cloud)
- Style: Casual, conversational, human tone (not salesy or AI-sounding)
- LinkedIn character limit: Keep under 300 characters for higher response rates
- Call to action: Ask for a brief call next Tuesday or Wednesday
- No formal subject line needed (it's a direct message)
- Generate a DIFFERENT variation from the previous message

**OUTPUT FORMAT:**
[Personalized LinkedIn message - 2-3 sentences max, mentioning specific company details from research, addressing a relevant EDI/supply chain pain point in a casual way, ending with meeting request for next Tuesday or Wednesday]

Make the message feel like a genuine connection request, not a sales pitch. Focus on being helpful and relevant to their specific business challenges.`;

      const linkedinContent = await callOpenRouter(linkedinPrompt, 500);
      
      // Set LinkedIn message (clean up any formatting)
      const cleanLinkedinMessage = linkedinContent.replace(/^\[.*?\]/, '').trim();
      setLinkedinMessage(cleanLinkedinMessage);

    } catch (error) {
      console.error("Error regenerating LinkedIn message:", error);
      setLinkedinMessage(`Error generating LinkedIn message: ${error.message}. Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateSubject = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const subjectPrompt = `As a Business Development Rep at OpenText Business Network, create a catchy email subject line using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}

**SUBJECT LINE REQUIREMENTS:**
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: EDI solution (Business Network Cloud)
- Style: Compelling question format highlighting a pain point
- Must be attention-grabbing and relevant to their business challenges
- Generate a DIFFERENT variation from the previous subject line

**OUTPUT FORMAT:**
[Just the subject line as a question about their pain point - no "Subject:" prefix needed]

Make it feel personal and relevant to their specific situation based on the research provided.`;

      const newSubject = await callOpenRouter(subjectPrompt, 200);
      
      setEmailData(prev => ({
        ...prev,
        subject: newSubject.trim()
      }));

    } catch (error) {
      console.error("Error regenerating subject:", error);
      setEmailData(prev => ({
        ...prev,
        subject: `Error generating subject: ${error.message}`
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateBody = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const bodyPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized email body using the following information:

**RESEARCH DATA:**
${researchData}

**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}

**EMAIL BODY REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: Pain point identification and solution positioning (NOT product advertising)
- Style: Simple, to the point, no fluff, human tone (not AI-sounding)
- Call to action: Check availability for Tuesday or Wednesday next week
- Keep it concise and professional (under 100 words, 3-4 sentences max)
- DO NOT advertise or pitch Business Network Cloud specifically
- Focus on understanding their pain point and mention we have solutions that can help
- Generate a DIFFERENT variation from the previous email body

**OUTPUT FORMAT:**
[Just the email body - mentioning specific company details from research, identifying a relevant EDI/supply chain pain point, mentioning we have solutions that can help with similar challenges, ending with meeting request for next Tuesday or Wednesday]

Make the email consultative, not sales-focused. Position yourself as someone who understands their challenges and has experience helping similar companies. Focus on greenfield opportunities by leading with pain point identification rather than product promotion.`;

      const newBody = await callOpenRouter(bodyPrompt, 500);
      
      setEmailData(prev => ({
        ...prev,
        body: newBody.trim()
      }));

    } catch (error) {
      console.error("Error regenerating body:", error);
      setEmailData(prev => ({
        ...prev,
        body: `Error generating email body: ${error.message}`
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResearchPaste = (e) => {
    const pastedText = e.clipboardData.getData('text');
    setResearchData(pastedText);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Mail className="text-green-600" />
          OpenText Email Creation Tool
        </h1>
        <p className="text-gray-600 mt-2">Generate compelling outreach emails for mid-market prospects using research data</p>
        <div className="mt-3 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <strong>Approach:</strong> Consultative outreach focusing on pain point identification and solution positioning (not product advertising)
        </div>
        
        {/* Model Selection */}
        <div className="mt-4 flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">AI Model:</label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {availableModels.map((model) => (
              <option key={model.value} value={model.value}>
                {model.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-gray-500">Current: {availableModels.find(m => m.value === selectedModel)?.label}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Research Data Input */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="text-blue-600" size={20} />
              Account Research Data
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste Research Data *
                </label>
                <textarea
                  value={researchData}
                  onChange={(e) => setResearchData(e.target.value)}
                  onPaste={handleResearchPaste}
                  className="w-full h-64 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono"
                  placeholder="Paste the research material here...&#10;&#10;Include:&#10;• Company overview&#10;• Industry details&#10;• Revenue/headcount&#10;• Current challenges&#10;• Technology stack&#10;• Supply chain/EDI pain points"
                />
              </div>
            </div>
          </div>

          {/* Prospect Details */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="text-green-600" size={20} />
              Prospect Information
            </h2>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prospect Name *
                  </label>
                  <input
                    type="text"
                    value={prospectName}
                    onChange={(e) => setProspectName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={prospectTitle}
                    onChange={(e) => setProspectTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="VP of IT, CTO, IT Director"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Linkedin size={16} className="text-blue-600" />
                  LinkedIn Profile URL (Optional)
                </label>
                <input
                  type="url"
                  value={linkedinProfile}
                  onChange={(e) => setLinkedinProfile(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="https://www.linkedin.com/in/prospect-name/"
                />
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex justify-center">
            <button
              onClick={generateEmail}
              disabled={isGenerating || !researchData.trim() || !prospectName.trim()}
              className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-4 rounded-lg hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg font-semibold min-w-64"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={24} className="animate-spin" />
                  Generating Content...
                </>
              ) : (
                <>
                  <Target size={24} />
                  Generate Email & LinkedIn Message
                </>
              )}
            </button>
          </div>
        </div>

        {/* Email Output Section */}
        <div className="space-y-6">
          {/* Email Section */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="text-yellow-600" size={20} />
              Generated Email
            </h2>
            
            {/* Subject Line */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Subject Line</label>
                {emailData.subject && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={regenerateSubject}
                      disabled={isGenerating}
                      className="text-xs bg-orange-600 text-white px-2 py-1 rounded hover:bg-orange-700 flex items-center gap-1"
                    >
                      <RefreshCw size={12} />
                      Regenerate
                    </button>
                    <button
                      onClick={copySubject}
                      className="text-xs bg-yellow-600 text-white px-2 py-1 rounded hover:bg-yellow-700 flex items-center gap-1"
                    >
                      <Copy size={12} />
                      Copy
                    </button>
                  </div>
                )}
              </div>
              <div className="bg-white border border-yellow-300 rounded-md p-3">
                {emailData.subject ? (
                  <p className="text-gray-800 font-medium">{emailData.subject}</p>
                ) : (
                  <p className="text-gray-500 italic">Catchy question-based subject line will appear here...</p>
                )}
              </div>
            </div>

            {/* Email Body */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Email Body</label>
                {emailData.body && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={regenerateBody}
                      disabled={isGenerating}
                      className="text-xs bg-orange-600 text-white px-2 py-1 rounded hover:bg-orange-700 flex items-center gap-1"
                    >
                      <RefreshCw size={12} />
                      Regenerate
                    </button>
                    <button
                      onClick={copyBody}
                      className="text-xs bg-yellow-600 text-white px-2 py-1 rounded hover:bg-yellow-700 flex items-center gap-1"
                    >
                      <Copy size={12} />
                      Copy
                    </button>
                  </div>
                )}
              </div>
              <div className="bg-white border border-yellow-300 rounded-md p-4 min-h-32">
                {emailData.body ? (
                  <pre className="whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
                    {emailData.body}
                  </pre>
                ) : (
                  <p className="text-gray-500 italic">Personalized email body will appear here...</p>
                )}
              </div>
            </div>

            {/* Email Action Buttons */}
            {(emailData.subject || emailData.body) && (
              <div className="flex gap-3">
                <button
                  onClick={copyFullEmail}
                  className="flex-1 bg-green-600 text-white px-4 py-3 rounded-md hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <Copy size={18} />
                  Copy Full Email
                </button>
                <button
                  onClick={regenerateEmail}
                  disabled={isGenerating}
                  className="px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
                >
                  <RefreshCw size={18} />
                  Regenerate Email
                </button>
              </div>
            )}
          </div>

          {/* LinkedIn Message Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Linkedin className="text-blue-600" size={20} />
              LinkedIn Direct Message
            </h2>
            
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Message Content</label>
                {linkedinMessage && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {linkedinMessage.length}/300 chars
                    </span>
                    <button
                      onClick={copyLinkedinMessage}
                      className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 flex items-center gap-1"
                    >
                      <Copy size={12} />
                      Copy
                    </button>
                  </div>
                )}
              </div>
              <div className="bg-white border border-blue-300 rounded-md p-4 min-h-24">
                {linkedinMessage ? (
                  <pre className="whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
                    {linkedinMessage}
                  </pre>
                ) : (
                  <p className="text-gray-500 italic">Personalized LinkedIn message will appear here...</p>
                )}
              </div>
            </div>

            {/* LinkedIn Message Tips */}
            {linkedinMessage && (
              <div>
                <div className="bg-blue-100 border border-blue-300 rounded-md p-3 mb-4">
                  <h4 className="text-sm font-semibold text-blue-800 mb-2">LinkedIn Message Tips:</h4>
                  <ul className="text-xs text-blue-700 space-y-1">
                    <li>• Messages under 300 characters get higher response rates</li>
                    <li>• Send as a connection request with this as your note</li>
                    <li>• Follow up with the email if they accept your connection</li>
                  </ul>
                </div>
                
                {/* LinkedIn Action Button */}
                <button
                  onClick={regenerateLinkedin}
                  disabled={isGenerating}
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <RefreshCw size={18} />
                  Regenerate LinkedIn Message
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailCreationTool;

