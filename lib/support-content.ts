export type SupportSection = { id: string; title: string; text: string; more?: string[]; bullets?: string[]; links?: { label: string; href: string }[] }
export type SupportPage = { title: string; seoTitle?: string; description?: string; eyebrow: string; intro: string; sections: SupportSection[]; draft?: boolean; kind?: "care" | "sizing" | "contact" | "faq" | "about" | "sitemap"; action?: { label: string; subject: string } }

export const supportPages: Record<string, SupportPage> = {
  "site-map": { title: "Sitemap", eyebrow: "EXPLORE VITACRUX", intro: "Find your way to our collection, account pages, and helpful guides.", sections: [], kind: "sitemap" },
  "shipping-returns": {
    title: "Shipping & Returns", eyebrow: "ORDER SUPPORT", intro: "Delivery, tracking, and help with your purchase, all in one place.", draft: true,
    sections: [
      { id: "shipping", title: "U.S. delivery", text: "Our standard shipping setup is free shipping on eligible U.S. orders of $39 or more, and a flat $4.99 below $39. The available methods and final shipping amount are calculated at checkout for your address.", bullets: ["Check your shipping address before completing payment.", "Coupon discounts can affect eligibility; the amount displayed at checkout is the final shipping quote.", "Delivery estimates and processing times will be confirmed before public launch."] },
      { id: "tracking", title: "Follow your order", text: "Sign in and open Order history to see orders linked to your account. When shipment details have been added, the order page shows the carrier, tracking number, and a link to the carrier website. Tracking may take time to appear after a label is created." },
      { id: "returns", title: "Request a return or exchange", text: "Email service@vitacrux.com with your order number, the item you need help with, and a short explanation. Include photographs if the product is damaged or incorrect. Contact us for return instructions before mailing an item.", bullets: ["The return window, condition requirements, and return shipping responsibility are awaiting store-owner confirmation.", "The return destination is provided by support; do not send returns to an address shown on another brand’s website.", "Refund eligibility and processing times will be published with the final policy."] },
      { id: "delivery-help", title: "A delivery problem?", text: "If tracking shows an unexpected status, or your parcel contains the wrong or damaged item, contact us with your order number and tracking number so we can investigate. Do not place a second order to correct a payment or delivery issue." },
    ], action: { label: "Ask about an order", subject: "Order and shipping enquiry" },
  },
  "care-instructions": {
    title: "Jewelry Care Guide", eyebrow: "CARE FOR YOUR COPPER", intro: "A few simple habits help keep your bracelet clean, comfortable, and ready for everyday wear.", kind: "care",
    sections: [
      { id: "daily", title: "A gentle daily clean", text: "After wearing, wipe the surface with a soft, dry cloth. Pay attention to the clasp and spaces between links. Follow any care instructions supplied with your particular finish." },
      { id: "dry", title: "Keep moisture and chemicals away", text: "Remove your jewelry before bathing, swimming, or using household cleaners. Let perfume, lotion, and other personal-care products dry before putting it on. Dry the bracelet thoroughly if it becomes damp." },
      { id: "patina", title: "Understanding copper patina", text: "Copper can darken as its surface reacts with air, moisture, and everyday wear. This change in color is called patina. Avoid acidic cleaners and abrasive polishing products unless the product instructions specifically allow them; they may affect a protective finish." },
      { id: "storage", title: "Store with care", text: "Keep the piece clean and dry in a soft pouch or separate compartment. Avoid tangling it with other jewelry, pulling on the clasp, or leaving it in a damp bathroom. Store loose links and pins securely." },
      { id: "comfort", title: "If your skin feels uncomfortable", text: "Remove the jewelry if it causes irritation. Clean and dry the item before considering further wear, and contact support about the material or finish if you are unsure." },
    ],
  },
  "what-is-magnetic-therapy": {
    // Long-form guide for "magnetic therapy", "magnet therapy", "biomagnetism" and hematite searches.
    // Explain terms, materials and safety only — never state or imply a health benefit.
    title: "What Is Magnetic Therapy?", seoTitle: "What Is Magnetic Therapy? Magnetic Bracelets Explained", eyebrow: "KNOW YOUR JEWELRY",
    description: "What magnetic therapy means, how static magnets in bracelets work, what research says, and how to choose and wear a copper magnetic bracelet safely.",
    intro: "A plain-language guide to magnetic therapy, static magnets and magnetic bracelets — what the terms mean, what research says, and how to choose a piece. Vitacrux sells jewelry, not medical treatment.",
    sections: [
      { id: "meaning", title: "What people mean by “magnetic therapy”", text: "Magnetic therapy — also called magnet therapy — is a broad term for wearing or placing static magnets near the body. In jewelry, it usually describes bracelets, necklaces or rings with small permanent magnets built in. The term describes a tradition and a style of jewelry; it is not a medical category, and Vitacrux bracelets are sold as jewelry only.",
        more: ["It is also different from the powered electromagnetic equipment used in medicine, such as MRI scanners. Those devices generate magnetic fields with electricity and are regulated as medical devices; a magnetic bracelet is an unpowered accessory."] },
      { id: "history", title: "A short history of magnets in jewelry", text: "Lodestone, a naturally magnetic form of the iron mineral magnetite, has fascinated people for thousands of years and appears in folk traditions across many cultures. Magnetic bracelets became widely available as everyday jewelry in the late twentieth century, often paired with copper — a metal with its own long history in jewelry and decorative craft." },
      { id: "static-magnets", title: "How static magnets in a bracelet work", text: "A permanent magnet produces a steady, or static, magnetic field without a battery or power source. In a link bracelet the magnets are usually set into the inside of the links; in an open cuff they are typically placed at the two ends.",
        more: ["Jewelry magnets are commonly neodymium or ferrite. Some listings quote a gauss rating, a unit of magnetic field strength. A gauss figure describes the magnet itself, usually measured at its surface; the field weakens quickly with distance, and a higher number does not indicate any effect on the body."] },
      { id: "evidence", title: "What research says", text: "The U.S. National Center for Complementary and Integrative Health (NCCIH) reports that research does not support static magnets as a treatment for pain. Choose a magnetic bracelet for its design, material and fit rather than an expectation of a medical result, and talk to a healthcare professional about any health concern." },
      { id: "biomagnetism", title: "Biomagnetism: a scientific term, not a product", text: "In science, biomagnetism refers to the very weak magnetic fields produced by the body itself — for example by the heart and brain — which researchers measure with sensitive instruments in techniques such as magnetoencephalography (MEG). In marketing, the word is sometimes used loosely for magnetic jewelry. The two are unrelated: wearing a magnet does not measure or change the body’s own magnetic fields." },
      { id: "materials", title: "Copper, hematite and other materials", text: "Copper magnetic bracelets combine magnets with a copper body. Copper is valued for its warm color and the patina it develops with wear. It can leave a harmless green mark on some skin, which washes off with soap and water. Every Vitacrux copper bracelet has a pure copper body.",
        more: ["“Magnetic hematite” jewelry is a different material. Hematite is an iron-rich mineral known for its dark metallic shine, and magnetic hematite beads are strung into bracelets, necklaces and anklets. Hematite beads are hard but brittle, so a drop onto a hard floor can chip them."] },
      { id: "choose", title: "How to choose a magnetic bracelet", text: "Start with style and fit. These points help you compare pieces:", bullets: [
        "Material: check whether the body is pure copper, plated, or another metal.",
        "Style: link bracelets close with a watch-style clasp and are sized by removing links; open cuffs slip on from the side and can be gently adjusted.",
        "Magnet placement: look at where the magnets sit — along the links or at the cuff ends — and how they feel against your wrist.",
        "Size: compare the listed wearable length with your wrist measurement.",
        "Care: copper darkens naturally over time and is easy to look after.",
      ], links: [
        { label: "Magnetic Jewelry Guide", href: "/pages/magnetic-therapy-guide" },
        { label: "Bracelet sizing", href: "/pages/resize-bracelet" },
        { label: "Care instructions", href: "/pages/care-instructions" },
        { label: "Copper bracelets for men", href: "/collections/men" },
        { label: "Copper bracelets for women", href: "/collections/women" },
      ] },
      { id: "safety", title: "Wearing magnetic jewelry safely", text: "Most people can wear magnetic jewelry like any other jewelry, but there are a few important exceptions:", bullets: [
        "If you have a pacemaker, implanted defibrillator, insulin pump or another implanted or wearable medical device, follow the device manufacturer’s guidance and ask your clinician before wearing magnetic jewelry.",
        "Remove magnetic jewelry before an MRI scan.",
        "Keep small magnets away from children and pets; swallowed magnets can cause serious injury.",
        "Keep magnets away from bank cards, mechanical watches and electronics that can be affected by magnetic fields.",
      ], links: [{ label: "Product disclaimer", href: "/pages/disclaimer" }] },
      { id: "questions", title: "Common questions", text: "Do magnetic bracelets work? It depends on what you expect. As jewelry, a magnetic bracelet offers a distinctive look and a solid, comfortable fit. As a treatment, research summarized by NCCIH does not support static magnets for pain, so we don’t sell or describe our bracelets as medical products.",
        more: [
          "Can I wear a copper magnetic bracelet every day? Yes, as everyday jewelry. Take it off for swimming and bathing to protect the finish, and wipe it dry after wear.",
          "Is magnetic therapy the same as biomagnetism? No. Biomagnetism is a research field that measures the body’s own magnetic fields; magnetic therapy is a term used for wearing static magnets.",
        ] },
    ],
  },
  "magnetic-therapy-guide": {
    title: "Magnetic Jewelry Guide", eyebrow: "FIT • WEAR • CARE", intro: "Practical information to help you choose and look after a piece that suits your style.",
    sections: [
      { id: "choose", title: "Start with the material and fit", text: "Compare the product’s listed length with your wrist measurement. Check whether it is an adjustable link bracelet or a cuff. Color, finish, and link pattern are style choices; use the product’s actual specifications when comparing pieces.", links: [{ label: "Bracelet sizing", href: "/pages/resize-bracelet" }, { label: "What is magnetic therapy?", href: "/pages/what-is-magnetic-therapy" }] },
      { id: "adjust", title: "Adjust for comfort", text: "A bracelet should close securely without pinching. Use a compatible sizing tool only on removable links. Keep removed parts for future adjustment and ask support if the pin direction or mechanism is unclear." },
      { id: "routine", title: "Build a simple care routine", text: "Wipe the piece after wear, keep it away from chemicals, and store it dry. There is no established medical wearing schedule for magnetic jewelry; avoid treating a wearing duration as a dosage or guarantee." },
      { id: "safety", title: "Check compatibility", text: "Magnets can interfere with some medical devices. If you use an implanted or wearable medical device, follow its manufacturer’s guidance and speak with your clinician before wearing magnetic jewelry. Remove magnetic jewelry before MRI procedures and keep small magnets away from children.", links: [{ label: "Product disclaimer", href: "/pages/disclaimer" }] },
    ],
  },
  disclaimer: {
    title: "Product Disclaimer", eyebrow: "PRODUCT INFORMATION", intro: "Clear expectations about Vitacrux jewelry and the information on this website.",
    sections: [
      { id: "purpose", title: "Jewelry, not a medical treatment", text: "Vitacrux products are sold as jewelry. They are not intended to diagnose, treat, cure, or prevent disease. Website descriptions, reviews, and guides do not replace advice from a qualified healthcare professional." },
      { id: "results", title: "No therapeutic results are guaranteed", text: "Testimonials and individual experiences are not evidence that a product will produce a medical benefit. Do not delay care or change a prescribed treatment because of information about magnetic jewelry." },
      { id: "devices", title: "Medical devices and small parts", text: "Check with your clinician and device manufacturer before using magnetic jewelry with medical devices. Keep jewelry and small magnetic parts away from children. Remove magnetic jewelry before MRI procedures." },
      { id: "details", title: "Product appearance and fit", text: "Screen settings and lighting can affect how a finish appears. Consult the product listing for size and materials, and contact us if you need clarification before ordering." },
    ],
  },
  faq: {
    title: "How Can We Help?", eyebrow: "VITACRUX HELP CENTER", intro: "Quick answers about orders, fit, care, and your account.", kind: "faq", sections: [],
  },
  "resize-bracelet": {
    title: "How to Resize Your Bracelet", eyebrow: "FIND YOUR FIT", intro: "A step-by-step guide for compatible link bracelets with removable pins.", kind: "sizing",
    sections: [
      { id: "before", title: "Before you begin", text: "These steps apply only to removable-pin link bracelets. Check your product instructions first. Work on a well-lit surface with a soft cloth, and keep pins and links away from children. For a cuff, screw-link design, or an unclear mechanism, ask support instead of forcing a pin." },
      { id: "measure", title: "1. Check the fit", text: "Wrap the bracelet around your wrist and identify how many links need to be removed. Leave comfortable room for movement. Where the design allows, remove links from both sides of the clasp to keep it centered." },
      { id: "align", title: "2. Align the tool", text: "Locate the removable link and any direction arrows supplied on the bracelet. Set the link securely in a compatible sizing tool. Align the tool tip with the pin, following the product’s removal direction." },
      { id: "remove", title: "3. Remove a link", text: "Turn the tool gently to push the pin out. Stop if the pin binds, the tool bends, or the direction is uncertain. Remove only the links you need and retain all pins and any small sleeves or collars." },
      { id: "secure", title: "4. Reconnect and check", text: "Reconnect the bracelet using the product’s reassembly instructions. Make sure the pin is seated, the clasp closes, and the links move freely. Check the fit again before wearing and save the removed parts." },
    ], action: { label: "Get sizing help", subject: "Bracelet sizing help" },
  },
  "contact-us": {
    title: "Contact Vitacrux", eyebrow: "WE’RE HERE TO HELP", intro: "Questions about a piece, an order, or the right fit? Choose the most useful way to reach us.", kind: "contact",
    sections: [
      { id: "order", title: "For an existing order", text: "Include your order number and the email used at checkout. For delivery questions, add the tracking number if available. For an item issue, attach clear photographs to your email." },
      { id: "product", title: "For product and sizing questions", text: "Send the product name or link, your wrist measurement, and what you would like help with. We can help you check the listed details and adjustment options." },
      { id: "security", title: "Keep payment details private", text: "Do not email passwords, full card numbers, security codes, or API keys. An order number and a description of the issue are enough to start a support conversation." },
    ], action: { label: "Email customer support", subject: "Vitacrux customer support" },
  },
  "about-us": {
    title: "Copper. Character. Faith.", eyebrow: "ABOUT VITACRUX", intro: "Warm copper tones, considered details, and jewelry that feels personal.", kind: "about",
    sections: [
      { id: "style", title: "Character in the details", text: "Vitacrux brings copper magnetic jewelry together in one place, with a focus on wearable finishes and distinctive link designs. Our collection is for people who appreciate the warmth and changing character of copper." },
      { id: "choice", title: "A clear way to choose", text: "We want the practical details to be easy to find: product images, available colors, materials, fit, and price. Our care and sizing guides help you look after the piece you choose." },
      { id: "support", title: "A connection beyond checkout", text: "Your account brings together order information, saved addresses, and shipment tracking once it is available. For questions, reach us at service@vitacrux.com or +1 (650) 380-5196." },
    ],
  },
  "wholesale-information": {
    title: "Wholesale Enquiries", eyebrow: "WORK WITH VITACRUX", intro: "Tell us about your shop and the copper jewelry you are interested in.",
    sections: [
      { id: "enquiry", title: "Introduce your business", text: "Email us with your business name, website or store profile, delivery country, and the products and approximate quantities you are considering." },
      { id: "details", title: "Discuss the details", text: "Product availability, minimum quantities, prices, lead times, and shipping are discussed individually. Retail checkout prices do not constitute a wholesale quotation." },
      { id: "next", title: "Before placing an order", text: "Please wait for written confirmation of the offer and fulfillment details. Submitting an enquiry does not create an approved wholesale account or reserve inventory." },
    ], action: { label: "Start a wholesale enquiry", subject: "Wholesale enquiry" },
  },
  "affiliate-program": {
    title: "Creator & Affiliate Enquiries", eyebrow: "LET’S CONNECT", intro: "Share your interest in introducing Vitacrux to your community.",
    sections: [
      { id: "introduce", title: "Tell us about your work", text: "Send your name, website or social profile, audience location, and the type of content or collaboration you have in mind. Let us know which products fit your style." },
      { id: "terms", title: "Discuss a collaboration", text: "We review enquiries individually. Commission rates, tracking arrangements, product samples, and payment terms are not currently published and require written agreement. This page is an enquiry channel, not an active affiliate dashboard." },
      { id: "content", title: "Keep recommendations clear", text: "Any agreed collaboration should describe the products accurately and make the commercial relationship clear. Please discuss proposed product claims and the scope of the collaboration with us before publishing." },
    ], action: { label: "Ask about collaborating", subject: "Creator and affiliate enquiry" },
  },
  "privacy-policy": {
    title: "Privacy Policy", eyebrow: "YOUR INFORMATION", intro: "A summary of how the current Vitacrux website uses information you provide.", draft: true,
    sections: [
      { id: "information", title: "Information used to provide the service", text: "Account registration uses an email address and password. Checkout uses contact details, billing and shipping addresses, cart items, and order details. Support receives information you choose to include in an email." },
      { id: "providers", title: "Payments and newsletter providers", text: "Stripe collects payment details through its hosted payment fields; the Vitacrux application does not collect raw card numbers. WooCommerce stores customer and order information. Brevo processes newsletter subscriptions and confirmation emails." },
      { id: "newsletter", title: "Your newsletter choice", text: "Marketing subscription is optional. The website requests email confirmation before adding you to the newsletter list. You can use the unsubscribe link in a marketing email to stop future newsletters. Order and account emails serve separate purposes." },
      { id: "cookies", title: "Cookies and preferences", text: "The site uses cookies for account sessions, cart sessions, and related request protection. Optional analytics, advertising, retention schedules, international processing details, and applicable privacy rights must be reviewed against the final live configuration before launch." },
      { id: "requests", title: "Contact about your information", text: "Email service@vitacrux.com for an account or privacy enquiry. We may need to verify your identity before discussing or changing private account information. Final retention and request-handling details are awaiting store-owner review." },
    ],
  },
  "terms-conditions": {
    title: "Terms & Conditions", eyebrow: "SHOPPING WITH VITACRUX", intro: "Practical information about using this site and placing an order.", draft: true,
    sections: [
      { id: "orders", title: "Products and orders", text: "Review the product, selected variation, quantity, delivery address, and checkout total before paying. Product listings describe the current offered item. Contact support about a pricing or order discrepancy rather than submitting another payment." },
      { id: "account", title: "Your account", text: "Use accurate account and delivery details and keep your password private. Order history shows orders linked to your customer account. Contact support for help with an older guest order." },
      { id: "policies", title: "Shipping and returns", text: "Shipping options and charges are shown at checkout. The Shipping & Returns page is the place for delivery and return information; its outstanding policy decisions must be resolved before public launch." },
      { id: "use", title: "Product use and information", text: "Follow the care and adjustment instructions supplied with your item. Jewelry is not sold as a medical treatment, and therapeutic results are not guaranteed. Consult the Product Disclaimer for more information." },
      { id: "review", title: "Terms awaiting final review", text: "The store operator’s legal identity and address, order acceptance terms, cancellation rules, applicable law, and any dispute provisions require owner review before this draft becomes the live store policy. No jurisdiction or liability waiver is assumed here." },
    ],
  },
}

export const supportLinks = [
  ["shipping-returns", "Shipping & Returns"], ["care-instructions", "Care Instructions"],
  ["resize-bracelet", "Bracelet Sizing"], ["faq", "FAQs"], ["contact-us", "Contact Us"],
  ["about-us", "About Us"], ["what-is-magnetic-therapy", "What Is Magnetic Therapy?"],
  ["magnetic-therapy-guide", "Magnetic Jewelry Guide"], ["disclaimer", "Disclaimer"],
  ["wholesale-information", "Wholesale"], ["affiliate-program", "Affiliates"],
  ["privacy-policy", "Privacy Policy"], ["terms-conditions", "Terms & Conditions"],
] as const

export const supportFaqs = [
  { category: "Orders", question: "Where can I see my order?", answer: "Sign in and open Order history. Only orders linked to your customer account appear there. If you checked out as a guest, contact support with the order number and checkout email.", href: "/account/orders", label: "Open order history" },
  { category: "Orders", question: "Where is my tracking number?", answer: "Open the order detail page. When the shipment information is saved, Shipment tracking shows the carrier, number, and a carrier tracking link. A new shipping label may not show movement immediately.", href: "/account/orders", label: "View your orders" },
  { category: "Orders", question: "What does Processing mean?", answer: "A paid order can remain Processing while fulfillment is being prepared. Completed is a separate order status. If the order says Pending payment despite a successful payment, contact support before paying again." },
  { category: "Orders", question: "How much is U.S. shipping?", answer: "The standard setup is $4.99 below $39 and free shipping on eligible orders of $39 or more. Your address and any discount conditions determine the available checkout quote.", href: "/pages/shipping-returns", label: "Shipping information" },
  { category: "Fit & care", question: "Can I resize my bracelet?", answer: "Compatible link bracelets can be adjusted by removing links with a suitable tool. Cuffs and other link mechanisms need their own instructions. Check the product description and ask us if you are unsure.", href: "/pages/resize-bracelet", label: "Read the sizing guide" },
  { category: "Fit & care", question: "Can I shower or swim with my jewelry?", answer: "Remove the jewelry before showering or swimming. Keep it away from chlorine, cleaning chemicals, perfume, and prolonged moisture.", href: "/pages/care-instructions", label: "Read the care guide" },
  { category: "Fit & care", question: "Why does copper change color?", answer: "Copper can develop a surface patina with exposure to air, moisture, and wear. Clean gently with a soft cloth and follow the instructions for your particular finish." },
  { category: "Account", question: "How do I save my delivery address?", answer: "Sign in, open Addresses, and save your billing and shipping details. Check the address again during checkout.", href: "/account/addresses", label: "Manage addresses" },
  { category: "Account", question: "Why have I not received a newsletter?", answer: "Check your inbox and spam folder for the subscription confirmation email and click its confirmation button. Registering an account alone does not subscribe you to marketing emails." },
  { category: "Account", question: "How do I unsubscribe?", answer: "Use the unsubscribe link in a marketing email. Unsubscribing from the newsletter does not close your customer account or stop necessary order emails." },
]
