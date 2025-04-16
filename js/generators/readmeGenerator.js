/**
 * README.md generator
 */

/**
 * Generate README.md content
 * @param {Object} config - Configuration options
 * @returns {string} - Generated README.md content
 */
function generateReadme(config) {
    return `# Retail Scraper Server

A Node.js server that ethically scrapes retail websites for product information.

## Features

- Scrapes product data from ${config.targets.map(t => t.toUpperCase()).join(', ')}
- Uses ${config.scrapingTech} for browser automation
- Caches results for ${config.cachingMinutes} minutes to reduce load on target websites
- ${config.useRateLimit ? 'Implements rate limiting (5s between requests)' : ''}
- ${config.useTransparentUserAgent ? 'Uses transparent user-agent' : ''}
- ${config.useRandomDelay ? 'Adds randomized delays to mimic human behavior' : ''}
- ${config.includeDisclaimer ? 'Includes legal disclaimer' : ''}

## Installation

\`\`\`bash
# Clone this repository
git clone [your-repo-url]

# Navigate to the directory
cd retail-scraper-server

# Install dependencies
npm install
\`\`\`

${config.scrapingTech === 'playwright' ? '# Install Playwright browsers\nnpx playwright install chromium' : ''}

## Usage

\`\`\`bash
# Start the server
npm start
\`\`\`

The server will start on port ${config.port}.

## API Endpoints

${config.targets.map(target => `### ${target.toUpperCase()}

- \`GET /api/${target}/search/:query\` - Search for products
- \`GET /api/${target}/product/:id\` - Get details for a specific product`).join('\n\n')}

## Ethical Use

This server is designed for ethical use:

- Respects websites' rate limits
- Uses proper identification in user-agent strings
- Adds delays between requests
- Caches results to minimize impact

## Disclaimer

This tool is for educational and personal use only. Always respect the terms of service of the websites you are accessing. The authors are not responsible for any misuse of this software.

## License

MIT
`;
}

module.exports = {
    generateReadme
};