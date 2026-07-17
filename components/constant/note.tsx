import React from 'react';

export const FOOTER_NOTES = [
    <React.Fragment key="1">Product availability, pricing, shipping timelines, and offers may vary by region, seller, product type, and stock condition. Some items listed on nook may be sourced from independent sellers, third-party partners, limited drops, or curated collections. Product images, descriptions, colors, sizes, and packaging may vary slightly from the actual item received.</React.Fragment>,
    <React.Fragment key="2">Useful, collectible, vintage, antique-style, mystery, and novelty products may have different quality standards, age, condition, or functional expectations depending on the listing. Mystery boxes and surprise drops are curated based on availability and may not contain the exact products shown in promotional images. Once a limited item or drop is sold out, it may not be restocked.</React.Fragment>,
    <React.Fragment key="3">Payments may be held, protected, or released according to nook’s <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">order protection</a>, <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">seller verification</a>, <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">delivery confirmation</a>, and <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">refund policies</a>. Refunds, replacements, cancellations, and returns may vary based on product category, <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">seller policy</a>, delivery location, and item condition. Certain products may be final sale, non-returnable, or eligible only for replacement where applicable.</React.Fragment>,
    <React.Fragment key="4">nook is a curated marketplace for useful, unusual, collectible, and novelty products. We do our best to verify sellers, listings, and order fulfillment, but availability, delivery service, taxes, duties, and local restrictions may vary by country or region. <a href="#" className="text-black font-medium underline hover:text-gray-800 transition-colors">Restrictions, limitations, and additional terms</a> may apply.</React.Fragment>
];

export function FooterNotes() {
    return (
        <div className="flex flex-col space-y-3 pb-2">
            {FOOTER_NOTES.map((note, index) => (
                <p key={index} className="text-[11px] leading-[1.5] text-[#86868b]">
                    {note}
                </p>
            ))}
        </div>
    );
}
