import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../data/courses';

interface FaqSectionProps {
  siteContent?: SiteContent;
}

export function FaqSection({ siteContent = DEFAULT_SITE_CONTENT }: FaqSectionProps) {
  const items = siteContent.faqItems.length > 0
    ? siteContent.faqItems
    : DEFAULT_SITE_CONTENT.faqItems;

  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    if (openId && !items.some((i) => i.id === openId)) {
      setOpenId(items[0]?.id ?? null);
    }
  }, [items, openId]);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-white/[0.06] bg-[#0C0F17]"
    >
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="text-center">
          {siteContent.faqKicker && (
            <p className="text-xs font-medium text-[var(--arven-accent)]">
              {siteContent.faqKicker}
            </p>
          )}
          <h2
            id="faq-heading"
            className="font-heading mt-2 text-2xl font-bold text-[#F8FAFC] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {siteContent.faqHeadline}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            {siteContent.faqDescription}
          </p>
        </div>

        <div className="mt-10 divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[var(--arven-surface)]">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-trigger-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-right transition-colors hover:bg-white/[0.02] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--arven-accent)] sm:px-7"
                  >
                    <span
                      className={`font-heading text-sm font-bold transition-colors sm:text-base ${
                        isOpen ? 'text-[var(--arven-accent)]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[var(--arven-accent)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 pb-6 pt-0 text-sm leading-[1.85] text-[#94A3B8] sm:px-7"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
