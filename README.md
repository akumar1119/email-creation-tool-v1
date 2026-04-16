# OpenText Email Creation Tool

A React-based tool for generating personalized outreach emails and LinkedIn messages using OpenRouter's API with open-source LLMs.

## Features

- **Multiple AI Models**: Choose from LLaMA 3, DeepSeek, Mistral, and Claude models
- **Dual Content Generation**: Creates both email and LinkedIn messages simultaneously
- **Individual Regeneration**: Regenerate subject lines, email bodies, or LinkedIn messages separately
- **Copy to Clipboard**: Easy copying of generated content
- **Responsive Design**: Works on desktop and mobile devices

## Setup Instructions

### 1. Install Dependencies

```bash
cd email-creation-tool
pnpm install
```

### 2. Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Get your OpenRouter API key from [https://openrouter.ai/keys](https://openrouter.ai/keys)

3. Update the `.env` file with your API key:
```env
VITE_OPENROUTER_API_KEY=your-actual-api-key-here
```

### 3. Start the Development Server

```bash
pnpm run dev
```

The application will be available at `http://localhost:5173`

## Available Models

- **LLaMA 3 70B Instruct** (`meta-llama/llama-3-70b-instruct`) - Default
- **DeepSeek Coder** (`deepseek-ai/deepseek-coder`)
- **Mistral 7B Instruct** (`mistralai/mistral-7b-instruct`)
- **Claude 3 Sonnet** (`anthropic/claude-3-sonnet`)

## Usage

1. **Add Research Data**: Paste company research information including industry details, challenges, and technology stack
2. **Enter Prospect Details**: Fill in the prospect's name, title, and LinkedIn profile (optional)
3. **Select AI Model**: Choose your preferred model from the dropdown
4. **Generate Content**: Click the generate button to create both email and LinkedIn message
5. **Refine Content**: Use individual regenerate buttons to refine specific parts
6. **Copy and Use**: Copy the generated content to your clipboard

## API Integration

This tool uses OpenRouter's API to connect with various open-source LLMs. The API calls are made to:

```
https://openrouter.ai/api/v1/chat/completions
```

With the following request format:
```json
{
  "model": "meta-llama/llama-3-70b-instruct",
  "messages": [
    { "role": "user", "content": "Your prompt here" }
  ],
  "max_tokens": 1000
}
```

## Error Handling

The application includes comprehensive error handling for:
- Missing API keys
- API request failures
- Network issues
- Invalid responses

Error messages are displayed in the generated content areas to help with troubleshooting.

## Development

### Building for Production

```bash
pnpm run build
```

### Preview Production Build

```bash
pnpm run preview
```

## Security Notes

- API keys are stored in environment variables and not exposed in the client code
- The `.env` file is included in `.gitignore` to prevent accidental commits
- Always use the `.env.example` file as a template for new setups

## Troubleshooting

### Common Issues

1. **"Please set your OPENROUTER_API_KEY" error**
   - Ensure your `.env` file exists and contains the correct API key
   - Restart the development server after updating environment variables

2. **API request failures**
   - Check your API key is valid and has sufficient credits
   - Verify your internet connection
   - Check OpenRouter's status page for service issues

3. **No content generated**
   - Ensure you've filled in the required fields (Research Data and Prospect Name)
   - Check the browser console for error messages
   - Try a different AI model from the dropdown

## License

This project is for internal use at OpenText Business Network.

