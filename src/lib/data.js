/**
 * BOLI Data Utility
 * Loads enriched business data and provides helper functions
 */
import enrichedData from '../../data/boli-winners-enriched.json';

export const businesses = enrichedData;

// Aggregate stats
export function getStats() {
  const total = businesses.length;
  const withWebsite = businesses.filter(b => b.website).length;
  const withPhone = businesses.filter(b => b.phone).length;
  
  const scores = businesses
    .map(b => b.enrichment?.digital_health_score)
    .filter(s => s != null && s > 0);
  
  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;
  
  const highHealth = scores.filter(s => s >= 70).length;
  const medHealth = scores.filter(s => s >= 40 && s < 70).length;
  const lowHealth = scores.filter(s => s < 40).length;
  
  // Category counts
  const categories = {};
  businesses.forEach(b => {
    const cat = b.boli_category.split(' | ')[0];
    categories[cat] = (categories[cat] || 0) + 1;
  });
  
  // CMS distribution
  const cms = {};
  businesses.forEach(b => {
    const platform = b.enrichment?.website_cms_platform || 'Unknown';
    cms[platform] = (cms[platform] || 0) + 1;
  });
  
  // Social counts
  const social = {};
  businesses.forEach(b => {
    (b.enrichment?.website_social_links || []).forEach(s => {
      social[s.platform] = (social[s.platform] || 0) + 1;
    });
  });
  
  // Feature adoption
  const withSSL = businesses.filter(b => b.enrichment?.website_ssl).length;
  const withMobile = businesses.filter(b => b.enrichment?.website_mobile_responsive).length;
  const withOrdering = businesses.filter(b => b.enrichment?.website_has_online_ordering).length;
  const withEmail = businesses.filter(b => b.enrichment?.website_has_email_capture).length;
  const withSchema = businesses.filter(b => b.enrichment?.website_has_schema_markup).length;
  
  return {
    total,
    withWebsite,
    withPhone,
    avgScore,
    highHealth,
    medHealth,
    lowHealth,
    categories,
    cms,
    social,
    features: { withSSL, withMobile, withOrdering, withEmail, withSchema },
  };
}

// Get unique categories
export function getCategories() {
  const cats = new Set();
  businesses.forEach(b => {
    b.boli_category.split(' | ').forEach(c => cats.add(c));
  });
  return [...cats].sort();
}

// Search businesses
export function searchBusinesses(query, category = null) {
  let results = businesses;
  
  if (category) {
    results = results.filter(b => b.boli_category.includes(category));
  }
  
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(b =>
      b.name.toLowerCase().includes(q) ||
      (b.boli_subcategory || '').toLowerCase().includes(q) ||
      (b.address || '').toLowerCase().includes(q) ||
      (b.boli_category || '').toLowerCase().includes(q)
    );
  }
  
  return results;
}

// Get a single business by name slug
export function getBusinessBySlug(slug) {
  return businesses.find(b =>
    b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === slug
  );
}

// Score tier label
export function getScoreTier(score) {
  if (score >= 80) return { label: 'Excellent', color: 'emerald' };
  if (score >= 60) return { label: 'Good', color: 'blue' };
  if (score >= 40) return { label: 'Fair', color: 'amber' };
  return { label: 'Needs Work', color: 'zinc' };
}
