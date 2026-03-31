#!/usr/bin/env node
/**
 * BOLI Winner Scraper
 * 
 * Step 1: Scrape all category pages from bestoflongisland.com to build category index
 * Step 2: Scrape each subcategory page to extract 2026 winner data
 * 
 * Output: data/boli-categories.json + data/boli-winners-raw.json
 */

import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '..', 'data');

// Rate limiting
const DELAY_MS = 1500;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Top-level category pages from bestoflongisland.com/winners/
const CATEGORY_URLS = [
  { category: 'Arts & Entertainment', url: 'https://www.bestoflongisland.com/winners/arts-entertainment-winners/' },
  { category: 'Automotive', url: 'https://www.bestoflongisland.com/winners/automotive-winners/' },
  { category: 'Bars & Nightlife', url: 'https://www.bestoflongisland.com/winners/bars-nightlife-winners/' },
  { category: 'Education', url: 'https://www.bestoflongisland.com/winners/education-winners/' },
  { category: 'Fashion & Clothing', url: 'https://www.bestoflongisland.com/winners/fashion-clothing-winners/' },
  { category: 'Food', url: 'https://www.bestoflongisland.com/winners/food-winners/' },
  { category: 'Health, Wellness & Beauty', url: 'https://www.bestoflongisland.com/winners/health-wellness-winners/' },
  { category: 'Home & Garden', url: 'https://www.bestoflongisland.com/winners/home-garden-winners/' },
  { category: 'Pets', url: 'https://www.bestoflongisland.com/winners/pets-3/' },
  { category: 'Restaurants', url: 'https://www.bestoflongisland.com/winners/restaurants/' },
  { category: 'Services', url: 'https://www.bestoflongisland.com/winners/services-3/' },
  { category: 'Shopping', url: 'https://www.bestoflongisland.com/winners/shopping-3/' },
  { category: 'Sports & Activities', url: 'https://www.bestoflongisland.com/winners/sports-activities/' },
  { category: 'Weddings', url: 'https://www.bestoflongisland.com/winners/winners-weddings/' },
];

/**
 * Fetch HTML from a URL with retry
 */
async function fetchHTML(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      console.error(`  Attempt ${i + 1} failed for ${url}: ${err.message}`);
      if (i < retries - 1) await sleep(2000);
    }
  }
  return null;
}

/**
 * Step 1: Extract subcategory links from a category page
 */
function extractSubcategoryLinks(html, categoryUrl) {
  const links = [];
  // Match all <a> tags with href pointing to bestoflongisland.com/best-*
  const regex = /href="(https?:\/\/www\.bestoflongisland\.com\/best-[^"]+)"/gi;
  let match;
  const seen = new Set();
  
  while ((match = regex.exec(html)) !== null) {
    const url = match[1].replace(/\/$/, '') + '/';
    // Skip if it's the category page itself or a duplicate
    if (url === categoryUrl || seen.has(url)) continue;
    // Skip non-winner links (nominations, voting, etc.)
    if (url.includes('/nominations') || url.includes('/voting')) continue;
    seen.add(url);
    
    // Extract subcategory name from URL
    // e.g., /best-italian-restaurant-long-island/ → Best Italian Restaurant
    const slug = url.split('/').filter(Boolean).pop();
    const subcategory = slug
      .replace(/-long-island$/, '')
      .replace(/-on-long-island$/, '')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
    
    links.push({ url, subcategory });
  }
  
  return links;
}

/**
 * Step 2: Extract 2026 winner data from a subcategory page
 */
function extractWinner(html, subcategoryUrl, category, subcategory) {
  // Find the 2026 winner section
  // Pattern: "2026: Long Islanders Voted [NAME] Best..."
  // or "2026: Long Island Voted [NAME] Best..."
  const winnerPatterns = [
    /2026:\s*Long\s+Island(?:ers)?\s+Voted\s+(.+?)\s+Best/i,
    /2026[^<]*?Voted\s+(.+?)\s+Best/i,
  ];
  
  let winnerName = null;
  for (const pattern of winnerPatterns) {
    const match = html.match(pattern);
    if (match) {
      winnerName = match[1].trim()
        .replace(/&amp;/g, '&')
        .replace(/&#8217;/g, "'")
        .replace(/&#8211;/g, '–')
        .replace(/&#8212;/g, '—')
        .replace(/&#8216;/g, "'")
        .replace(/&#8220;/g, '"')
        .replace(/&#8221;/g, '"')
        .replace(/<[^>]+>/g, ''); // Strip any remaining HTML tags
      break;
    }
  }
  
  if (!winnerName) return null;
  
  // Extract the content block after the 2026 header
  // Look for the section between "2026:" and "2025:" (or end)
  const sectionPattern = /2026[^]*?Voted[^]*?Best[^]*?!(.*?)(?:(?:##|<h2|2025:)|$)/is;
  const sectionMatch = html.match(sectionPattern);
  const section = sectionMatch ? sectionMatch[1] : '';
  
  // Extract phone number
  const phonePattern = /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
  const phoneMatch = section.match(phonePattern);
  const phone = phoneMatch ? phoneMatch[0].trim() : null;
  
  // Extract website URL from the section
  const websitePattern = /href="(https?:\/\/(?!www\.bestoflongisland)[^"]+)"/i;
  const websiteMatch = section.match(websitePattern);
  let website = websiteMatch ? websiteMatch[1].trim() : null;
  
  // Also try to find website from the displayed text (domain.com pattern)
  if (!website) {
    const domainPattern = /(?:–|—|-)\s*([\w.-]+\.(?:com|net|org|co|io|biz|us))/i;
    const domainMatch = section.match(domainPattern);
    if (domainMatch) {
      website = `https://${domainMatch[1]}`;
    }
  }
  
  // Extract address - typically appears right after the business name
  // Pattern: [number] [street], [city/town]
  const addressPattern = /(\d+\s+[\w\s.']+(?:Road|Street|Avenue|Ave|Blvd|Boulevard|Drive|Dr|Lane|Ln|Place|Pl|Way|Court|Ct|Turnpike|Tpke|Highway|Hwy|Pkwy|Parkway|Route|Rt)\.?\s*(?:#?\d+)?[,\s]+[\w\s]+)/i;
  const addressMatch = section.match(addressPattern);
  let address = addressMatch ? addressMatch[1].trim().replace(/\s+/g, ' ') : null;
  
  // Clean up address — remove trailing phone if captured
  if (address && phone) {
    address = address.replace(phonePattern, '').trim().replace(/[,\s]+$/, '');
  }
  
  // Extract the narrative/description paragraph
  // It's usually the bulk text after the business details line
  let narrative = null;
  // Strip HTML tags for narrative extraction
  const plainSection = section
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  
  // The narrative is usually a longer paragraph (100+ chars)
  const sentences = plainSection.split(/(?<=[.!?])\s+/);
  const longParts = sentences.filter(s => s.length > 80);
  if (longParts.length > 0) {
    narrative = longParts.join(' ').trim();
    // Cap at 1000 chars
    if (narrative.length > 1000) narrative = narrative.substring(0, 1000) + '...';
  }
  
  return {
    name: winnerName,
    address,
    phone,
    website,
    boli_category: category,
    boli_subcategory: subcategory,
    boli_year: 2026,
    narrative,
    source_url: subcategoryUrl,
    scraped_at: new Date().toISOString(),
  };
}

/**
 * Main execution
 */
async function main() {
  console.log('=== BOLI Winner Scraper ===\n');
  mkdirSync(DATA_DIR, { recursive: true });
  
  // ── Step 1: Build Category Index ──
  console.log('Step 1: Building category index...\n');
  const categoryIndex = [];
  
  for (const { category, url } of CATEGORY_URLS) {
    console.log(`  📂 ${category}`);
    const html = await fetchHTML(url);
    if (!html) {
      console.log(`    ❌ Failed to fetch`);
      continue;
    }
    
    const subcategories = extractSubcategoryLinks(html, url);
    console.log(`    Found ${subcategories.length} subcategories`);
    categoryIndex.push({ category, url, subcategories });
    await sleep(DELAY_MS);
  }
  
  // Save category index
  const categoryFile = join(DATA_DIR, 'boli-categories.json');
  writeFileSync(categoryFile, JSON.stringify(categoryIndex, null, 2));
  
  const totalSubcategories = categoryIndex.reduce((sum, c) => sum + c.subcategories.length, 0);
  console.log(`\n✅ Category index saved: ${categoryIndex.length} categories, ${totalSubcategories} subcategories\n`);
  
  // ── Step 2: Scrape Winners ──
  console.log('Step 2: Scraping winner pages...\n');
  const winners = [];
  const errors = [];
  let processed = 0;
  
  for (const cat of categoryIndex) {
    console.log(`\n📂 ${cat.category} (${cat.subcategories.length} subcategories)`);
    
    for (const sub of cat.subcategories) {
      processed++;
      process.stdout.write(`  [${processed}/${totalSubcategories}] ${sub.subcategory}... `);
      
      const html = await fetchHTML(sub.url);
      if (!html) {
        console.log('❌ fetch failed');
        errors.push({ url: sub.url, error: 'fetch_failed' });
        continue;
      }
      
      const winner = extractWinner(html, sub.url, cat.category, sub.subcategory);
      if (winner) {
        winners.push(winner);
        console.log(`✅ ${winner.name}`);
      } else {
        console.log('⚠️  no 2026 winner found');
        errors.push({ url: sub.url, subcategory: sub.subcategory, error: 'no_2026_winner' });
      }
      
      await sleep(DELAY_MS);
    }
  }
  
  // Deduplicate by business name (same business can win multiple categories)
  const seen = new Map();
  const deduped = [];
  for (const w of winners) {
    const key = w.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(key)) {
      // Merge categories
      const existing = seen.get(key);
      if (!existing.boli_subcategory.includes(w.boli_subcategory)) {
        existing.boli_subcategory += ` | ${w.boli_subcategory}`;
      }
      if (!existing.boli_category.includes(w.boli_category)) {
        existing.boli_category += ` | ${w.boli_category}`;
      }
    } else {
      seen.set(key, w);
      deduped.push(w);
    }
  }
  
  // Save results
  const winnersFile = join(DATA_DIR, 'boli-winners-raw.json');
  writeFileSync(winnersFile, JSON.stringify(deduped, null, 2));
  
  const errorsFile = join(DATA_DIR, 'boli-scrape-errors.json');
  writeFileSync(errorsFile, JSON.stringify(errors, null, 2));
  
  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ DONE`);
  console.log(`   Winners found: ${winners.length} raw, ${deduped.length} deduplicated`);
  console.log(`   Errors: ${errors.length}`);
  console.log(`   Output: ${winnersFile}`);
  console.log(`   Errors: ${errorsFile}`);
  
  // Summary stats
  const withWebsite = deduped.filter(w => w.website).length;
  const withPhone = deduped.filter(w => w.phone).length;
  const withAddress = deduped.filter(w => w.address).length;
  console.log(`\n📊 Data Quality:`);
  console.log(`   With website: ${withWebsite}/${deduped.length} (${Math.round(withWebsite/deduped.length*100)}%)`);
  console.log(`   With phone:   ${withPhone}/${deduped.length} (${Math.round(withPhone/deduped.length*100)}%)`);
  console.log(`   With address: ${withAddress}/${deduped.length} (${Math.round(withAddress/deduped.length*100)}%)`);
  
  // Category distribution
  const catCount = {};
  for (const w of deduped) {
    const primary = w.boli_category.split(' | ')[0];
    catCount[primary] = (catCount[primary] || 0) + 1;
  }
  console.log(`\n📂 Category Distribution:`);
  for (const [cat, count] of Object.entries(catCount).sort((a, b) => b[1] - a[1])) {
    console.log(`   ${cat}: ${count}`);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
