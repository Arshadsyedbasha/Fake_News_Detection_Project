// Minimal news service shim used by newsletter job
// Ideally replace with real service that fetches news articles
async function getLatestItems({ limit = 10 } = {}) {
  // Return mock items for now
  const items = [];
  for (let i = 1; i <= limit; i++) {
    items.push({ title: `News item #${i}`, url: `https://example.com/news/${i}`, description: `Summary for item ${i}` });
  }
  return items;
}

module.exports = { getLatestItems };
