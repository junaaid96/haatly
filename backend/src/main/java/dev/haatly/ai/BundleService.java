package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import dev.haatly.catalog.dto.CatalogDtos.ProductSummary;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Pattern;

/**
 * "Build me a setup under $X": turns a need into item slots (via the LLM when available, otherwise a curated
 * heuristic) and greedily fills each slot with the most relevant in-stock product that fits the budget.
 */
@Service
public class BundleService {
    private static final Logger log = LoggerFactory.getLogger(BundleService.class);
    private static final Map<Pattern, List<String>> PLAYBOOK = new LinkedHashMap<>();
    static final int RELEVANT_PER_SLOT = 3;
    static final int MAX_SLOTS = 6;

    static {
        PLAYBOOK.put(Pattern.compile("(?i)office|work from home|wfh|remote work|desk setup|workspace"),
                List.of("standing desk", "ergonomic chair", "monitor", "keyboard", "desk lamp"));
        PLAYBOOK.put(Pattern.compile("(?i)gam(e|ing)|esports|stream"),
                List.of("gaming headset", "gaming mouse", "gaming keyboard", "controller"));
        PLAYBOOK.put(Pattern.compile("(?i)coffee|barista|espresso|brew"),
                List.of("coffee grinder", "gooseneck kettle", "pour-over", "mug"));
        PLAYBOOK.put(Pattern.compile("(?i)hik(e|ing)|camp(ing)?|trek|outdoor"),
                List.of("daypack", "tent", "insulated bottle", "rain jacket"));
        PLAYBOOK.put(Pattern.compile("(?i)gym|fitness|workout|exercise|yoga|home gym"),
                List.of("yoga mat", "dumbbells", "resistance bands", "insulated bottle"));
        PLAYBOOK.put(Pattern.compile("(?i)skin ?care|self[- ]care|glow|beauty"),
                List.of("cleanser", "serum", "moisturizer", "sunscreen"));
        PLAYBOOK.put(Pattern.compile("(?i)travel|trip|flight|commute"),
                List.of("noise cancelling headphones", "power bank", "daypack", "insulated bottle"));
        PLAYBOOK.put(Pattern.compile("(?i)stud(y|ent)|school|journal|writing|read"),
                List.of("notebook", "fountain pen", "planner", "desk lamp"));
    }

    public record BundlePlan(List<String> items) {
    }

    private final AiGateway ai;
    private final SmartSearchService search;

    public BundleService(AiGateway ai, SmartSearchService search) {
        this.ai = ai;
        this.search = search;
    }

    public Bundle build(String need, BigDecimal budget) {
        return build(need, budget, plan(need));
    }

    public Bundle build(String need, BigDecimal budget, List<String> items) {
        var effectiveBudget = budget != null ? budget : Optional.ofNullable(QueryParser.budget(need)).orElse(new BigDecimal("500"));
        var slots = items == null || items.isEmpty() ? heuristicPlan(need) : items.stream().limit(MAX_SLOTS).toList();
        // Only the best few matches per slot qualify (vector search always returns *something*).
        var options = new ArrayList<List<ProductSummary>>();
        for (var slot : slots) options.add(relevant(slot, search.candidates(slot, effectiveBudget, 10)));
        var best = optimise(options, effectiveBudget);
        var chosen = new ArrayList<BundleItem>();
        var unmatched = new ArrayList<String>();
        var total = BigDecimal.ZERO;
        for (int i = 0; i < slots.size(); i++) {
            var pick = best[i];
            if (pick == null) {
                unmatched.add(slots.get(i));
            } else {
                chosen.add(new BundleItem(pick, slots.get(i)));
                total = total.add(pick.price());
            }
        }
        return new Bundle(need, effectiveBudget, chosen, total, effectiveBudget.subtract(total), unmatched);
    }

    /**
     * Keeps candidates that lexically match the slot: those containing every term, else those naming its
     * head noun ("chair" in "ergonomic chair"), else any of its meaningful terms. Guards against semantic-search noise.
     */
    static List<ProductSummary> relevant(String slot, List<ProductSummary> candidates) {
        var terms = Arrays.stream(slot.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}]+"))
                .filter(t -> t.length() > 2).map(BundleService::stem).toList();
        if (terms.isEmpty()) return candidates.stream().limit(RELEVANT_PER_SLOT).toList();
        var allTerms = candidates.stream().filter(p -> terms.stream().allMatch(text(p)::contains)).limit(RELEVANT_PER_SLOT).toList();
        if (!allTerms.isEmpty()) return allTerms;
        var head = terms.getLast();
        var byHead = candidates.stream().filter(p -> text(p).contains(head)).limit(RELEVANT_PER_SLOT).toList();
        if (!byHead.isEmpty()) return byHead;
        return candidates.stream().filter(p -> terms.stream().anyMatch(text(p)::contains)).limit(RELEVANT_PER_SLOT).toList();
    }

    private static String text(ProductSummary p) {
        return (p.name() + " " + String.join(" ", p.tags()) + " " + p.categoryName()).toLowerCase(Locale.ROOT);
    }

    private static String stem(String term) {
        return term.endsWith("es") && term.length() > 4 ? term.substring(0, term.length() - 2)
                : term.endsWith("s") && term.length() > 3 ? term.substring(0, term.length() - 1) : term;
    }

    /**
     * Exhaustive search over (top matches + skip) per slot — at most 4^6 combinations — maximising, in order:
     * slots filled, relevance of the picks, then budget use. Never exceeds the budget or repeats a product.
     */
    static ProductSummary[] optimise(List<List<ProductSummary>> options, BigDecimal budget) {
        var best = new ProductSummary[options.size()];
        var current = new ProductSummary[options.size()];
        var bestScore = new double[]{-1};
        search(options, budget, 0, BigDecimal.ZERO, new HashSet<>(), current, best, bestScore);
        return best;
    }

    private static void search(List<List<ProductSummary>> options, BigDecimal budget, int slot, BigDecimal spent,
                               Set<Long> used, ProductSummary[] current, ProductSummary[] best, double[] bestScore) {
        if (slot == options.size()) {
            double score = 0;
            for (int i = 0; i < current.length; i++) {
                if (current[i] == null) continue;
                score += 10_000 + 100 * (RELEVANT_PER_SLOT - options.get(i).indexOf(current[i]));
            }
            score += spent.doubleValue() / budget.doubleValue() * 99;
            if (score > bestScore[0]) {
                bestScore[0] = score;
                System.arraycopy(current, 0, best, 0, current.length);
            }
            return;
        }
        for (var p : options.get(slot)) {
            var next = spent.add(p.price());
            if (next.compareTo(budget) > 0 || used.contains(p.id())) continue;
            used.add(p.id());
            current[slot] = p;
            search(options, budget, slot + 1, next, used, current, best, bestScore);
            used.remove(p.id());
        }
        current[slot] = null;
        search(options, budget, slot + 1, spent, used, current, best, bestScore);
    }

    /** Curated playbooks for common intents (predictable, high quality); the LLM plans everything else. */
    List<String> plan(String need) {
        var curated = playbook(need);
        if (curated.isPresent()) return curated.get();
        var client = ai.chat();
        if (client.isPresent()) {
            try {
                var plan = client.get().prompt()
                        .system("""
                                You plan shopping bundles for an online store that sells electronics, home office gear, fashion,
                                coffee & kitchen, beauty, sports & outdoors, stationery and gaming accessories.
                                Return 3 to 5 short, generic product search phrases (2-3 words each) that together satisfy the need.
                                """)
                        .user(need)
                        .call()
                        .entity(BundlePlan.class);
                if (plan != null && plan.items() != null && !plan.items().isEmpty()) {
                    return plan.items().stream().filter(Objects::nonNull).map(String::trim).filter(s -> !s.isBlank()).limit(MAX_SLOTS).toList();
                }
            } catch (Exception e) {
                log.warn("AI bundle planning failed, using heuristic: {}", e.getMessage());
            }
        }
        return heuristicPlan(need);
    }

    static Optional<List<String>> playbook(String need) {
        return PLAYBOOK.entrySet().stream().filter(e -> e.getKey().matcher(need).find()).map(Map.Entry::getValue).findFirst();
    }

    static List<String> heuristicPlan(String need) {
        var curated = playbook(need);
        if (curated.isPresent()) return curated.get();
        var parts = Arrays.stream(need.split("(?i),|;|\\band\\b|\\+|/"))
                .map(part -> QueryParser.parse(part).query())
                .filter(part -> part.length() > 2)
                .toList();
        return parts.isEmpty() ? List.of(QueryParser.parse(need).query()) : parts;
    }
}
