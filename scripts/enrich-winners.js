#!/usr/bin/env node
/**
 * BOLI Winner Enrichment Script
 * 
 * Reads boli-winners-raw.json and enriches each business by:
 * 1. Scraping their website for metadata (SSL, mobile, CMS, social links, meta tags)
 * 2. Computing a basic digital health score
 * 
 * Output: data/boli-winners-enriched.json
 */

import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '..', 'data');

const DELAY_MS = 1000;
const TIMEOUT_MS = 8000;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(url, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * Enrich a single business by scraping its website
 */
async function enrichBusiness(business) {
  const enrichment = {
    website_scraped: false,
    website_reachable: false,
    website_ssl: false,
    website_mobile_responsive: false,
    website_has_online_ordering: false,
    website_has_email_capture: false,
    website_cms_platform: null,
    website_meta_title: null,
    website_meta_description: null,
    website_social_links: [],
    website_has_schema_markup: false,
    website_last_updated_signal: null,
    digital_health_score: null,
    enrichment_errors: [],
  };

  if (!business.website) {
    enrichment.enrichment_errors.push('no_website');
    return enrichment;
  }

  let url = business.website;
  // Normalize URL
  if (!url.startsWith('http')) url = `https://${url}`;
  url = url.replace(/\/$/, '');

  try {
    const res = await fetchWithTimeout(url);
    enrichment.website_reachable = true;
    enrichment.website_ssl = res.url.startsWith('https://');
    
    const html = await res.text();
    enrichment.website_scraped = true;

    // Meta title
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is);
    if (titleMatch) {
      enrichment.website_meta_title = titleMatch[1]
        .replace(/&amp;/g, '&').replace(/&#8217;/g, "'")
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .trim().substring(0, 200);
    }

    // Meta description
    const descMatch = html.match(/<meta\s+(?:name|property)="(?:description|og:description)"[^>]*content="([^"]*)"[^>]*>/i)
      || html.match(/<meta\s+content="([^"]*)"[^>]*(?:name|property)="(?:description|og:description)"[^>]*>/i);
    if (descMatch) {
      enrichment.website_meta_description = descMatch[1]
        .replace(/&amp;/g, '&').replace(/&#8217;/g, "'")
        .trim().substring(0, 300);
    }

    // Mobile responsive (viewport meta tag)
    enrichment.website_mobile_responsive = /name="viewport"/i.test(html);

    // CMS detection
    if (/wp-content|wp-includes/i.test(html)) {
      enrichment.website_cms_platform = 'WordPress';
    } else if (/Squarespace/i.test(html)) {
      enrichment.website_cms_platform = 'Squarespace';
    } else if (/Shopify/i.test(html)) {
      enrichment.website_cms_platform = 'Shopify';
    } else if (/Wix\.com/i.test(html)) {
      enrichment.website_cms_platform = 'Wix';
    } else if (/Weebly/i.test(html)) {
      enrichment.website_cms_platform = 'Weebly';
    } else if (/godaddy/i.test(html)) {
      enrichment.website_cms_platform = 'GoDaddy';
    } else if (/webflow/i.test(html)) {
      enrichment.website_cms_platform = 'Webflow';
    } else if (/ghost/i.test(html) && /ghost-/i.test(html)) {
      enrichment.website_cms_platform = 'Ghost';
    } else {
      // Check meta generator
      const genMatch = html.match(/<meta\s+name="generator"\s+content="([^"]*)"[^>]*>/i);
      if (genMatch) enrichment.website_cms_platform = genMatch[1].trim().substring(0, 50);
    }

    // Social links
    const socialPatterns = [
      { platform: 'facebook', pattern: /href="(https?:\/\/(?:www\.)?facebook\.com\/[^"]+)"/i },
      { platform: 'instagram', pattern: /href="(https?:\/\/(?:www\.)?instagram\.com\/[^"]+)"/i },
      { platform: 'twitter', pattern: /href="(https?:\/\/(?:www\.)?(?:twitter|x)\.com\/[^"]+)"/i },
      { platform: 'linkedin', pattern: /href="(https?:\/\/(?:www\.)?linkedin\.com\/[^"]+)"/i },
      { platform: 'youtube', pattern: /href="(https?:\/\/(?:www\.)?youtube\.com\/[^"]+)"/i },
      { platform: 'tiktok', pattern: /href="(https?:\/\/(?:www\.)?tiktok\.com\/[^"]+)"/i },
      { platform: 'yelp', pattern: /href="(https?:\/\/(?:www\.)?yelp\.com\/[^"]+)"/i },
    ];
    for (const { platform, pattern } of socialPatterns) {
      const match = html.match(pattern);
      if (match) {
        enrichment.website_social_links.push({ platform, url: match[1] });
      }
    }

    // Online ordering/booking detection
    const orderingPatterns = [
      /doordash|grubhub|ubereats|seamless|postmates|caviar/i,
      /order\s*online|book\s*now|schedule\s*appointment|reserve|book\s*a\s*table/i,
      /opentable|resy|yelp.*reservation|toast.*order|chownow|slice/i,
      /square.*appointments|calendly|acuity/i,
      /shopify.*cart|add.to.cart|buy.now/i,
    ];
    enrichment.website_has_online_ordering = orderingPatterns.some(p => p.test(html));

    // Email capture
    const emailCapturePatterns = [
      /type="email"/i,
      /newsletter|subscribe|sign\s*up|mailing\s*list|email\s*list/i,
      /mailchimp|constant\s*contact|klaviyo|sendinblue|convertkit/i,
    ];
    enrichment.website_has_email_capture = emailCapturePatterns.some(p => p.test(html));

    // Schema markup
    enrichment.website_has_schema_markup = /application\/ld\+json/i.test(html) 
      || /itemtype="http.*schema\.org/i.test(html);

    // Last updated signal (copyright year)
    const yearMatch = html.match(/©\s*(\d{4})|copyright\s*(\d{4})/i);
    if (yearMatch) {
      enrichment.website_last_updated_signal = yearMatch[1] || yearMatch[2];
    }

    // ── Compute digital health score (0-100) ──
    let score = 0;
    const maxScore = 100;
    
    // SSL (15 points)
    if (enrichment.website_ssl) score += 15;
    
    // Mobile responsive (15 points)
    if (enrichment.website_mobile_responsive) score += 15;
    
    // Meta title exists (10 points)
    if (enrichment.website_meta_title) score += 10;
    
    // Meta description exists (10 points)
    if (enrichment.website_meta_description) score += 10;
    
    // Social presence (up to 15 points, 3 per platform, max 5)
    score += Math.min(enrichment.website_social_links.length * 3, 15);
    
    // Online ordering/booking (10 points)
    if (enrichment.website_has_online_ordering) score += 10;
    
    // Email capture (10 points)
    if (enrichment.website_has_email_capture) score += 10;
    
    // Schema markup (5 points)
    if (enrichment.website_has_schema_markup) score += 5;
    
    // Recent copyright (5 points — 2025 or 2026)
    if (enrichment.website_last_updated_signal) {
      const year = parseInt(enrichment.website_last_updated_signal);
      if (year >= 2025) score += 5;
      else if (year >= 2023) score += 2;
    }
    
    // CMS detected (5 points — having any CMS is a positive signal)
    if (enrichment.website_cms_platform) score += 5;
    
    enrichment.digital_health_score = Math.min(score, maxScore);

  } catch (err) {
    if (err.name === 'AbortError') {
      enrichment.enrichment_errors.push('timeout');
    } else {
      enrichment.enrichment_errors.push(err.message?.substring(0, 100) || 'unknown_error');
    }
  }

  return enrichment;
}

/**
 * Main
 */
async function main() {
  console.log('=== BOLI Winner Enrichment ===\n');
  
  const rawFile = join(DATA_DIR, 'boli-winners-raw.json');
  const winners = JSON.parse(readFileSync(rawFile, 'utf-8'));
  console.log(`Loaded ${winners.length} businesses from boli-winners-raw.json\n`);
  
  const enriched = [];
  let scraped = 0, failed = 0, skipped = 0;
  
  for (let i = 0; i < winners.length; i++) {
    const biz = winners[i];
    const idx = `[${i + 1}/${winners.length}]`;
    
    if (!biz.website) {
      process.stdout.write(`${idx} ${biz.name} — no website, skipping\n`);
      enriched.push({ ...biz, enrichment: { website_scraped: false, enrichment_errors: ['no_website'], digital_health_score: 0 } });
      skipped++;
      continue;
    }
    
    process.stdout.write(`${idx} ${biz.name}... `);
    
    const enrichment = await enrichBusiness(biz);
    enriched.push({ ...biz, enrichment });
    
    if (enrichment.website_scraped) {
      scraped++;
      console.log(`✅ score=${enrichment.digital_health_score} cms=${enrichment.website_cms_platform || 'unknown'} social=${enrichment.website_social_links.length}`);
    } else {
      failed++;
      console.log(`❌ ${enrichment.enrichment_errors.join(', ')}`);
    }
    
    await sleep(DELAY_MS);
  }
  
  // Save enriched data
  const enrichedFile = join(DATA_DIR, 'boli-winners-enriched.json');
  writeFileSync(enrichedFile, JSON.stringify(enriched, null, 2));
  
  // ── Summary Stats ──
  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ ENRICHMENT COMPLETE`);
  console.log(`   Total: ${winners.length}`);
  console.log(`   Scraped: ${scraped}`);
  console.log(`   Failed: ${failed}`);
  console.log(`   Skipped (no website): ${skipped}`);
  console.log(`   Output: ${enrichedFile}`);
  
  // Digital health distribution
  const scores = enriched
    .map(b => b.enrichment?.digital_health_score)
    .filter(s => s !== null && s !== undefined && s > 0);
  
  if (scores.length > 0) {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const sorted = [...scores].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const high = scores.filter(s => s >= 70).length;
    const mid = scores.filter(s => s >= 40 && s < 70).length;
    const low = scores.filter(s => s < 40).length;
    
    console.log(`\n📊 Digital Health Distribution:`);
    console.log(`   Average: ${avg}/100`);
    console.log(`   Median: ${median}/100`);
    console.log(`   High (70+): ${high} (${Math.round(high/scores.length*100)}%)`);
    console.log(`   Medium (40-69): ${mid} (${Math.round(mid/scores.length*100)}%)`);
    console.log(`   Low (<40): ${low} (${Math.round(low/scores.length*100)}%)`);
  }
  
  // CMS distribution
  const cmsCounts = {};
  for (const b of enriched) {
    const cms = b.enrichment?.website_cms_platform || 'Unknown/Custom';
    cmsCounts[cms] = (cmsCounts[cms] || 0) + 1;
  }
  console.log(`\n🛠️  CMS Distribution:`);
  for (const [cms, count] of Object.entries(cmsCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)) {
    console.log(`   ${cms}: ${count}`);
  }
  
  // Social presence
  const socialCounts = {};
  for (const b of enriched) {
    for (const s of (b.enrichment?.website_social_links || [])) {
      socialCounts[s.platform] = (socialCounts[s.platform] || 0) + 1;
    }
  }
  console.log(`\n📱 Social Presence:`);
  for (const [platform, count] of Object.entries(socialCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`   ${platform}: ${count} businesses (${Math.round(count/winners.length*100)}%)`);
  }
  
  // Feature adoption
  const withOrdering = enriched.filter(b => b.enrichment?.website_has_online_ordering).length;
  const withEmail = enriched.filter(b => b.enrichment?.website_has_email_capture).length;
  const withSchema = enriched.filter(b => b.enrichment?.website_has_schema_markup).length;
  const withMobile = enriched.filter(b => b.enrichment?.website_mobile_responsive).length;
  const withSSL = enriched.filter(b => b.enrichment?.website_ssl).length;
  
  console.log(`\n🔧 Feature Adoption:`);
  console.log(`   SSL: ${withSSL} (${Math.round(withSSL/winners.length*100)}%)`);
  console.log(`   Mobile responsive: ${withMobile} (${Math.round(withMobile/winners.length*100)}%)`);
  console.log(`   Online ordering/booking: ${withOrdering} (${Math.round(withOrdering/winners.length*100)}%)`);
  console.log(`   Email capture: ${withEmail} (${Math.round(withEmail/winners.length*100)}%)`);
  console.log(`   Schema markup: ${withSchema} (${Math.round(withSchema/winners.length*100)}%)`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
