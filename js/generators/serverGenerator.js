// Server.js generator module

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

${generateServerMiddleware(config)}
${generateServerRoutes(config)}
${generateServerStartup()}`;
}

function generateServerMiddleware(config) {
    return `
// Rate limiting middleware
${config.useRateLimit ? `
const rateLimit = (req, res, next) => {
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
});` : '// Disclaimer disabled'}`;
}

function generateServerRoutes(config) {
    return config.targets.map(target => `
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
});`).join('\n');
}

function generateServerStartup() {
    return `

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
        ${config.targets.map(target => `${target}Scraper.cleanup()`).join(',\n        ')}
    ]);
    process.exit(0);
});`;
}

module.exports = {
    generateServerJs
};