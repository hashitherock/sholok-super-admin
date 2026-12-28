import { serviceItems } from "@/lib/nav-registry";

export type FieldValue = string | number | boolean;
export type FieldKind = "text" | "textarea" | "number" | "select" | "toggle";
export type FieldSpec = {
  key: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  options?: string[];
  min?: number;
  placeholder?: string;
};

export type ServiceRecord = {
  id: string;
  title: string;
  status: string;
  fields: Record<string, FieldValue>;
  createdAt: string;
  updatedAt: string;
};

export type ServiceWorkspace = {
  config: Record<string, FieldValue>;
  configUpdatedAt: string;
  records: ServiceRecord[];
};

export type WorkflowSample = {
  title: string;
  status: string;
  fields: Record<string, FieldValue>;
};

export type ServiceWorkflow = {
  purpose: string;
  collectionTitle: string;
  recordTitleLabel: string;
  recordFields: FieldSpec[];
  configTitle: string;
  configFields: FieldSpec[];
  statusOptions: string[];
  initialConfig: Record<string, FieldValue>;
  samples: WorkflowSample[];
  localLimit?: string;
};

const field = (
  key: string,
  label: string,
  kind: FieldKind = "text",
  options?: string[],
  required = true,
  min?: number,
  placeholder?: string,
): FieldSpec => ({
  key,
  label,
  kind,
  required,
  ...(options ? { options } : {}),
  ...(min === undefined ? {} : { min }),
  ...(placeholder === undefined ? {} : { placeholder }),
});

const config = (
  title: string,
  fields: FieldSpec[],
  initial: Record<string, FieldValue>,
) => ({ configTitle: title, configFields: fields, initialConfig: initial });

const workflows = {
  search: {
    purpose: "Search experience, categories, indexing rules and moderation preferences.",
    collectionTitle: "Search categories and rules",
    recordTitleLabel: "Category or rule name",
    recordFields: [field("recordType", "Record type", "select", ["Search category", "Indexing rule", "Interface setting", "Moderation rule"]), field("scope", "Scope"), field("priority", "Priority", "number", undefined, true, 0), field("rule", "Rule details", "textarea")],
    ...config("Search preferences", [field("defaultLanguage", "Default language", "select", ["English", "Bengali", "Korean"]), field("resultsPerPage", "Results per page", "number", undefined, true, 1), field("safeSearch", "Safe search", "select", ["Standard", "Strict", "Off"]), field("typoSuggestions", "Typo suggestions", "toggle")], { defaultLanguage: "English", resultsPerPage: 20, safeSearch: "Standard", typoSuggestions: true }),
    statusOptions: ["active", "review", "disabled"],
    samples: [
      { title: "Local services", status: "active", fields: { recordType: "Search category", scope: "Service discovery", priority: 1, rule: "Group local service results by category." } },
      { title: "Sensitive terms review", status: "review", fields: { recordType: "Moderation rule", scope: "All queries", priority: 2, rule: "Route flagged phrases to manual review." } },
    ],
  },
  mail: {
    purpose: "Mailbox policies, quota limits, account rules, templates and delivery readiness.",
    collectionTitle: "Mailbox policies and templates",
    recordTitleLabel: "Policy, mailbox or template name",
    recordFields: [field("recordType", "Record type", "select", ["Mailbox policy", "Email template", "Account policy", "Delivery configuration"]), field("scope", "Applies to"), field("quotaMb", "Quota (MB)", "number", undefined, true, 1), field("notes", "Policy notes", "textarea")],
    ...config("Mailbox and delivery policies", [field("defaultQuotaMb", "Default mailbox quota (MB)", "number", undefined, true, 1), field("accountApproval", "New account approval", "select", ["Manual review", "Automatic", "Invite only"]), field("forwardingAllowed", "Allow forwarding", "toggle"), field("deliveryReadiness", "Delivery configuration", "select", ["Not configured", "Local preview", "Needs review"])], { defaultQuotaMb: 1024, accountApproval: "Manual review", forwardingAllowed: false, deliveryReadiness: "Not configured" }),
    statusOptions: ["active", "review", "paused"],
    samples: [
      { title: "Standard mailbox", status: "active", fields: { recordType: "Mailbox policy", scope: "Individual accounts", quotaMb: 1024, notes: "Default storage policy." } },
      { title: "Welcome message", status: "review", fields: { recordType: "Email template", scope: "New accounts", quotaMb: 0, notes: "Template content is stored locally; nothing is sent." } },
    ],
    localLimit: "No email is sent and no delivery server is connected.",
  },
  news: {
    purpose: "Editorial publishers, contributors, news categories, articles and review decisions.",
    collectionTitle: "Editorial desk",
    recordTitleLabel: "Article, publisher or contributor",
    recordFields: [field("recordType", "Editorial record", "select", ["News article", "Publisher", "Contributor", "Editorial category"]), field("section", "News section"), field("publisher", "Publisher / contributor"), field("editor", "Assigned editor"), field("scheduledAt", "Planned publication", "text", undefined, false), field("featured", "Featured headline", "toggle")],
    ...config("Editorial workflow", [field("defaultSection", "Default section"), field("reviewRequired", "Require editorial review", "toggle"), field("headlineLimit", "Featured headline limit", "number", undefined, true, 1), field("readerComments", "Reader comments", "select", ["Moderated", "Closed", "Open with review"])], { defaultSection: "Local", reviewRequired: true, headlineLimit: 5, readerComments: "Moderated" }),
    statusOptions: ["draft", "editorial-review", "scheduled", "published", "rejected"],
    samples: [
      { title: "Community transport update", status: "editorial-review", fields: { recordType: "News article", section: "Local", publisher: "Sholok Editorial", editor: "Nadia Rahman", scheduledAt: "2026-11-03", featured: false } },
      { title: "Northline Press", status: "active", fields: { recordType: "Publisher", section: "Partner desk", publisher: "Northline Press", editor: "Kabir Islam", scheduledAt: "", featured: false } },
    ],
  },
  blog: {
    purpose: "Individual blogger profiles, blog posts, categories, comments and blog-specific review.",
    collectionTitle: "Blogger profiles and posts",
    recordTitleLabel: "Blog, post or blogger name",
    recordFields: [field("recordType", "Blog record", "select", ["Blogger profile", "Blog post", "Blog category", "Moderation case"]), field("blogger", "Blogger profile"), field("category", "Blog category"), field("comments", "Comment policy", "select", ["Moderated", "Closed", "Open"]), field("featured", "Featured post", "toggle")],
    ...config("Blog publishing rules", [field("defaultCategory", "Default category"), field("commentsDefault", "Default comments", "select", ["Moderated", "Closed", "Open"]), field("newBloggerReview", "Review new blogger profiles", "toggle"), field("featuredPostLimit", "Featured post limit", "number", undefined, true, 1)], { defaultCategory: "Personal journals", commentsDefault: "Moderated", newBloggerReview: true, featuredPostLimit: 8 }),
    statusOptions: ["draft", "review", "published", "hidden", "restricted"],
    samples: [
      { title: "Tania’s city notebook", status: "active", fields: { recordType: "Blogger profile", blogger: "Tania Akter", category: "Personal journals", comments: "Moderated", featured: false } },
      { title: "A quiet morning by the river", status: "review", fields: { recordType: "Blog post", blogger: "Tania Akter", category: "Travel notes", comments: "Moderated", featured: true } },
    ],
  },
  cafe: {
    purpose: "Community groups, boards, memberships, discussions, restrictions and reports.",
    collectionTitle: "Communities and discussions",
    recordTitleLabel: "Community, board or discussion",
    recordFields: [field("recordType", "Community record", "select", ["Community", "Discussion board", "Discussion", "Member restriction", "Report"]), field("owner", "Community owner"), field("board", "Board / topic"), field("members", "Member count", "number", undefined, true, 0), field("openReports", "Open reports", "number", undefined, true, 0), field("rules", "Community rule", "textarea")],
    ...config("Community and membership rules", [field("joinMode", "Default join mode", "select", ["Open", "Request to join", "Invite only"]), field("maximumMembers", "Default group limit", "number", undefined, true, 1), field("postReview", "Review reported discussions", "toggle"), field("restrictionPeriod", "Default restriction period", "select", ["24 hours", "7 days", "30 days", "Manual review"])], { joinMode: "Request to join", maximumMembers: 5000, postReview: true, restrictionPeriod: "7 days" }),
    statusOptions: ["open", "review", "restricted", "closed"],
    samples: [
      { title: "Riverside Neighbors", status: "open", fields: { recordType: "Community", owner: "Imran Hossain", board: "Neighborhood", members: 1240, openReports: 2, rules: "Member-led local community." } },
      { title: "Campus Exchange board", status: "review", fields: { recordType: "Discussion board", owner: "Sadia Karim", board: "Campus life", members: 386, openReports: 5, rules: "New posts require moderator review." } },
    ],
  },
  shopping: {
    purpose: "Customer-facing marketplace categories, products, storefront placement, promotions and shared orders.",
    collectionTitle: "Marketplace catalog and promotions",
    recordTitleLabel: "Product, category, promotion or coupon",
    recordFields: [field("recordType", "Marketplace record", "select", ["Product", "Category", "Promotion", "Coupon"]), field("category", "Shopping category"), field("price", "Listed price (৳)", "number", undefined, true, 0), field("inventory", "Available stock", "number", undefined, true, 0), field("discountPercent", "Discount (%)", "number", undefined, true, 0), field("placement", "Storefront placement")],
    ...config("Customer marketplace settings", [field("storefrontLayout", "Storefront layout", "select", ["Featured categories", "Seasonal collection", "New arrivals"]), field("listingReview", "New listing review", "select", ["Required", "Spot checks", "Not enabled"]), field("promotionSlot", "Promotion placement"), field("returnWindowDays", "Return window (days)", "number", undefined, true, 0)], { storefrontLayout: "Featured categories", listingReview: "Required", promotionSlot: "Marketplace home", returnWindowDays: 14 }),
    statusOptions: ["published", "pending-review", "paused", "retired"],
    samples: [
      { title: "Everyday essentials", status: "published", fields: { recordType: "Category", category: "Home & living", price: 0, inventory: 0, discountPercent: 0, placement: "Top navigation" } },
      { title: "Autumn home offer", status: "pending-review", fields: { recordType: "Promotion", category: "Home & living", price: 0, inventory: 0, discountPercent: 10, placement: "Seasonal collection" } },
    ],
  },
  "smart-store": {
    purpose: "Seller applications, independent store profiles, vendor listings, commission and settlement tracking.",
    collectionTitle: "Seller stores and vendor records",
    recordTitleLabel: "Seller, store or vendor listing",
    recordFields: [field("recordType", "Seller-side record", "select", ["Seller application", "Store profile", "Vendor listing", "Commission rule", "Settlement note"]), field("sellerId", "Seller ID"), field("storeName", "Store name"), field("category", "Store category"), field("commissionPercent", "Commission (%)", "number", undefined, true, 0), field("settlementCycle", "Settlement cycle", "select", ["Weekly", "Twice monthly", "Monthly"])],
    ...config("Seller onboarding and store policy", [field("applicationReview", "Seller application review", "select", ["Manual approval", "Document review", "Paused"]), field("defaultCommission", "Default commission (%)", "number", undefined, true, 0), field("settlementCycle", "Default settlement cycle", "select", ["Weekly", "Twice monthly", "Monthly"]), field("listingApproval", "Vendor listing approval", "toggle")], { applicationReview: "Manual approval", defaultCommission: 8, settlementCycle: "Monthly", listingApproval: true }),
    statusOptions: ["application", "active", "review", "suspended", "closed"],
    samples: [
      { title: "Greenway Goods", status: "review", fields: { recordType: "Seller application", sellerId: "SELL-1042", storeName: "Greenway Goods", category: "Home & living", commissionPercent: 8, settlementCycle: "Monthly" } },
      { title: "North Loom Store", status: "active", fields: { recordType: "Store profile", sellerId: "SELL-1018", storeName: "North Loom Store", category: "Apparel", commissionPercent: 7.5, settlementCycle: "Twice monthly" } },
    ],
  },
  pay: {
    purpose: "Payment method configuration, local transaction register, refund requests and risk review.",
    collectionTitle: "Payment methods and operations",
    recordTitleLabel: "Payment method, refund or risk case",
    recordFields: [field("recordType", "Payment record", "select", ["Payment method", "Refund request", "Risk flag", "Payment policy"]), field("method", "Method / payment rail"), field("limit", "Configured limit (৳)", "number", undefined, true, 0), field("riskLevel", "Risk level", "select", ["Low", "Medium", "High"]), field("relatedTransaction", "Related transaction ID", "text", undefined, false), field("notes", "Operations notes", "textarea", undefined, false)],
    ...config("Payment operations policy", [field("enabledMethods", "Configured methods", "text", undefined, true, undefined, "e.g. card, wallet"), field("dailyLimit", "Daily policy limit (৳)", "number", undefined, true, 0), field("refundReview", "Refund review", "select", ["Manual approval", "Two reviewers", "Disabled"]), field("riskScreening", "Risk flags require review", "toggle")], { enabledMethods: "Wallet, card (configuration only)", dailyLimit: 250000, refundReview: "Manual approval", riskScreening: true }),
    statusOptions: ["configured", "review", "approved", "declined", "disabled"],
    samples: [
      { title: "Wallet configuration", status: "configured", fields: { recordType: "Payment method", method: "Wallet", limit: 50000, riskLevel: "Low", relatedTransaction: "", notes: "Configuration record only." } },
      { title: "Refund review R-208", status: "review", fields: { recordType: "Refund request", method: "Wallet", limit: 1800, riskLevel: "Medium", relatedTransaction: "T-8001", notes: "Linked to a fictional local transaction record." } },
    ],
    localLimit: "No payment, refund or money transfer is processed.",
  },
  maps: {
    purpose: "Place listings, location categories, owner requests, reviews and geographic reports.",
    collectionTitle: "Places and listing reviews",
    recordTitleLabel: "Place, category, owner request or report",
    recordFields: [field("recordType", "Place record", "select", ["Business listing", "Place category", "Owner request", "Place review", "Place report"]), field("category", "Place category"), field("location", "Location / area"), field("owner", "Contributor / owner"), field("verification", "Verification state", "select", ["Unverified", "Claim submitted", "Verified", "Needs review"]), field("notes", "Listing notes", "textarea", undefined, false)],
    ...config("Maps listing preferences", [field("defaultRegion", "Default region"), field("listingReview", "New listing review", "select", ["Required", "Community assisted", "Paused"]), field("ownerClaims", "Owner claim workflow", "toggle"), field("reviewThreshold", "Flagged reviews to queue", "number", undefined, true, 1)], { defaultRegion: "Dhaka", listingReview: "Required", ownerClaims: true, reviewThreshold: 2 }),
    statusOptions: ["pending-review", "verified", "needs-owner", "restricted", "rejected"],
    samples: [
      { title: "Shapla Community Library", status: "verified", fields: { recordType: "Business listing", category: "Community services", location: "Dhanmondi, Dhaka", owner: "Local contributor", verification: "Verified", notes: "Fictional place listing." } },
      { title: "Old Town market row", status: "pending-review", fields: { recordType: "Owner request", category: "Shopping", location: "Old Dhaka", owner: "Owner claim queue", verification: "Claim submitted", notes: "Awaiting local review." } },
    ],
  },
  "knowledge-in": {
    purpose: "Structured questions and answers, expert contributors, topic categories and answer review.",
    collectionTitle: "Questions, answers and experts",
    recordTitleLabel: "Question, answer, expert or report",
    recordFields: [field("recordType", "Q&A record", "select", ["Question", "Answer", "Expert profile", "Topic", "Reported content"]), field("topic", "Topic category"), field("asker", "Question author"), field("expert", "Assigned expert"), field("relatedQuestion", "Related question ID", "text", undefined, false), field("quality", "Answer quality", "select", ["Unreviewed", "Helpful", "Needs revision", "Accepted"])],
    ...config("Q&A contribution rules", [field("questionCategories", "Default topic categories"), field("expertBadge", "Expert badge review", "select", ["Manual approval", "Evidence review", "Disabled"]), field("answerApproval", "New answer approval", "select", ["Community and moderator", "Moderator only", "Community voting"]), field("reportedContentQueue", "Queue reported content", "toggle")], { questionCategories: "Learning, Community, Technology", expertBadge: "Evidence review", answerApproval: "Moderator only", reportedContentQueue: true }),
    statusOptions: ["open", "answer-review", "answered", "accepted", "reported", "closed"],
    samples: [
      { title: "How can I update a saved address?", status: "open", fields: { recordType: "Question", topic: "Accounts", asker: "U-1012", expert: "Unassigned", relatedQuestion: "", quality: "Unreviewed" } },
      { title: "Verified language contributor", status: "active", fields: { recordType: "Expert profile", topic: "Languages", asker: "Contributor profile", expert: "Priya Das", relatedQuestion: "", quality: "Helpful" } },
    ],
  },
  webtoon: {
    purpose: "Webtoon creators, episodic comic series, release schedules, age ratings and moderation.",
    collectionTitle: "Webtoon series and episodes",
    recordTitleLabel: "Series, episode, creator or moderation case",
    recordFields: [field("recordType", "Webtoon record", "select", ["Webtoon series", "Episode", "Creator", "Publication slot", "Moderation case"]), field("creator", "Artist / creator"), field("series", "Webtoon series"), field("episodeNumber", "Episode number", "number", undefined, false, 1), field("releaseDate", "Planned release", "text", undefined, false), field("ageRating", "Age rating", "select", ["All ages", "Teen", "Mature"]), field("notes", "Editorial notes", "textarea", undefined, false)],
    ...config("Episode publishing schedule", [field("defaultRating", "Default age rating", "select", ["All ages", "Teen", "Mature"]), field("scheduleWindow", "Schedule window", "select", ["Weekly", "Twice weekly", "Flexible"]), field("creatorReview", "Review new creator profiles", "toggle"), field("moderationQueue", "Hold reported episodes", "toggle")], { defaultRating: "Teen", scheduleWindow: "Weekly", creatorReview: true, moderationQueue: true }),
    statusOptions: ["draft", "scheduled", "review", "published", "held", "retired"],
    samples: [
      { title: "Lanterns at Dawn", status: "published", fields: { recordType: "Webtoon series", creator: "Mitu Rahman", series: "Lanterns at Dawn", episodeNumber: 12, releaseDate: "2026-10-28", ageRating: "Teen", notes: "Fictional comic series record; no media is distributed." } },
      { title: "Lanterns at Dawn — Episode 13", status: "scheduled", fields: { recordType: "Episode", creator: "Mitu Rahman", series: "Lanterns at Dawn", episodeNumber: 13, releaseDate: "2026-11-04", ageRating: "Teen", notes: "Schedule record only." } },
    ],
  },
  series: {
    purpose: "Books, e-books, web novels, comics and serialized catalog access configuration.",
    collectionTitle: "Series catalog and access rules",
    recordTitleLabel: "Catalog item, creator, publisher or rule",
    recordFields: [field("recordType", "Catalog record", "select", ["Book", "E-book", "Web novel", "Comic", "Creator", "Publisher", "Access rule"]), field("creator", "Author / creator"), field("publisher", "Publisher"), field("category", "Catalog category"), field("access", "Access model", "select", ["Open", "Preview", "Restricted", "Paid access (configuration only)"]), field("chapters", "Chapters / parts", "number", undefined, true, 0)],
    ...config("Catalog and access preferences", [field("defaultFormat", "Default format", "select", ["Book", "E-book", "Web novel", "Comic"]), field("previewParts", "Preview parts", "number", undefined, true, 0), field("newPublisherReview", "Review new publishers", "toggle"), field("accessPolicy", "Default access policy", "select", ["Open", "Preview first", "Restricted review"])], { defaultFormat: "Web novel", previewParts: 3, newPublisherReview: true, accessPolicy: "Preview first" }),
    statusOptions: ["draft", "catalog-review", "available", "restricted", "archived"],
    samples: [
      { title: "The Glass Orchard", status: "available", fields: { recordType: "Web novel", creator: "Arin Chowdhury", publisher: "Northline Books", category: "Fiction", access: "Preview", chapters: 28 } },
      { title: "Small Press Collection", status: "catalog-review", fields: { recordType: "Publisher", creator: "Publisher desk", publisher: "Small Press Collection", category: "Literature", access: "Restricted", chapters: 0 } },
    ],
  },
  "tv-videos": {
    purpose: "Video creators and channels, publication reviews, ratings, schedules and reports.",
    collectionTitle: "Channels and video catalog",
    recordTitleLabel: "Video, channel, creator or report",
    recordFields: [field("recordType", "Video record", "select", ["Video", "Channel", "Creator", "Review report"]), field("channel", "Channel"), field("creator", "Creator"), field("rating", "Content rating", "select", ["All audiences", "Teen", "Mature"]), field("scheduledAt", "Planned publication", "text", undefined, false), field("reviewNotes", "Review notes", "textarea", undefined, false)],
    ...config("Channel and playback policies", [field("defaultRating", "Default content rating", "select", ["All audiences", "Teen", "Mature"]), field("newChannelReview", "Review new channels", "toggle"), field("commentsPolicy", "Comments", "select", ["Moderated", "Closed", "Creator managed"]), field("featuredSlots", "Featured programming slots", "number", undefined, true, 0)], { defaultRating: "All audiences", newChannelReview: true, commentsPolicy: "Moderated", featuredSlots: 6 }),
    statusOptions: ["draft", "review", "scheduled", "published", "held", "removed"],
    samples: [
      { title: "City Makers", status: "active", fields: { recordType: "Channel", channel: "City Makers", creator: "Omar Rahman", rating: "All audiences", scheduledAt: "", reviewNotes: "Channel profile record." } },
      { title: "A walk through old Dhaka", status: "review", fields: { recordType: "Video", channel: "City Makers", creator: "Omar Rahman", rating: "All audiences", scheduledAt: "2026-11-06", reviewNotes: "Editorial review pending." } },
    ],
  },
  music: {
    purpose: "Artist and publisher profiles, track and album metadata, playlists and licensing review.",
    collectionTitle: "Artists, albums and music metadata",
    recordTitleLabel: "Artist, album, track, playlist or license record",
    recordFields: [field("recordType", "Music record", "select", ["Artist", "Album", "Track", "Playlist", "License record"]), field("artist", "Artist"), field("album", "Album"), field("publisher", "Publisher"), field("license", "License status", "select", ["Pending metadata", "Review required", "Cleared in record", "Expired"]), field("reviewNotes", "Metadata review", "textarea", undefined, false)],
    ...config("Music catalog rules", [field("defaultPublisherReview", "Review new publishers", "toggle"), field("licenseMetadataRequired", "Require license metadata", "toggle"), field("playlistCuration", "Playlist curation", "select", ["Editorial only", "Editorial and creator", "Paused"]), field("chartWindow", "Chart reporting window", "select", ["7 days", "30 days", "90 days"])], { defaultPublisherReview: true, licenseMetadataRequired: true, playlistCuration: "Editorial only", chartWindow: "30 days" }),
    statusOptions: ["metadata-review", "license-review", "approved", "restricted", "archived"],
    samples: [
      { title: "Riverglass Sessions", status: "approved", fields: { recordType: "Album", artist: "Nadia Hossain", album: "Riverglass Sessions", publisher: "Vibe Editorial", license: "Cleared in record", reviewNotes: "Metadata only; audio is not streamed or delivered." } },
      { title: "Late-night acoustic", status: "metadata-review", fields: { recordType: "Playlist", artist: "Editorial team", album: "Various artists", publisher: "Vibe Editorial", license: "Review required", reviewNotes: "Playlist curation record." } },
    ],
    localLimit: "This interface stores music metadata only; it does not stream or distribute audio.",
  },
  translator: {
    purpose: "Supported-language pairs, translation interface preferences, usage policies and configuration status.",
    collectionTitle: "Language pairs and translation policies",
    recordTitleLabel: "Language pair, policy or feedback record",
    recordFields: [field("recordType", "Translation record", "select", ["Language pair", "Interface setting", "Usage policy", "Quality feedback"]), field("sourceLanguage", "Source language"), field("targetLanguage", "Target language"), field("monthlyLimit", "Monthly usage limit", "number", undefined, true, 0), field("direction", "Translation direction", "select", ["Both directions", "Source to target", "Target to source"]), field("notes", "Configuration notes", "textarea", undefined, false)],
    ...config("Translator interface settings", [field("defaultSource", "Default source language"), field("defaultTarget", "Default target language"), field("interfaceMode", "Interface mode", "select", ["Side by side", "Compact", "Accessible large text"]), field("usagePolicy", "Usage policy", "select", ["Standard limit", "Restricted preview", "Review required"])], { defaultSource: "English", defaultTarget: "Bengali", interfaceMode: "Side by side", usagePolicy: "Standard limit" }),
    statusOptions: ["configured", "review", "paused", "retired"],
    samples: [
      { title: "English ↔ Bengali", status: "configured", fields: { recordType: "Language pair", sourceLanguage: "English", targetLanguage: "Bengali", monthlyLimit: 10000, direction: "Both directions", notes: "Configuration record only." } },
      { title: "Korean → English quality review", status: "review", fields: { recordType: "Quality feedback", sourceLanguage: "Korean", targetLanguage: "English", monthlyLimit: 0, direction: "Source to target", notes: "No translation request is sent." } },
    ],
    localLimit: "No translation API is called; these are language and interface settings only.",
  },
  dictionary: {
    purpose: "Dictionary languages, word and definition records, categories, editorial review and moderation.",
    collectionTitle: "Dictionary entries and editorial queue",
    recordTitleLabel: "Word, language, category or report",
    recordFields: [field("recordType", "Dictionary record", "select", ["Word entry", "Definition", "Language", "Category", "Moderation report"]), field("language", "Dictionary language"), field("partOfSpeech", "Part of speech", "select", ["Noun", "Verb", "Adjective", "Adverb", "Phrase", "Other"]), field("definition", "Definition", "textarea"), field("category", "Word category"), field("reviewer", "Editorial reviewer")],
    ...config("Dictionary editorial settings", [field("defaultLanguage", "Default language"), field("entryReview", "Review new entries", "toggle"), field("wordOfDay", "Word-of-the-day selection", "select", ["Editorial", "Rotating approved entry", "Disabled"]), field("moderationQueue", "Queue reported definitions", "toggle")], { defaultLanguage: "Bengali", entryReview: true, wordOfDay: "Editorial", moderationQueue: true }),
    statusOptions: ["draft", "editorial-review", "approved", "reported", "archived"],
    samples: [
      { title: "আলো", status: "approved", fields: { recordType: "Word entry", language: "Bengali", partOfSpeech: "Noun", definition: "Light; a source or presence of illumination.", category: "Everyday words", reviewer: "Dictionary desk" } },
      { title: "সাহস", status: "editorial-review", fields: { recordType: "Word entry", language: "Bengali", partOfSpeech: "Noun", definition: "Courage; the ability to face difficulty.", category: "Character", reviewer: "Nadia Rahman" } },
    ],
  },
  finance: {
    purpose: "Financial data-source records, provider roles, update status, local reports and configuration.",
    collectionTitle: "Financial sources and report definitions",
    recordTitleLabel: "Provider, role, update status or report",
    recordFields: [field("recordType", "Finance record", "select", ["Data provider", "Provider role", "Update status", "Financial report"]), field("provider", "Provider / owner"), field("role", "Provider role"), field("approval", "Approval state", "select", ["Not reviewed", "Review pending", "Approved for configuration", "Paused"]), field("lastUpdate", "Last update label"), field("reportType", "Report type", "select", ["Service summary", "Transaction summary", "Trend summary"])],
    ...config("Financial data and reporting", [field("sourceMode", "Data source mode", "select", ["Local records only", "Provider setup pending", "Paused"]), field("providerApproval", "New provider review", "toggle"), field("reportCurrency", "Report currency", "select", ["BDT (৳)", "USD ($)", "EUR (€)"]), field("reportWindow", "Default report window", "select", ["7 days", "30 days", "90 days"])], { sourceMode: "Local records only", providerApproval: true, reportCurrency: "BDT (৳)", reportWindow: "30 days" }),
    statusOptions: ["configured", "review", "approved", "paused", "retired"],
    samples: [
      { title: "Local transaction summary", status: "configured", fields: { recordType: "Financial report", provider: "Browser-local records", role: "Read-only summary", approval: "Approved for configuration", lastUpdate: "Local sample snapshot", reportType: "Transaction summary" } },
      { title: "Provider review queue", status: "review", fields: { recordType: "Data provider", provider: "Provider setup desk", role: "Financial data source", approval: "Review pending", lastUpdate: "Not connected", reportType: "Service summary" } },
    ],
    localLimit: "No live market prices or verified financial data are retrieved.",
  },
  sports: {
    purpose: "Sports categories, leagues, teams, event schedules and editorial moderation.",
    collectionTitle: "Leagues, teams and event schedule",
    recordTitleLabel: "Sport, league, team, event or report",
    recordFields: [field("recordType", "Sports record", "select", ["Sport category", "League", "Team", "Event", "Editorial report"]), field("sport", "Sport category"), field("league", "League"), field("homeTeam", "Home team"), field("awayTeam", "Away team"), field("scheduledAt", "Scheduled time", "text", undefined, false), field("editorialStatus", "Editorial review", "select", ["Not reviewed", "In review", "Approved", "Needs correction"])],
    ...config("Sports editorial configuration", [field("defaultSport", "Default sports category"), field("eventReview", "Review new event records", "toggle"), field("featuredEvents", "Featured event slots", "number", undefined, true, 0), field("moderationQueue", "Queue reported sports content", "toggle")], { defaultSport: "Football", eventReview: true, featuredEvents: 4, moderationQueue: true }),
    statusOptions: ["draft", "scheduled", "review", "published", "postponed", "archived"],
    samples: [
      { title: "River League — Week 8", status: "scheduled", fields: { recordType: "Event", sport: "Football", league: "River League", homeTeam: "East Dhaka", awayTeam: "Northline FC", scheduledAt: "2026-11-08 16:00", editorialStatus: "In review" } },
      { title: "River League", status: "active", fields: { recordType: "League", sport: "Football", league: "River League", homeTeam: "Participating teams", awayTeam: "", scheduledAt: "2026 season", editorialStatus: "Approved" } },
    ],
    localLimit: "Events are editorial schedule records; live scores and real-time feeds are not provided.",
  },
  weather: {
    purpose: "Weather regions and locations, display preferences, measurement units and source readiness.",
    collectionTitle: "Weather regions and display profiles",
    recordTitleLabel: "Region, location, display profile or source",
    recordFields: [field("recordType", "Weather record", "select", ["Region", "Location", "Display profile", "Data source", "Alert display"]), field("region", "Region"), field("location", "Location"), field("temperatureUnit", "Temperature", "select", ["Celsius", "Fahrenheit"]), field("measurementUnits", "Measurements", "select", ["Metric", "Imperial"]), field("sourceStatus", "Source configuration", "select", ["Not configured", "Setup pending", "Local preview only"]), field("alerts", "Alert display", "toggle")],
    ...config("Weather display settings", [field("defaultRegion", "Default region"), field("temperatureUnit", "Temperature unit", "select", ["Celsius", "Fahrenheit"]), field("measurementUnits", "Measurement units", "select", ["Metric", "Imperial"]), field("alertDisplay", "Display regional alerts", "toggle")], { defaultRegion: "Dhaka Division", temperatureUnit: "Celsius", measurementUnits: "Metric", alertDisplay: true }),
    statusOptions: ["configured", "review", "source-pending", "paused"],
    samples: [
      { title: "Dhaka Division", status: "configured", fields: { recordType: "Region", region: "Dhaka Division", location: "Dhaka", temperatureUnit: "Celsius", measurementUnits: "Metric", sourceStatus: "Local preview only", alerts: true } },
      { title: "Chattogram coastal display", status: "source-pending", fields: { recordType: "Display profile", region: "Chattogram Division", location: "Chattogram", temperatureUnit: "Celsius", measurementUnits: "Metric", sourceStatus: "Not configured", alerts: true } },
    ],
    localLimit: "Weather preferences only; no live weather feed or forecast is retrieved.",
  },
  "my-account": {
    purpose: "Local account profile previews, login policies, role assignments, session records and verification status.",
    collectionTitle: "Account profiles and SSO policy records",
    recordTitleLabel: "Profile, policy, role assignment or session record",
    recordFields: [field("recordType", "Account record", "select", ["Account profile", "Login policy", "Role assignment", "Session / device", "Verification status"]), field("userId", "Linked local user ID"), field("accountStatus", "Account status", "select", ["Active", "Suspended", "Pending verification"]), field("role", "Assigned role"), field("linkedServices", "Linked services"), field("verification", "Verification state", "select", ["Not requested", "Pending", "Verified", "Needs review"]), field("sessionPolicy", "Session policy", "text", undefined, false)],
    ...config("Proposed sign-in and account policies", [field("defaultRole", "Default account role", "select", ["Member", "Contributor", "Publisher"]), field("sessionDurationHours", "Session duration (hours)", "number", undefined, true, 1), field("requireVerification", "Require account verification", "toggle"), field("signInMethods", "Sign-in method preferences", "select", ["Email preference", "Email and phone preference", "Managed SSO proposal"])], { defaultRole: "Member", sessionDurationHours: 24, requireVerification: true, signInMethods: "Email preference" }),
    statusOptions: ["active", "review", "pending-verification", "restricted", "closed"],
    samples: [
      { title: "U-1001 · Arin Rahman", status: "active", fields: { recordType: "Account profile", userId: "U-1001", accountStatus: "Active", role: "Member", linkedServices: "Search, Mail, Shopping", verification: "Verified", sessionPolicy: "Standard preview" } },
      { title: "U-1002 · Nadia Hossain", status: "review", fields: { recordType: "Verification status", userId: "U-1002", accountStatus: "Pending verification", role: "Contributor", linkedServices: "News, Blog", verification: "Pending", sessionPolicy: "Standard preview" } },
    ],
    localLimit: "This is a policy preview only. It does not authenticate users or connect an identity provider; never enter passwords or credentials.",
  },
} satisfies Record<string, ServiceWorkflow>;

export const serviceWorkflows = workflows;
export type ServiceWorkflowId = keyof typeof serviceWorkflows;

const canonicalIds = serviceItems.map((item) => item.serviceId).filter((id): id is string => Boolean(id));
if (canonicalIds.length !== 20 || Object.keys(serviceWorkflows).length !== canonicalIds.length || canonicalIds.some((id) => !Object.hasOwn(serviceWorkflows, id))) {
  throw new Error("Service workflows must match the 20 canonical service IDs.");
}

export function createInitialServiceWorkspaces(): Record<string, ServiceWorkspace> {
  const savedAt = "2026-11-01T00:00:00.000Z";
  return Object.fromEntries(Object.entries(serviceWorkflows).map(([id, definition]) => [
    id,
    {
      config: { ...definition.initialConfig },
      configUpdatedAt: savedAt,
      records: definition.samples.map((sample, index) => ({
        id: `${id}-${String(index + 1).padStart(3, "0")}`,
        title: sample.title,
        status: sample.status,
        fields: { ...sample.fields },
        createdAt: savedAt,
        updatedAt: savedAt,
      })),
    },
  ]));
}

export function fieldFormValues(fields: FieldSpec[], values: Record<string, FieldValue>) {
  return Object.fromEntries(fields.map((spec) => {
    const value = values[spec.key];
    const fallback = spec.kind === "select" ? spec.options?.[0] ?? "" : spec.kind === "toggle" ? false : "";
    return [spec.key, String(value ?? fallback)];
  }));
}

export function validateFieldValues(fields: FieldSpec[], input: Record<string, string>) {
  const errors: Record<string, string> = {};
  const values: Record<string, FieldValue> = {};
  for (const spec of fields) {
    const raw = input[spec.key] ?? "";
    if (spec.kind === "toggle") {
      values[spec.key] = raw === "true" || raw === "on";
      continue;
    }
    const trimmed = raw.trim();
    if (spec.required && !trimmed) {
      errors[spec.key] = `${spec.label} is required.`;
      continue;
    }
    if (!trimmed) {
      values[spec.key] = "";
      continue;
    }
    if (spec.kind === "number") {
      const number = Number(trimmed);
      if (!Number.isFinite(number) || (spec.min !== undefined && number < spec.min)) {
        errors[spec.key] = spec.min === undefined ? `Enter a valid ${spec.label.toLowerCase()}.` : `${spec.label} must be at least ${spec.min}.`;
        continue;
      }
      values[spec.key] = number;
      continue;
    }
    if (spec.kind === "select" && spec.options && !spec.options.includes(trimmed)) {
      errors[spec.key] = `Choose a valid ${spec.label.toLowerCase()}.`;
      continue;
    }
    values[spec.key] = trimmed;
  }
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const, values };
}

export function isServiceWorkflowId(id: string): id is ServiceWorkflowId {
  return Object.hasOwn(serviceWorkflows, id);
}