import fs from 'node:fs';
const source = fs
  .readFileSync('canonical-brief.txt', 'utf8')
  .replace(/\r/g, '');
const activeText = source
  .split('10. CANONICAL ACTIVE INVENTORY')[1]
  .split('11. EXCLUDED / INCOMPATIBLE INVENTORY')[0];
const excludedText = source
  .split('11. EXCLUDED / INCOMPATIBLE INVENTORY')[1]
  .split('12. INITIAL RECOMMENDED')[0];
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const products = [];
for (const section of activeText.split(/^AREA: /m).slice(1)) {
  const category = section.split('\n')[0].trim();
  for (const match of section.matchAll(
    /^(\d+)\. (.+)\n([\s\S]*?)(?=^\d+\. |$(?![\s\S]))/gm,
  )) {
    const [, n, name, rest] = match;
    const raw = rest.replace(/^-{5,}\n?/gm, '').trim();
    const lines = raw.split('\n');
    const fields = Object.fromEntries(
      lines
        .filter((l) => /^[^:]+:/.test(l) && !/^https?:/.test(l))
        .map((l) => {
          const i = l.indexOf(':');
          return [l.slice(0, i), l.slice(i + 1).trim()];
        }),
    );
    const priceLines = lines.filter(
      (l) =>
        /price|design service/i.test(l.split(':')[0]) &&
        !/^Why|^Description|^Compatibility/.test(l),
    );
    const priceDisplay = priceLines.join('\n') || 'Price: unknown';
    const previously =
      /previously (verified|checked|observed|seen)/i.test(priceDisplay) ||
      /CustomPuddleLights/.test(name);
    const quoted = /creator|quote/i.test(priceDisplay);
    const currency = /£/.test(priceDisplay)
      ? 'GBP'
      : /€/.test(priceDisplay)
        ? 'EUR'
        : /\$/.test(priceDisplay)
          ? 'USD'
          : 'Unknown';
    const selectedPriceLine =
      priceLines.find((l) => /previously checked/i.test(l)) ||
      priceLines.find(
        (l) => !/^Discount|Four-door|Optional|Previously observed/.test(l),
      ) ||
      '';
    const number = selectedPriceLine.match(/[£€$]([\d,]+(?:\.\d+)?)/);
    const discountLine = lines.find((l) => l.startsWith('Discount')) || '';
    const discountMatch = discountLine.match(/[£€$]([\d,]+(?:\.\d+)?)/);
    const code =
      (discountLine.match(/(?:with (?:code )?|code )(\w+)/i) || [])[1] ||
      (raw.includes('SHIVATESLA')
        ? 'SHIVATESLA'
        : raw.includes('nmbuilds')
          ? 'nmbuilds'
          : '');
    const urls = [...new Set(raw.match(/https?:\/\/[^\s]+/g) || [])];
    const linkText =
      fields['Original supplied link'] || fields.Link || 'Not supplied';
    const carArea = /FRUNK/.test(category)
      ? 'Frunk'
      : /TRUNK|CAMPING/.test(category)
        ? 'Boot'
        : /WHEEL|RIM|TYRE|JACKING/.test(category)
          ? 'Wheels'
          : /ROOF/.test(category)
            ? 'Roof'
            : /DOOR|PUDDLE/.test(category)
              ? 'Doors'
              : /RADIATOR|HVAC|CAMERA/.test(category)
                ? 'Front'
                : /SPOILER/.test(category)
                  ? 'Rear'
                  : /CHARGING|CONNECTIVITY/.test(category)
                    ? 'Charging'
                    : /SCREEN|DISPLAY|BSM|BLIND|CONTROLS|INFOTAINMENT|USB|PHONE|PERFORMANCE/.test(
                          category,
                        )
                      ? 'Dashboard'
                      : 'Cabin';
    const tags = [];
    const text = (category + ' ' + name + ' ' + raw).toLowerCase();
    for (const [tag, re] of Object.entries({
      Protection: /protect|liner|\bmats?\b|mud flap|mesh|guard/,
      Technology:
        /display|screen|usb|bsm|s3xy|commander|carplay|camera|phone|hub/,
      Comfort: /comfort|seat|pillow|shade|tray|cooling/,
      Charging: /charg|power|usb/,
      Storage: /storage|organis|divider|bin|hook/,
      Cleaning: /clean|wash|vacuum|cloth/,
      Camping: /camp|fridge|refriger|mattress|starlink|roof rack/,
      Styling: /carbon|trim|light|spoiler|mirror cap/,
      Emergency: /emergency|escape|jack|inflator|compressor/,
    }))
      if (re.test(text)) tags.push(tag);
    tags.push(
      ['Front', 'Rear', 'Roof', 'Wheels', 'Frunk', 'Doors'].includes(carArea)
        ? 'Exterior'
        : 'Interior',
    );
    const confirmed =
      /confirmed for applicable|confirmed RHD|explicit right-hand-drive|guaranteed factory fit|clear price and fitment|known fitment and price|only thoroughly verified|correct market and known compatibility/i.test(
        raw,
      );
    const included = /^Price: included/i.test(raw);
    products.push({
      id: slug(category) + '--' + n,
      name,
      brand:
        (name.match(
          /^(JOWUA|S3XY|Spigen|Tesla OEM|Tesla UK|Tesla|Tesery|Teslasy|Saynoto|EVBase|Hansshow|TPARTS|T-Launch|MagBak|VION|Temai|Airvolt|Gyeon|Screenmate|Powermate|Carlinkit|MATT3R|Binize|Starlink|HALOBLK|CustomPuddleLights|FLEXTAILGEAR|AstroAI|Avid Power|Baseus|Snuuzu)/i,
        ) || [])[1] || 'Other / unspecified',
      category,
      carArea,
      description:
        fields.Description ||
        fields.Includes ||
        'Description not supplied. Review the original record before purchase.',
      rank: Number(n),
      rankReason:
        lines.find((l) => l.startsWith('Why'))?.replace(/^[^:]+: /, '') ||
        'Original supplied order; comparative evidence is not supplied. Exact fitment takes priority.',
      priceDisplay,
      numericPrice: number ? Number(number[1].replaceAll(',', '')) : null,
      currency,
      discountPrice: discountMatch
        ? Number(discountMatch[1].replaceAll(',', ''))
        : null,
      discountCode: code,
      discountNote: discountLine || 'Not supplied',
      priceConfidence: previously
        ? 'Previously verified'
        : quoted
          ? 'Creator/video quote'
          : 'Price unknown',
      lastChecked: previously ? '2026-09-06' : null,
      productUrl: linkText.startsWith('http') ? linkText : null,
      suppliedLink: linkText,
      urls,
      sourceNote: raw,
      compatibility: confirmed
        ? 'Confirmed from supplied information'
        : 'Needs exact fitment check',
      compatibilityNotes:
        lines
          .filter((l) => /^Compatibility|^Caution|^Recommendation/.test(l))
          .join('\n') || 'Exact vehicle and product variant not confirmed.',
      requiredVehicleAttributes: [],
      dependencies: fields.Dependency ? [fields.Dependency] : [],
      overlapsWith: [],
      replaces: [],
      complements: [],
      tags,
      defaultStatus:
        fields['Default status']?.replace(/\.$/, '') || 'Considering',
      userStatus: null,
      userNotes: '',
      installationLocation: carArea,
      installationDifficulty: 'Unassessed',
      estimatedInstallTime: 'Unassessed',
      assessmentSource:
        'Supplied inventory; area, tags and relationships are application inferences',
      reversible: 'Unassessed',
      warrantyRisk: 'Unassessed',
      visualClutter: 'Unassessed',
      priority: 'Unassessed',
      activeOrExcluded: 'active',
      included,
    });
  }
}
for (const match of excludedText.matchAll(
  /^(\d+)\. (.+)\n([\s\S]*?)(?=^\d+\. |$(?![\s\S]))/gm,
)) {
  const [, n, name, raw] = match;
  const urls = raw.match(/https?:\/\/[^\s]+/g) || [];
  products.push({
    id: 'excluded-' + n,
    name,
    reason: raw.match(/Reason: (.+)/)?.[1] || 'Excluded by supplied inventory',
    productUrl: urls[0] || null,
    urls,
    sourceNote: raw.trim(),
    activeOrExcluded: 'excluded',
  });
}
const active = products.filter((p) => p.activeOrExcluded === 'active');
const find = (s) => active.find((p) => p.name === s)?.id;
for (const p of active) {
  p.overlapsWith = active
    .filter((q) => q.category === p.category && q.id !== p.id)
    .map((q) => q.id);
  if (/included.*Dash/i.test(p.priceDisplay)) {
    p.dependencies = [find('S3XY Dash + Commander')];
    p.purchaseFamily = 'dash-feature';
  }
  if (
    /T-Launch.*(vacuum|inflator|pressure washer|repair\/camping)/i.test(p.name)
  ) {
    p.dependencies = [find('T-Launch 5-in-1 car kit')];
    p.purchaseFamily = 't-launch-feature';
  }
  if (p.dependencies.some((d) => /Commander/i.test(d))) {
    p.dependencies = [find('S3XY Commander alone')];
  }
  if (/Screenmate wireless/.test(p.name))
    p.dependencies = [find('Screenmate One / Screenmate 1')];
  if (/Powermate wireless/.test(p.name))
    p.dependencies = [find('Powermate Pro / Powermate Boost')];
  if (/Starlink Mini.*(cable|mounting)/i.test(p.name))
    p.dependencies = [
      find('Starlink Mini with suitable vehicle power arrangement'),
    ];
  if (p.name === 'T-Launch 5-in-1 car kit')
    p.replaces = active
      .filter(
        (q) =>
          /VACUUMS|TYRE INFLATORS/.test(q.category) ||
          /T-Launch.*(pressure washer|repair\/camping)/i.test(q.name),
      )
      .map((q) => q.id);
  if (/S3XY Dash/.test(p.name)) p.complements = [find('S3XY Knob + Commander')];
  if (/RHD|right.hand.drive/i.test(p.sourceNote))
    p.requiredVehicleAttributes.push('RHD');
  if (/Circular BSM/.test(p.name))
    p.requiredVehicleAttributes.push('AMD Ryzen');
  if (/21-inch rim protectors/.test(p.name))
    p.requiredVehicleAttributes.push('21-inch wheels');
  if (p.name === 'Rear-screen protector')
    p.requiredVehicleAttributes.push('Aftermarket rear screen');
  p.dependencies = p.dependencies.filter(Boolean);
  p.complements = p.complements.filter(Boolean);
}
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync(
  'src/data/accessories.json',
  JSON.stringify(active, null, 2) + '\n',
);
fs.writeFileSync(
  'src/data/excluded.json',
  JSON.stringify(
    products.filter((p) => p.activeOrExcluded === 'excluded'),
    null,
    2,
  ) + '\n',
);
console.log(
  JSON.stringify(
    {
      active: active.length,
      excluded: products.length - active.length,
      categories: new Set(active.map((p) => p.category)).size,
      known: active.filter((p) => p.numericPrice !== null).length,
      confidence: Object.fromEntries(
        ['Previously verified', 'Creator/video quote', 'Price unknown'].map(
          (c) => [c, active.filter((p) => p.priceConfidence === c).length],
        ),
      ),
    },
    null,
    2,
  ),
);
