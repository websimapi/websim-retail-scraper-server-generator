/**
 * Package.json generator
 */

/**
 * Generate package.json content
 * @param {Object} config - Configuration options
 * @returns {string} - Generated package.json content
 */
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
        "type": "commonjs",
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

module.exports = { generatePackageJson };