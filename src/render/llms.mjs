// llms.txt (https://llmstxt.org): a short Markdown map of the site for AI answer engines.
// Built from the same data as the pages: the studio, its shown products, listed apps and
// the policy and support links. Unlisted apps are left out, as on the home page.

/**
 * @param {{ site: object, apps: object[], products?: object[] }} opts
 * @returns {string}
 */
export function renderLlms({ site, apps, products = [] }) {
  const base = site.baseUrl;
  const shown = products.filter((p) => p.listed);
  const listed = apps.filter((a) => a.listed);
  const lines = [
    `# ${site.siteName}`,
    '',
    `> ${site.siteName} is an independent studio in ${site.country} that makes games, apps and websites. Each product has its own privacy policy, and this website sets no cookies and runs no analytics or trackers.`,
    '',
    `- Website: ${base}/`,
    ...(site.social ?? []).map((s) => `- ${s.label}: ${s.url}`),
    `- Support and data requests: ${site.supportEmail} (a person replies within ${site.responseTime})`,
    '',
  ];
  if (shown.length > 0 || listed.length > 0) {
    lines.push('## Products', '');
    for (const p of shown) {
      const abs = (l) => (l.local ? `${base}${l.url}` : l.url);
      lines.push(`- [${p.name}](${abs(p.links[0])}): ${p.kind}, ${p.platforms.join(', ')}. ${p.tagline}. ${p.description}`);
      for (const l of p.links.slice(1)) lines.push(`  - [${l.label}](${abs(l)})`);
    }
    for (const a of listed.filter((x) => !x.card)) {
      lines.push(`- ${a.name}: [privacy policy](${base}/${a.slug}/privacy/), [support](${base}/${a.slug}/support/)`);
    }
    lines.push('');
  }
  lines.push('## Policies', '', `- [Website privacy policy](${base}/privacy/)`, '');
  return lines.join('\n');
}
