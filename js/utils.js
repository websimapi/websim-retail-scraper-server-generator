/**
 * Utility functions for code generation
 */

// Generate server code preview based on configuration
function generateServerCodePreview(config) {
    let preview = `// Retail Scraper Server
// Configuration:
// - Scraping tech: ${config.scrapingTech}
// - Target websites: ${config.targets.join(', ')}
// - Cache duration: ${config.cachingMinutes} minutes
// - Ethical measures: ${getEthicalMeasuresString(config)}

const express = require('express');
const app = express();
const PORT = ${config.port};
`;

    if (config.scrapingTech === 'playwright') {
        preview += `const { chromium } = require('playwright');\n`;
    } else if (config.scrapingTech === 'puppeteer') {
        preview += `const puppeteer = require('puppeteer');\n`;
    } else {
        preview += `const { Builder, By } = require('selenium-webdriver');\n`;
    }

    preview += `
// More code will be generated in the full package...
app.listen(PORT, () => {
  console.log(\`Server running at http://localhost:\${PORT}\`);
});`;

    return preview;
}

// Get string listing enabled ethical measures
function getEthicalMeasuresString(config) {
    const measures = [];
    if (config.useTransparentUserAgent) measures.push('transparent user-agent');
    if (config.useRateLimit) measures.push('rate limiting');
    if (config.useRandomDelay) measures.push('randomized delays');
    if (config.includeDisclaimer) measures.push('legal disclaimer');
    
    return measures.join(', ');
}

// Generate scraper file header comments
function generateScraperHeader(config, retailer) {
    return `/**
 * ${retailer} Scraper
 * 
 * An ethical scraper for ${retailer} website using ${config.scrapingTech}.
 * This scraper respects website's rate limits and uses proper identification.
 */`;
}

// Generate the transparent user agent setup code
function generateUserAgentSetup(config) {
    if (config.useTransparentUserAgent) {
        return `// Set transparent user agent
    await page.setExtraHTTPHeaders({
      'User-Agent': 'Retail-Scraper-Bot/1.0 (Educational/Personal Use; respectful scraping)',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
    });`;
    }
    return '// Transparent user agent disabled';
}

// Generate random delay code for scrapers
function generateRandomDelay(config) {
    if (config.useRandomDelay) {
        return `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);`;
    }
    return '// Random delay disabled';
}

// Make these functions available in the global scope
window.generateServerCodePreview = generateServerCodePreview;
window.getEthicalMeasuresString = getEthicalMeasuresString;
window.generateScraperHeader = generateScraperHeader;
window.generateUserAgentSetup = generateUserAgentSetup;
window.generateRandomDelay = generateRandomDelay;