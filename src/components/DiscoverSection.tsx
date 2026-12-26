import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { VERIFIED_DISCOVER_RESOURCES } from '../data/discoverAndZakat';

export function DiscoverSection() {
  const [resourceFilter, setResourceFilter] = useState<string>('All');

  const categories = [
    'All',
    'Educational Institution',
    'Charitable Organisation',
    'Halal & Community',
    'Volunteering',
    'Events',
  ];

  const filteredResources = useMemo(() => {
    if (resourceFilter === 'All') return VERIFIED_DISCOVER_RESOURCES;
    return VERIFIED_DISCOVER_RESOURCES.filter((r) => r.category === resourceFilter);
  }, [resourceFilter]);

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg">
        <p className="text-xs text-[#C6A45C]">Community &amp; Verified Institutions</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Discover Islamic Community
        </h1>
        <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
          Explore verified educational, Halal, charitable, and volunteering initiatives.
        </p>
      </header>

      {/* Verified Global Resources */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setResourceFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                resourceFilter === cat
                  ? 'bg-[#064E3B] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredResources.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  {item.category} · {item.region}
                </p>
                <h3 className="font-display text-2xl font-semibold mt-1">{item.name}</h3>
                <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C] hover:underline"
                >
                  <span>Visit Verified Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
