package dev.haatly.ai;

import java.math.BigDecimal;
import java.util.regex.Pattern;

/** Pulls simple constraints like "under $100" out of natural-language queries. */
public final class QueryParser {
    private static final Pattern MAX_PRICE = Pattern.compile(
            "(?i)\\b(?:under|below|less than|max(?:imum)?|up to|<=?|cheaper than|within)\\s*\\$?\\s*(\\d+(?:\\.\\d{1,2})?)\\s*(?:usd|dollars|bucks)?");
    private static final Pattern BUDGET = Pattern.compile("(?i)(?:\\$\\s*(\\d+(?:\\.\\d{1,2})?)|(\\d+(?:\\.\\d{1,2})?)\\s*(?:usd|dollars|bucks))");

    public record Parsed(String query, BigDecimal maxPrice) {
    }

    private QueryParser() {
    }

    public static Parsed parse(String input) {
        if (input == null) return new Parsed("", null);
        var m = MAX_PRICE.matcher(input);
        BigDecimal max = null;
        var cleaned = input;
        if (m.find()) {
            max = new BigDecimal(m.group(1));
            cleaned = (input.substring(0, m.start()) + " " + input.substring(m.end()));
        }
        cleaned = cleaned.replaceAll("(?i)\\b(i need|i want|looking for|show me|find me|find|some|a|an|the|for|with|please|good|best)\\b", " ")
                .replaceAll("[^\\p{L}\\p{N}\\s-]", " ").replaceAll("\\s+", " ").trim();
        return new Parsed(cleaned, max);
    }

    /** Detects a budget anywhere in the text: "$500", "500 dollars", "under 300". */
    public static BigDecimal budget(String input) {
        var p = parse(input);
        if (p.maxPrice() != null) return p.maxPrice();
        var m = BUDGET.matcher(input);
        if (m.find()) return new BigDecimal(m.group(1) != null ? m.group(1) : m.group(2));
        return null;
    }
}
