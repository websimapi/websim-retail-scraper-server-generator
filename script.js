document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const codePreview = document.getElementById('codePreview');
    
    // Form Elements
    const targetCheckboxes = document.querySelectorAll('input[name="targets"]');
    const scrapingTech = document.getElementById('scrapingTech');
    const cachingDuration = document.getElementById('caching');
    const serverPort = document.getElementById('port');
    const userAgentCheckbox = document.getElementById('userAgent');
    const rateLimitCheckbox = document.getElementById('rateLimit');
    const randomDelayCheckbox = document.getElementById('randomDelay');
    const disclaimerCheckbox = document.getElementById('disclaimer');
    
    let serverPackage = null;

    // Import utilities
    import('./js/utils.js').then(module => {
        const { generateServerCodePreview } = module;
        
        // Get configuration from form inputs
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
        
        // Update code preview based on current configuration
        function updatePreview() {
            const config = getConfiguration();
            const preview = generateServerCodePreview(config);
            codePreview.textContent = preview;
        }

        // Event Handlers
        generateBtn.addEventListener('click', async () => {
            try {
                updatePreview();
                // Import the generator function dynamically to avoid loading all the code until needed
                const { generateServerPackage } = await import('./js/codeGenerator.js');
                serverPackage = await generateServerPackage(getConfiguration());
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
        
        // Update preview when configurations change
        const formElements = [
            scrapingTech, cachingDuration, serverPort, 
            userAgentCheckbox, rateLimitCheckbox, 
            randomDelayCheckbox, disclaimerCheckbox
        ];
        
        formElements.forEach(el => el.addEventListener('change', updatePreview));
        targetCheckboxes.forEach(cb => cb.addEventListener('change', updatePreview));
        
        // Initialize with default preview
        updatePreview();
    }).catch(error => {
        console.error('Error loading utils module:', error);
    });
});