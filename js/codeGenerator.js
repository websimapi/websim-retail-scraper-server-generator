/**
 * Main code generator coordinator
 * Delegates to specialized generator modules
 */

// Import specialized generators
import { generatePackageJson } from './generators/packageGenerator.js';
import { generateServerJs } from './generators/serverGenerator.js';
import { generateReadme } from './generators/readmeGenerator.js';
import { generateCacheUtility, generateBrowserUtility } from './generators/utilityGenerators.js';
import { generateScraperFile } from './scraperGenerators.js';

/**
 * Main function to generate the server package
 */
async function generateServerPackage(config) {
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
    const utilsDir = zip.folder("utils");
    utilsDir.file("cache.js", generateCacheUtility(config));
    utilsDir.file("browser.js", generateBrowserUtility(config));
    
    return await zip.generateAsync({type: "blob"});
}

// Export needed functions
export { generateServerPackage };