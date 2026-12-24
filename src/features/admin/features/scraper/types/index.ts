export type ScraperRuleForm = {
    /** Absent until the server stores the rule. */
    id?: string;
    country_code: string;
    platform: string;
    type: string;
    min_price: number;
    max_price: number;
    is_active: boolean;
    /** Required by the table; Otodom pages are read without selectors and patterns. */
    item_selector: string;
    price_regex: string;
    sqm_regex: string;
    min_sqm: number;
    max_sqm: number;
};

export type ScraperRule = ScraperRuleForm & { id: string };
