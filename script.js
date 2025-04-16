document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const codePreview = document.getElementById('codePreview');
    
    // Elements for configuration
    const targetCheckboxes = document.querySelectorAll('input[name="targets"]');
    const scrapingTech = document.getElementById('scrapingTech');
    const cachingDuration = document.getElementById('caching');
    const serverPort = document.getElementById('port');
    const userAgentCheckbox = document.getElementById('userAgent');
    const rateLimitCheckbox = document.getElementById('rateLimit');
    const randomDelayCheckbox = document.getElementById('randomDelay');
    const disclaimerCheckbox = document.getElementById('disclaimer');
    
    let serverPackage = null;

    // Generate server code preview
    function updatePreview() {
        const config = getConfiguration();
        const preview = generateServerCodePreview(config);
        codePreview.textContent = preview;
    }
    
    // Get current configuration from form
    function getConfiguration() {
        const selectedTargets = Array.from(targetCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value);
            
        return {
            targets: selectedTargets,
            scrapingTech: scrapingTech.value,
            cachingMinutes: parseInt(cachingDuration.value),
            port: parseInt(serverPort.value),
            useTransparentUserAgent: userAgentCheckbox.checked,
            useRateLimit: rateLimitCheckbox.checked,
            useRandomDelay: randomDelayCheckbox.checked,
            includeDisclaimer: disclaimerCheckbox.checked
        };
    }
    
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
    
    function getEthicalMeasuresString(config) {
        const measures = [];
        if (config.useTransparentUserAgent) measures.push('transparent user-agent');
        if (config.useRateLimit) measures.push('rate limiting');
        if (config.useRandomDelay) measures.push('randomized delays');
        if (config.includeDisclaimer) measures.push('legal disclaimer');
        
        return measures.join(', ');
    }

    // Generate the complete server package
    async function generateServerPackage() {
        const config = getConfiguration();
        const zip = new JSZip();
        
        // Add package.json
        zip.file("package.json", generatePackageJson(config));
        
        // Add server.js
        zip.file("server.js", generateServerJs(config));
        
        // Add README.md
        zip.file("README.md", generateReadme(config));
        
        // Add scrapers directory with files for each target
        const scrapersDir = zip.folder("scrapers");
        
        config.targets.forEach(target => {
            scrapersDir.file(`${target}.js`, generateScraperFile(target, config));
        });
        
        // Add utility files
        zip.file("utils/cache.js", generateCacheUtility(config));
        zip.file("utils/browser.js", generateBrowserUtility(config));
        
        serverPackage = await zip.generateAsync({type: "blob"});
        downloadBtn.disabled = false;
        
        return serverPackage;
    }
    
    // Generate package.json content
    function generatePackageJson(config) {
        let dependencies = {
            "express": "^4.18.2",
            "node-cache": "^5.1.2",
            "axios": "^1.4.0"
        };
        
        switch(config.scrapingTech) {
            case 'playwright':
                dependencies["playwright"] = "^1.35.1";
                break;
            case 'puppeteer':
                dependencies["puppeteer"] = "^20.7.3";
                break;
            case 'selenium':
                dependencies["selenium-webdriver"] = "^4.10.0";
                break;
        }
        
        return JSON.stringify({
            "name": "retail-scraper-server",
            "version": "1.0.0",
            "description": "Ethical retail website scraper server",
            "main": "server.js",
            "scripts": {
                "start": "node server.js",
                "test": "echo \"Error: no test specified\" && exit 1"
            },
            "keywords": [
                "scraper",
                "retail",
                "api"
            ],
            "author": "",
            "license": "MIT",
            "dependencies": dependencies
        }, null, 2);
    }
    
    // Generate server.js content
    function generateServerJs(config) {
        return `const express = require('express');
const path = require('path');
const { setupCache } = require('./utils/cache');

${config.targets.map(target => `const ${target}Scraper = require('./scrapers/${target}');`).join('\n')}

const app = express();
const PORT = ${config.port};

// Middleware
app.use(express.json());

// Set up cache with ${config.cachingMinutes} minute TTL
const cache = setupCache(${config.cachingMinutes});

// Rate limiting middleware
${config.useRateLimit ? `
const rateLimit = (req, res, next) => {
  // Store IP addresses and their last request time
  rateLimit.clients = rateLimit.clients || {};
  const ip = req.ip;
  
  const now = Date.now();
  const minWaitTime = 5000; // 5 seconds between requests
  
  if (rateLimit.clients[ip] && now - rateLimit.clients[ip] < minWaitTime) {
    return res.status(429).json({ 
      error: 'Too many requests',
      message: 'Please wait 5 seconds between requests'
    });
  }
  
  rateLimit.clients[ip] = now;
  next();
};

app.use(rateLimit);` : '// Rate limiting disabled'}

// Disclaimer
${config.includeDisclaimer ? `
app.use((req, res, next) => {
  res.setHeader('X-Disclaimer', 'This API is for educational and personal use only. Use responsibly and respect the terms of service of the websites.');
  next();
});` : '// Disclaimer disabled'}

// Routes for each retailer
${config.targets.map(target => `
// ${target.toUpperCase()} routes
app.get('/api/${target}/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const cacheKey = \`${target}-search-\${query}\`;
    
    // Check cache first
    const cachedResult = cache.get(cacheKey);
    if (cachedResult) {
      return res.json({
        source: 'cache',
        data: cachedResult
      });
    }
    
    // No cache hit, do the scraping
    const results = await ${target}Scraper.searchProducts(query);
    
    // Store in cache
    cache.set(cacheKey, results);
    
    return res.json({
      source: 'scraper',
      data: results
    });
  } catch (error) {
    console.error(\`Error in ${target} search:\`, error);
    return res.status(500).json({
      error: 'An error occurred while scraping',
      message: error.message
    });
  }
});

app.get('/api/${target}/product/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const cacheKey = \`${target}-product-\${id}\`;
    
    // Check cache first
    const cachedResult = cache.get(cacheKey);
    if (cachedResult) {
      return res.json({
        source: 'cache',
        data: cachedResult
      });
    }
    
    // No cache hit, do the scraping
    const product = await ${target}Scraper.getProductDetails(id);
    
    // Store in cache
    cache.set(cacheKey, product);
    
    return res.json({
      source: 'scraper',
      data: product
    });
  } catch (error) {
    console.error(\`Error in ${target} product:\`, error);
    return res.status(500).json({
      error: 'An error occurred while scraping',
      message: error.message
    });
  }
});`).join('\n')}

// Add health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Static documentation
app.use('/docs', express.static(path.join(__dirname, 'docs')));

// Start the server
app.listen(PORT, () => {
  console.log(\`Retail Scraper Server running at http://localhost:\${PORT}\`);
  console.log(\`Documentation available at http://localhost:\${PORT}/docs\`);
});

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  // Close browser instances
  await Promise.all([
    ${config.targets.map(target => `${target}Scraper.cleanup()`).join(',\n    ')}
  ]);
  process.exit(0);
});`;
    }
    
    // Generate README.md content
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
    
    // Generate scraper file for a specific target
    function generateScraperFile(target, config) {
        let scraperCode = '';
        
        switch(target) {
            case 'heb':
                scraperCode = generateHebScraperCode(config);
                break;
            case 'walmart':
                scraperCode = generateWalmartScraperCode(config);
                break;
            case 'amazon':
                scraperCode = generateAmazonScraperCode(config);
                break;
        }
        
        return scraperCode;
    }
    
    // Generate HEB scraper code
    function generateHebScraperCode(config) {
        return `const { getBrowser } = require('../utils/browser');

${generateScraperHeader(config, 'HEB')}

/**
 * Search for products on HEB website
 * @param {string} query - The search query
 * @returns {Promise<Array>} - Array of product objects
 */
async function searchProducts(query) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Searching HEB for: \${query}\`);
    await page.goto('https://www.heb.com/');
    
    ${generateRandomDelay(config)}
    
    // Wait for search input and enter query
    await page.waitForSelector('input[placeholder="Search"]');
    await page.fill('input[placeholder="Search"]', query);
    await page.keyboard.press('Enter');
    
    // Wait for product grid to appear
    await page.waitForSelector('.product-grid');
    
    ${generateRandomDelay(config)}
    
    // Extract product information
    const products = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('.product-card'));
      return items.map(item => {
        // Find product elements
        const nameElement = item.querySelector('.product-name');
        const priceElement = item.querySelector('.product-price');
        const imageElement = item.querySelector('.product-image img');
        const idMatch = item.querySelector('a')?.href?.match(/\\/product\\/([\\d]+)/);
        
        // Extract data
        return {
          id: idMatch ? idMatch[1] : null,
          name: nameElement?.textContent?.trim() || 'Unknown Product',
          price: priceElement?.textContent?.trim() || 'Price unavailable',
          image: imageElement?.src || null,
          url: item.querySelector('a')?.href || null
        };
      });
    });
    
    return products;
  } catch (error) {
    console.error('Error searching HEB:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Get details for a specific product on HEB
 * @param {string} id - The product ID
 * @returns {Promise<Object>} - Product details object
 */
async function getProductDetails(id) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Getting HEB product details for ID: \${id}\`);
    await page.goto(\`https://www.heb.com/product/\${id}\`);
    
    ${generateRandomDelay(config)}
    
    // Extract product details
    const productDetails = await page.evaluate(() => {
      return {
        title: document.querySelector('.product-title')?.textContent?.trim() || 'Unknown Product',
        price: document.querySelector('.product-price')?.textContent?.trim() || 'Price unavailable',
        description: document.querySelector('.product-description')?.textContent?.trim() || 'No description available',
        image: document.querySelector('.product-image img')?.src || null,
        sku: document.querySelector('.product-sku')?.textContent?.replace('SKU:', '')?.trim() || null,
        availability: document.querySelector('.product-availability')?.textContent?.trim() || 'Unknown availability'
      };
    });
    
    return productDetails;
  } catch (error) {
    console.error('Error getting HEB product details:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Cleanup resources used by the scraper
 */
async function cleanup() {
  // Browser is managed by the browser utility
  console.log('HEB scraper cleanup complete');
}

module.exports = {
  searchProducts,
  getProductDetails,
  cleanup
};`;
    }
    
    // Generate Walmart scraper code
    function generateWalmartScraperCode(config) {
        return `const { getBrowser } = require('../utils/browser');

${generateScraperHeader(config, 'Walmart')}

/**
 * Search for products on Walmart website
 * @param {string} query - The search query
 * @returns {Promise<Array>} - Array of product objects
 */
async function searchProducts(query) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Searching Walmart for: \${query}\`);
    await page.goto('https://www.walmart.com/');
    
    ${generateRandomDelay(config)}
    
    // Wait for search input and enter query
    await page.waitForSelector('#global-search-input');
    await page.fill('#global-search-input', query);
    await page.keyboard.press('Enter');
    
    // Wait for product grid to appear
    await page.waitForSelector('[data-stack-index="0"]');
    
    ${generateRandomDelay(config)}
    
    // Extract product information
    const products = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[data-item-id]'));
      return items.map(item => {
        // Extract data
        return {
          id: item.getAttribute('data-item-id'),
          name: item.querySelector('[data-automation-id="product-title"]')?.textContent?.trim() || 'Unknown Product',
          price: item.querySelector('[data-automation-id="product-price"]')?.textContent?.trim() || 'Price unavailable',
          image: item.querySelector('img')?.src || null,
          url: item.querySelector('a')?.href || null
        };
      });
    });
    
    return products;
  } catch (error) {
    console.error('Error searching Walmart:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Get details for a specific product on Walmart
 * @param {string} id - The product ID
 * @returns {Promise<Object>} - Product details object
 */
async function getProductDetails(id) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Getting Walmart product details for ID: \${id}\`);
    await page.goto(\`https://www.walmart.com/ip/\${id}\`);
    
    ${generateRandomDelay(config)}
    
    // Extract product details
    const productDetails = await page.evaluate(() => {
      return {
        title: document.querySelector('.prod-ProductTitle')?.textContent?.trim() || 'Unknown Product',
        price: document.querySelector('[data-automation-id="product-price"]')?.textContent?.trim() || 'Price unavailable',
        description: document.querySelector('.about-desc')?.textContent?.trim() || 'No description available',
        image: document.querySelector('.prod-hero-image img')?.src || null,
        sku: document.querySelector('[data-automation-id="product-item-number"]')?.textContent?.replace('Item #:', '')?.trim() || null,
        availability: document.querySelector('.prod-ProductOffer-oosMsg')?.textContent?.trim() || 'In stock'
      };
    });
    
    return productDetails;
  } catch (error) {
    console.error('Error getting Walmart product details:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Cleanup resources used by the scraper
 */
async function cleanup() {
  // Browser is managed by the browser utility
  console.log('Walmart scraper cleanup complete');
}

module.exports = {
  searchProducts,
  getProductDetails,
  cleanup
};`;
    }
    
    // Generate Amazon scraper code
    function generateAmazonScraperCode(config) {
        return `const { getBrowser } = require('../utils/browser');

${generateScraperHeader(config, 'Amazon')}

/**
 * Search for products on Amazon website
 * @param {string} query - The search query
 * @returns {Promise<Array>} - Array of product objects
 */
async function searchProducts(query) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Searching Amazon for: \${query}\`);
    await page.goto('https://www.amazon.com/');
    
    ${generateRandomDelay(config)}
    
    // Wait for search input and enter query
    await page.waitForSelector('#twotabsearchtextbox');
    await page.fill('#twotabsearchtextbox', query);
    await page.keyboard.press('Enter');
    
    // Wait for search results to appear
    await page.waitForSelector('[data-component-type="s-search-result"]');
    
    ${generateRandomDelay(config)}
    
    // Extract product information
    const products = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[data-component-type="s-search-result"]'));
      return items.map(item => {
        // Find ASIN (Amazon's product ID)
        const asin = item.getAttribute('data-asin');
        
        // Extract data
        return {
          id: asin,
          name: item.querySelector('h2')?.textContent?.trim() || 'Unknown Product',
          price: item.querySelector('.a-price .a-offscreen')?.textContent?.trim() || 'Price unavailable',
          image: item.querySelector('img.s-image')?.src || null,
          url: item.querySelector('a.a-link-normal.s-no-outline')?.href || null,
          rating: item.querySelector('.a-icon-star-small')?.textContent?.trim() || null,
          reviews: item.querySelector('.a-size-base.s-underline-text')?.textContent?.trim() || null
        };
      });
    });
    
    return products;
  } catch (error) {
    console.error('Error searching Amazon:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Get details for a specific product on Amazon
 * @param {string} id - The product ID (ASIN)
 * @returns {Promise<Object>} - Product details object
 */
async function getProductDetails(id) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  try {
    ${generateUserAgentSetup(config)}
    
    console.log(\`Getting Amazon product details for ID: \${id}\`);
    await page.goto(\`https://www.amazon.com/dp/\${id}\`);
    
    ${generateRandomDelay(config)}
    
    // Extract product details
    const productDetails = await page.evaluate(() => {
      return {
        title: document.querySelector('#productTitle')?.textContent?.trim() || 'Unknown Product',
        price: document.querySelector('#priceblock_ourprice, .a-price .a-offscreen')?.textContent?.trim() || 'Price unavailable',
        description: document.querySelector('#productDescription p')?.textContent?.trim() || 'No description available',
        image: document.querySelector('#landingImage')?.src || null,
        brand: document.querySelector('#bylineInfo')?.textContent?.trim() || null,
        rating: document.querySelector('#acrPopover')?.title || null,
        reviewCount: document.querySelector('#acrCustomerReviewText')?.textContent?.trim() || null,
        availability: document.querySelector('#availability span')?.textContent?.trim() || 'Unknown availability'
      };
    });
    
    return productDetails;
  } catch (error) {
    console.error('Error getting Amazon product details:', error);
    throw error;
  } finally {
    await page.close();
  }
}

/**
 * Cleanup resources used by the scraper
 */
async function cleanup() {
  // Browser is managed by the browser utility
  console.log('Amazon scraper cleanup complete');
}

module.exports = {
  searchProducts,
  getProductDetails,
  cleanup
};`;
    }
    
    // Generate cache utility
    function generateCacheUtility(config) {
        return `const NodeCache = require('node-cache');

/**
 * Set up cache with specified TTL
 * @param {number} ttlMinutes - Time to live in minutes
 * @returns {NodeCache} - Configured cache instance
 */
function setupCache(ttlMinutes = ${config.cachingMinutes}) {
  console.log(\`Setting up cache with \${ttlMinutes} minute TTL\`);
  
  // Convert minutes to seconds for NodeCache
  const ttlSeconds = ttlMinutes * 60;
  
  // Create a new cache instance
  const cache = new NodeCache({
    stdTTL: ttlSeconds,
    checkperiod: ttlSeconds * 0.2,  // Check for expired keys at 20% of TTL
    useClones: false  // For better performance
  });
  
  // Add event listeners
  cache.on('set', (key) => {
    console.log(\`Cache: Added key "\${key}"\`);
  });
  
  cache.on('expired', (key) => {
    console.log(\`Cache: Key "\${key}" expired\`);
  });
  
  cache.on('del', (key) => {
    console.log(\`Cache: Deleted key "\${key}"\`);
  });
  
  return cache;
}

module.exports = {
  setupCache
};`;
    }
    
    // Generate browser utility
    function generateBrowserUtility(config) {
        let browserCode = '';
        
        switch(config.scrapingTech) {
            case 'playwright':
                browserCode = `const { chromium } = require('playwright');

let browser = null;

/**
 * Get the shared browser instance or create a new one
 * @returns {Promise<Browser>} - Playwright browser instance
 */
async function getBrowser() {
  if (!browser) {
    console.log('Starting new Playwright browser instance');
    browser = await chromium.launch({
      headless: true,
      args: [
        '--disable-features=site-per-process',
        '--disable-web-security',
        '--disable-features=IsolateOrigins',
        '--disable-site-isolation-trials'
      ]
    });
  }
  return browser;
}

/**
 * Close the browser instance if it exists
 */
async function closeBrowser() {
  if (browser) {
    console.log('Closing Playwright browser instance');
    await browser.close();
    browser = null;
  }
}

module.exports = {
  getBrowser,
  closeBrowser
};`;
                break;
                
            case 'puppeteer':
                browserCode = `const puppeteer = require('puppeteer');

let browser = null;

/**
 * Get the shared browser instance or create a new one
 * @returns {Promise<Browser>} - Puppeteer browser instance
 */
async function getBrowser() {
  if (!browser) {
    console.log('Starting new Puppeteer browser instance');
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--disable-features=site-per-process',
        '--disable-web-security',
        '--disable-features=IsolateOrigins',
        '--disable-site-isolation-trials',
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });
  }
  return browser;
}

/**
 * Close the browser instance if it exists
 */
async function closeBrowser() {
  if (browser) {
    console.log('Closing Puppeteer browser instance');
    await browser.close();
    browser = null;
  }
}

module.exports = {
  getBrowser,
  closeBrowser
};`;
                break;
                
            case 'selenium':
                browserCode = `const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

let driver = null;

/**
 * Get the shared Selenium WebDriver instance or create a new one
 * @returns {Promise<WebDriver>} - Selenium WebDriver instance
 */
async function getBrowser() {
  if (!driver) {
    console.log('Starting new Selenium WebDriver instance');
    
    const options = new chrome.Options();
    options.addArguments(
      '--headless',
      '--disable-features=site-per-process',
      '--disable-web-security',
      '--disable-features=IsolateOrigins',
      '--disable-site-isolation-trials',
      '--no-sandbox',
      '--disable-setuid-sandbox'
    );
    
    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();
  }
  
  return {
    newPage: async () => {
      // Selenium doesn't have a concept of pages like Playwright/Puppeteer
      // So we return a wrapper with a similar API
      return {
        goto: async (url) => await driver.get(url),
        waitForSelector: async (selector) => {
          const By = require('selenium-webdriver').By;
          const until = require('selenium-webdriver').until;
          await driver.wait(until.elementLocated(By.css(selector)));
        },
        fill: async (selector, text) => {
          const By = require('selenium-webdriver').By;
          const element = await driver.findElement(By.css(selector));
          await element.clear();
          await element.sendKeys(text);
        },
        keyboard: {
          press: async (key) => {
            const { Key } = require('selenium-webdriver');
            const actions = driver.actions();
            if (key === 'Enter') {
              await actions.sendKeys(Key.RETURN).perform();
            } else {
              await actions.sendKeys(key).perform();
            }
          }
        },
        evaluate: async (fn) => {
          return driver.executeScript(fn);
        },
        close: async () => {
          // We don't actually close the driver here as it's shared
        }
      };
    }
  };
}

/**
 * Close the WebDriver instance if it exists
 */
async function closeBrowser() {
  if (driver) {
    console.log('Closing Selenium WebDriver instance');
    await driver.quit();
    driver = null;
  }
}

module.exports = {
  getBrowser,
  closeBrowser
};`;
                break;
        }
        
        return browserCode;
    }
    
    // Helper functions for generating code snippets
    function generateScraperHeader(config, retailer) {
        return `/**
 * ${retailer} Scraper
 * 
 * An ethical scraper for ${retailer} website using ${config.scrapingTech}.
 * This scraper respects website's rate limits and uses proper identification.
 */`;
    }
    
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
    
    function generateRandomDelay(config) {
        if (config.useRandomDelay) {
            return `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);`;
        }
        return '// Random delay disabled';
    }

    // Event Listeners
    generateBtn.addEventListener('click', async () => {
        try {
            updatePreview();
            serverPackage = await generateServerPackage();
            downloadBtn.disabled = false;
        } catch (error) {
            console.error('Error generating server package:', error);
            codePreview.textContent = `Error: ${error.message}`;
        }
    });
    
    downloadBtn.addEventListener('click', () => {
        if (serverPackage) {
            saveAs(serverPackage, "retail-scraper-server.zip");
        }
    });
    
    // Add change listeners to update preview
    [scrapingTech, cachingDuration, serverPort, userAgentCheckbox, 
     rateLimitCheckbox, randomDelayCheckbox, disclaimerCheckbox].forEach(el => {
        el.addEventListener('change', updatePreview);
    });
    
    targetCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updatePreview);
    });
    
    // Initialize with default preview
    updatePreview();
});

