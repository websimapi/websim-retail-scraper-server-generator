// Utility code generator module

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

function generateBrowserUtility(config) {
    switch(config.scrapingTech) {
        case 'playwright':
            return generatePlaywrightBrowser(config);
        case 'puppeteer':
            return generatePuppeteerBrowser(config);
        case 'selenium':
            return generateSeleniumBrowser(config);
        default:
            return '// Unsupported browser automation technology';
    }
}

function generatePlaywrightBrowser(config) {
    return `const { chromium } = require('playwright');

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
}

function generatePuppeteerBrowser(config) {
    return `const puppeteer = require('puppeteer');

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
}

function generateSeleniumBrowser(config) {
    return `const { Builder } = require('selenium-webdriver');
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
}

module.exports = {
    generateCacheUtility,
    generateBrowserUtility
};