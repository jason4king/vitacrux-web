export type SupportSection = { id: string; title: string; text: string; more?: string[]; bullets?: string[]; links?: { label: string; href: string }[] }
export type SupportPage = { title: string; seoTitle?: string; description?: string; eyebrow: string; intro: string; sections: SupportSection[]; draft?: boolean; kind?: "care" | "sizing" | "contact" | "faq" | "about" | "sitemap"; action?: { label: string; subject: string } }

export const supportPages: Record<string, SupportPage> = {
  "site-map": { title: "Sitemap", eyebrow: "EXPLORE VITACRUX", intro: "Find your way to our collection, account pages, and helpful guides.", sections: [], kind: "sitemap" },
  "shipping-returns": {
    title: "Shipping & Returns", eyebrow: "ORDER SUPPORT",
    description: "Free U.S. shipping over $39, $5.99 international shipping, import duties, delivery times, tracking, our 60-day risk-free guarantee, returns and the 1-year Vitacrux warranty.",
    intro: "Last updated: December 19, 2026. We ship to the United States (except Hawaii and Alaska) and most countries worldwide. Free U.S. shipping over $39, a 60-day risk-free guarantee and a 1-year warranty on every piece.",
    sections: [
      { id: "shipping", title: "Shipping", text: "We ship to the United States and to most countries worldwide. Within the United States, we do not ship to Hawaii or Alaska.", bullets: [
        "United States: free standard shipping on orders of $39 or more. Orders under $39 ship for a flat $4.99.",
        "International: a flat $5.99 on every order.",
        "Orders are processed within 1–3 business days.",
        "U.S. delivery usually takes 5–12 business days after your order ships. International delivery usually takes 7–20 business days, depending on the destination and customs.",
        "International orders may be subject to import duties, taxes or customs fees set by the destination country. These are not included in our prices or shipping cost, are paid by the recipient, and may be collected by the carrier on delivery. Check with your local customs office if you are unsure.",
        "Orders with several items may arrive in separate packages.",
        "Please check your shipping address before paying. Contact us right away if you need to change it.",
      ], more: ["The shipping options and final shipping cost for your address are shown at checkout.", "We do not ship to Hawaii or Alaska.", "We cannot ship to countries under U.S. or international sanctions, including Belarus, Cuba, Iran, North Korea, Russia and Syria."] },
      { id: "tracking", title: "Tracking your order", text: "When your order ships, we email you a tracking number. If you have an account, you can also sign in and open Order history to see the carrier, tracking number and a link to the carrier's website. Tracking can take a day or two to update after the label is created." },
      { id: "cancel", title: "Changing or cancelling an order", text: "If your order has not shipped yet, we can change or cancel it. Email service@vitacrux.com with your order number as soon as possible. Once an order has shipped, you can return it under our 60-day guarantee instead." },
      { id: "delivery-help", title: "Lost, late or damaged packages", text: "If your package arrives damaged, contains the wrong item, or tracking has not updated for 10 business days (15 business days for international orders), email us with your order number and, for damage, a photo. We will send a replacement or issue a refund at no extra cost to you. Please contact us within 30 days of the expected delivery date." },
      { id: "guarantee", title: "60-day risk-free guarantee", text: "We want you to love your Vitacrux jewelry. If you are not happy with it for any reason, you can return it within 60 days of delivery for a refund or an exchange.", bullets: [
        "New, unworn items in their original packaging can be returned within 60 days.",
        "Worn items: as part of our guarantee, each customer may return one worn item for a refund.",
        "Prefer a different size, color or style? Exchanges are free within the 60 days.",
      ] },
      { id: "returns", title: "How to return an item", text: "Returns are free for customers in the United States. Customers outside the United States pay for return postage, unless the return is because of our error, such as a damaged, defective or incorrect item.", bullets: [
        "Email service@vitacrux.com with your order number, the item you want to return, and whether you would like a refund or an exchange.",
        "In the United States: once your return is approved, we email you a prepaid return label and packing instructions. Pack the item securely, attach the label and drop it off with the carrier.",
        "Outside the United States: once your return is approved, we email you packing instructions. Send the item with a tracked postal service and keep the receipt. If the return is because of our error, we refund your return postage.",
      ], more: ["Return address: Vitacrux Returns, 2225 Grant Ave, San Lorenzo, CA 94580, United States. Please contact us before sending a package, so we can match it to your order. Do not send returns to any other address."] },
      { id: "refunds", title: "Refunds", text: "When your return arrives, we inspect it and email you to confirm. Approved refunds are issued to your original payment method within 7 business days. Your bank or card issuer may take a few extra days to show the credit.", more: ["Shipping charges paid on the original order are not refunded, unless the return is because of our error, such as a damaged, defective or incorrect item."] },
      { id: "warranty", title: "1-year warranty", text: "Every Vitacrux piece is covered against defects in materials and workmanship for 1 year from delivery. If a clasp breaks, a magnet comes loose or a link or pin fails during normal wear, email us with your order number and a photo, and we will repair or replace it free of charge, including shipping. If the item is no longer available, we will offer a similar piece or a refund.", more: ["The warranty does not cover loss, accidental damage or misuse, or the natural darkening (patina) of copper, which is normal and can be cleaned. See our Jewelry Care Guide for tips."], links: [{ label: "Jewelry Care Guide", href: "/pages/care-instructions" }] },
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
        more: ["Jewelry magnets are commonly neodymium or ferrite. Vitacrux copper bracelets, cuffs and rings use neodymium magnets, a compact type of rare-earth magnet, and each magnet is rated at 3,500 gauss. Listings often quote a gauss rating, a unit of magnetic field strength. A gauss figure describes the magnet itself, usually measured at its surface; the field weakens quickly with distance, and a higher number does not indicate any effect on the body."] },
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
    title: "Privacy Policy", eyebrow: "YOUR INFORMATION",
    description: "How Vitacrux collects, uses and protects your personal information, including Google sign-in, analytics, advertising cookies and your privacy rights.",
    intro: "Last updated: December 19, 2026. This policy explains what personal information Vitacrux collects when you visit vitacrux.com, create an account or place an order, how we use it, and the choices you have.",
    sections: [
      { id: "who-we-are", title: "Who we are", text: "Vitacrux is operated by Vitacrux Ltd Co., a company registered in Hong Kong, with its registered address at 8/F, Kai Tak Factory Building, No. 99 King Fuk Street, San Po Kong, Kowloon, Hong Kong. In this policy, \"Vitacrux\", \"we\" and \"us\" mean that company. For any privacy question, email service@vitacrux.com." },
      { id: "information", title: "Information we collect", text: "We collect information in three ways:", bullets: [
        "Information you give us: your name, email address and password when you create an account; contact details, billing and shipping addresses and order details when you check out; and anything you include when you email us or sign up for our newsletter.",
        "Information from Google sign-in: if you choose \"Sign in with Google\", Google shares your name and email address with us. We do not receive your Google password, contacts, files or any other Google account data.",
        "Information collected automatically: when you browse the site, we and our analytics and advertising partners use cookies, pixels and similar technologies to collect device and browser details, IP address, approximate location, pages viewed, links clicked, referring pages and purchase events.",
      ], more: ["Payment card details are entered directly into fields provided by our payment processor, Stripe. Vitacrux never receives or stores your full card number."] },
      { id: "use", title: "How we use your information", text: "We use personal information to:", bullets: [
        "Create and secure your account, including signing you in with Google.",
        "Process, ship and track your orders, handle returns and warranty requests, and provide customer support.",
        "Send order and account emails, and, if you opt in, marketing emails you can unsubscribe from at any time.",
        "Understand how the site is used and improve our products, pages and checkout.",
        "Measure and personalize advertising, including ads shown on Google and Meta platforms.",
        "Prevent fraud, keep the site secure and comply with legal, tax and accounting obligations.",
      ] },
      { id: "google-data", title: "Google user data", text: "When you sign in with Google, we request only your name and email address. We use this information solely to create and sign in to your Vitacrux account and to contact you about your account and orders. We do not sell Google user data, use it for advertising, or share it with third parties except as needed to operate the service or comply with the law.", more: ["Vitacrux's use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. You can remove Vitacrux's access at any time in your Google Account under Security, Third-party apps with account access."] },
      { id: "sharing", title: "How we share information", text: "We do not sell your personal information for money. We share it only with:", bullets: [
        "Service providers that run the store for us: website hosting, WooCommerce order management, Stripe for payments, Brevo for email, and shipping carriers for delivery.",
        "Analytics and advertising partners, such as Google Analytics, Google Ads and Meta (Facebook and Instagram), which receive information collected by cookies and pixels on our site. When you place an order, we also send Meta the purchase (order value and items) together with your email address, phone number, name and address in hashed (one-way encrypted) form, so Meta can measure which ads lead to purchases. We do not send this if your browser sends a Global Privacy Control signal.",
        "Authorities or other parties when required by law, to protect our rights or users, or as part of a merger, acquisition or sale of the business.",
      ], more: ["Under some U.S. state laws, sharing cookie and pixel data with advertising partners for targeted advertising may be considered a \"sale\" or \"sharing\" of personal information. You can opt out as described below."] },
      { id: "cookies", title: "Cookies, analytics and advertising", text: "Essential cookies keep you signed in, remember your cart and protect checkout. They cannot be turned off without breaking these features. Analytics and advertising cookies are optional, and you can control them in several ways:", bullets: [
        "Turn on Global Privacy Control (GPC) in your browser. We treat a GPC signal as a request to opt out of targeted advertising for that browser.",
        "Block or delete cookies in your browser settings.",
        "Use Google's Ads Settings (adssettings.google.com) and the Google Analytics opt-out browser add-on (tools.google.com/dlpage/gaoptout).",
        "Manage your ad preferences in your Facebook or Instagram settings.",
      ] },
      { id: "retention", title: "How long we keep information", text: "We keep personal information only as long as needed for the purposes above:", bullets: [
        "Account information: until you delete your account or ask us to delete it.",
        "Order and transaction records: up to 7 years, to meet tax, accounting and legal requirements.",
        "Newsletter information: until you unsubscribe, plus a suppression record so we do not email you again.",
        "Analytics data: up to 14 months.",
      ] },
      { id: "rights", title: "Your rights and choices", text: "Depending on where you live, you may have the right to access the personal information we hold about you, correct it, delete it, receive a copy of it, and opt out of targeted advertising or the \"sale\" or \"sharing\" of your information.", more: [
        "California residents: under the California Consumer Privacy Act (CCPA), as amended, you have the rights listed above, including the right to know the categories of personal information we collect, use and disclose, and the right to limit the use of sensitive personal information. We collect identifiers, customer records, commercial information, internet activity and approximate geolocation, as described in this policy. We do not collect sensitive personal information, and we will not discriminate against you for using your rights.",
        "To make a request, email service@vitacrux.com with the subject \"Privacy request\". We will verify your identity using information connected to your account or order, and respond within 45 days. You may use an authorized agent; we may ask the agent for proof of authorization.",
      ] },
      { id: "children", title: "Children's privacy", text: "Our site is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has given us personal information, contact us and we will delete it." },
      { id: "security", title: "Security and international transfers", text: "We protect information with encrypted connections (HTTPS), access controls and reputable service providers. No method of transmission or storage is completely secure. Vitacrux is operated from Hong Kong, and our servers and several providers are located in the United States, so your information may be processed in Hong Kong, the United States and other countries where our providers operate." },
      { id: "changes", title: "Changes and contact", text: "We may update this policy from time to time. The \"Last updated\" date at the top shows when it last changed, and significant changes will be highlighted on this page. Questions or requests: service@vitacrux.com." },
    ],
  },
  "terms-conditions": {
    title: "Terms & Conditions", eyebrow: "SHOPPING WITH VITACRUX",
    description: "The terms that apply when you use vitacrux.com, create an account or buy Vitacrux jewelry.",
    intro: "Last updated: December 14, 2026. These terms apply when you use vitacrux.com, create an account or place an order. By using the site, you agree to them.",
    sections: [
      { id: "about", title: "About these terms", text: "The site is operated by Vitacrux Ltd Co., a company registered in Hong Kong, with its registered address at 8/F, Kai Tak Factory Building, No. 99 King Fuk Street, San Po Kong, Kowloon, Hong Kong (\"Vitacrux\", \"we\", \"us\"). Our Privacy Policy explains how we handle personal information and forms part of these terms." },
      { id: "account", title: "Your account", text: "You must be at least 18, or have a parent or guardian's permission, to place an order. You can create an account with an email address and password or sign in with Google. Keep your login details private and your contact and delivery information accurate. You are responsible for activity under your account, and you can ask us to close it at any time." },
      { id: "orders", title: "Orders, pricing and payment", text: "Prices are shown in U.S. dollars. Your order is an offer to buy; it is accepted when we ship it and send a shipping confirmation. We may decline or cancel an order, for example if an item is out of stock, a price or description contains an obvious error, or we suspect fraud. If we cancel after payment, we refund you in full.", more: ["Payments are processed securely by Stripe. Any sales tax, duties or import charges that apply are shown at checkout or are payable by the recipient."] },
      { id: "shipping-returns", title: "Shipping, returns and warranty", text: "Delivery options, our 60-day guarantee and our 1-year warranty are described on the Shipping & Returns page, which forms part of these terms. Risk of loss passes to you when the parcel is delivered.", links: [{ label: "Shipping & Returns", href: "/pages/shipping-returns" }] },
      { id: "products", title: "Product information", text: "We describe and photograph our jewelry as accurately as we can, but colors may look different on your screen, handmade details vary slightly, and copper naturally develops a patina over time. Our jewelry is sold as jewelry, not as a medical device. It is not intended to diagnose, treat, cure or prevent any disease, and no therapeutic result is promised. Do not wear magnetic jewelry if you have a pacemaker, defibrillator, insulin pump or other implanted electronic device.", links: [{ label: "Product Disclaimer", href: "/pages/disclaimer" }] },
      { id: "use", title: "Using the site", text: "Do not misuse the site: no unlawful use, no attempts to interfere with its security or operation, no automated scraping or bulk account creation, and no misuse of other customers' information. All site content, including text, photos, logos and designs, belongs to Vitacrux or its licensors and may not be copied for commercial use without permission." },
      { id: "liability", title: "Warranties and liability", text: "Apart from the guarantee and warranty described on the Shipping & Returns page and any rights you have by law, the site and products are provided \"as is\". To the fullest extent permitted by law, Vitacrux is not liable for indirect or consequential losses, and our total liability for any claim related to an order is limited to the amount you paid for that order.", more: ["Nothing in these terms limits any rights you have as a consumer that cannot be limited by law."] },
      { id: "law", title: "Governing law and disputes", text: "If you live in the United States, these terms are governed by the laws of the State of California, and disputes will be resolved in the state or federal courts located in California. If you live outside the United States, these terms are governed by the laws of the Hong Kong Special Administrative Region, and disputes will be resolved in the courts of Hong Kong.", more: ["Either party may bring a claim in small claims court where eligible. Before starting a formal claim, please contact us at service@vitacrux.com so we can try to resolve the issue first."] },
      { id: "changes", title: "Changes and contact", text: "We may update these terms from time to time. The version shown when you place an order applies to that order. Questions: service@vitacrux.com." },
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
  { category: "Orders", question: "How much is shipping?", answer: "In the United States, shipping is free on orders of $39 or more and $4.99 below that. We do not ship to Hawaii or Alaska. International orders ship for a flat $5.99. Import duties or taxes may apply in your country; they are not included and are paid by the recipient on delivery. The final shipping cost for your address is shown at checkout.", href: "/pages/shipping-returns", label: "Shipping information" },
  { category: "Orders", question: "How long does delivery take?", answer: "Orders are processed within 1–3 business days, and standard U.S. delivery usually takes 5–12 business days after shipping. International delivery usually takes 7–20 business days, depending on the destination and customs. We email you a tracking number when your order ships.", href: "/pages/shipping-returns", label: "Shipping information" },
  { category: "Orders", question: "What is your return policy?", answer: "You can return new, unworn items within 60 days of delivery, and each customer may also return one worn item under our 60-day risk-free guarantee. U.S. returns are free: email us and we send a prepaid label. Outside the U.S., you pay return postage unless the return is because of our error. Refunds are issued within 7 business days of receiving the return.", href: "/pages/shipping-returns#guarantee", label: "60-day guarantee" },
  { category: "Orders", question: "Is there a warranty?", answer: "Yes. Every piece has a 1-year warranty against defects in materials and workmanship, such as a broken clasp or a loose magnet. We repair or replace it free of charge, including shipping.", href: "/pages/shipping-returns#warranty", label: "Warranty details" },
  { category: "Fit & care", question: "Can I resize my bracelet?", answer: "Compatible link bracelets can be adjusted by removing links with a suitable tool. Cuffs and other link mechanisms need their own instructions. Check the product description and ask us if you are unsure.", href: "/pages/resize-bracelet", label: "Read the sizing guide" },
  { category: "Fit & care", question: "Can I shower or swim with my jewelry?", answer: "Remove the jewelry before showering or swimming. Keep it away from chlorine, cleaning chemicals, perfume, and prolonged moisture.", href: "/pages/care-instructions", label: "Read the care guide" },
  { category: "Fit & care", question: "Why does copper change color?", answer: "Copper can develop a surface patina with exposure to air, moisture, and wear. Clean gently with a soft cloth and follow the instructions for your particular finish." },
  { category: "Fit & care", question: "What kind of magnets do you use?", answer: "Our copper bracelets, cuffs and rings use small neodymium magnets, set into the inside of the links or at the ends of a cuff. Neodymium is a compact rare-earth magnet, and each magnet is rated at 3,500 gauss, measured at its surface. As with any magnetic jewelry, do not wear it if you have a pacemaker, defibrillator, insulin pump or other implanted electronic device.", href: "/pages/what-is-magnetic-therapy#static-magnets", label: "About magnets in jewelry" },
  { category: "Account", question: "How do I save my delivery address?", answer: "Sign in, open Addresses, and save your billing and shipping details. Check the address again during checkout.", href: "/account/addresses", label: "Manage addresses" },
  { category: "Account", question: "Why have I not received a newsletter?", answer: "Check your inbox and spam folder for the subscription confirmation email and click its confirmation button. Registering an account alone does not subscribe you to marketing emails." },
  { category: "Account", question: "How do I unsubscribe?", answer: "Use the unsubscribe link in a marketing email. Unsubscribing from the newsletter does not close your customer account or stop necessary order emails." },
]
