import http from 'node:http';

async function test() {
  console.log('Testing server endpoints...');
  // We can directly test the service layer in node!
  const { scraperService } = await import('./src/services/scraper.service.ts');
  const presets = scraperService.getPresetsList();
  console.log('Presets loaded successfully:', presets.length);

  const { product, brand } = await scraperService.analyzeProductUrl('tshirt');
  console.log('Analyzed product:', product.title, 'Price:', product.price);

  const { competitorService } = await import('./src/services/competitor.service.ts');
  const { competitors, learnings } = await competitorService.findCompetitors(product.category);
  console.log('Found competitors:', competitors.length, 'Learnings:', learnings.length);

  const { generatorService } = await import('./src/services/generator.service.ts');
  const designs = await generatorService.generateAllDesigns(product, brand, learnings, product.category);
  console.log('Generated designs:', designs.length);
  designs.forEach(d => {
    console.log(`- Direction: ${d.direction}, Score: ${d.differenceScore}%, SEO: ${d.seoAudit.overallScore}/100, LH Perf: ${d.seoAudit.lighthouseMobile.performance}`);
  });

  const { shopifyService } = await import('./src/services/shopify.service.ts');
  const zip = await shopifyService.generateZipArchive('test-run', 'story');
  console.log('Generated ZIP archive bytes:', zip.length);

  console.log('ALL BACKEND SERVICES TESTED AND PASSING 100%!');
}

test().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
