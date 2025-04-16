/**
 * Functions for generating retail website scrapers
 */
const { generateScraperHeader, generateUserAgentSetup } = require('./utils.js');

// Generate the appropriate scraper code based on the target
function generateScraperFile(target, config) {
    switch(target) {
        case 'heb':
            return generateHebScraperCode(config);
        case 'walmart':
            return generateWalmartScraperCode(config);
        case 'amazon':
            return generateAmazonScraperCode(config);
        default:
            return `// Scraper for ${target} not implemented`;
    }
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay1 = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay1}ms\`);
    await page.waitForTimeout(randomDelay1);` : '// Random delay disabled'}
    
    // Wait for search input and enter query
    await page.waitForSelector('input[placeholder="Search"]');
    await page.fill('input[placeholder="Search"]', query);
    await page.keyboard.press('Enter');
    
    // Wait for product grid to appear
    await page.waitForSelector('.product-grid');
    
    ${config.useRandomDelay ? `// Add another random delay
    const randomDelay2 = Math.floor(Math.random() * 2000) + 1000;
    console.log(\`Adding random delay of \${randomDelay2}ms\`);
    await page.waitForTimeout(randomDelay2);` : '// Random delay disabled'}
    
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);` : '// Random delay disabled'}
    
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);` : '// Random delay disabled'}
    
    // Wait for search input and enter query
    await page.waitForSelector('#global-search-input');
    await page.fill('#global-search-input', query);
    await page.keyboard.press('Enter');
    
    // Wait for product grid to appear
    await page.waitForSelector('[data-stack-index="0"]');
    
    ${config.useRandomDelay ? `// Add another random delay
    const randomDelay2 = Math.floor(Math.random() * 2000) + 1000;
    console.log(\`Adding random delay of \${randomDelay2}ms\`);
    await page.waitForTimeout(randomDelay2);` : '// Random delay disabled'}
    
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);` : '// Random delay disabled'}
    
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);` : '// Random delay disabled'}
    
    // Wait for search input and enter query
    await page.waitForSelector('#twotabsearchtextbox');
    await page.fill('#twotabsearchtextbox', query);
    await page.keyboard.press('Enter');
    
    // Wait for search results to appear
    await page.waitForSelector('[data-component-type="s-search-result"]');
    
    ${config.useRandomDelay ? `// Add another random delay
    const randomDelay2 = Math.floor(Math.random() * 2000) + 1000;
    console.log(\`Adding random delay of \${randomDelay2}ms\`);
    await page.waitForTimeout(randomDelay2);` : '// Random delay disabled'}
    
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
    
    ${config.useRandomDelay ? `// Add random delay to mimic human behavior
    const randomDelay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
    console.log(\`Adding random delay of \${randomDelay}ms\`);
    await page.waitForTimeout(randomDelay);` : '// Random delay disabled'}
    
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

module.exports = { generateScraperFile };