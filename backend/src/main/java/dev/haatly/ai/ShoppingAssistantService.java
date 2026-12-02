package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import dev.haatly.catalog.CatalogService;
import dev.haatly.catalog.dto.CatalogDtos.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

/** Conversational shopping assistant using Spring AI tool calling over the live catalog. */
@Service
public class ShoppingAssistantService {
    private static final Logger log = LoggerFactory.getLogger(ShoppingAssistantService.class);
    private static final Pattern BUNDLE_INTENT = Pattern.compile("(?i)\\b(setup|kit|bundle|everything|starter|build me|put together)\\b");
    private static final String SYSTEM = """
            You are Haatly's friendly shopping assistant. Help shoppers find products from the Haatly catalog.
            Rules:
            - ALWAYS call searchProducts before recommending anything; never invent products, prices or stock.
            - When the shopper wants a complete setup or kit with a budget, call buildBundle with 3-5 short item phrases.
            - Prices are in US dollars. Mention exact product names and prices from tool results.
            - Keep replies under 120 words, warm and practical. Use short bullet points for multiple products.
            """;

    private final AiGateway ai;
    private final CatalogService catalog;
    private final SmartSearchService search;
    private final BundleService bundles;

    public ShoppingAssistantService(AiGateway ai, CatalogService catalog, SmartSearchService search, BundleService bundles) {
        this.ai = ai;
        this.catalog = catalog;
        this.search = search;
        this.bundles = bundles;
    }

    public ChatReply chat(String conversationId, String message) {
        var cid = conversationId == null || conversationId.isBlank() ? UUID.randomUUID().toString() : conversationId;
        var client = ai.chat();
        if (client.isPresent()) {
            var tools = new CatalogTools(catalog, search, bundles);
            try {
                var reply = client.get().prompt()
                        .system(SYSTEM)
                        .user(message)
                        .tools(tools)
                        .advisors(MessageChatMemoryAdvisor.builder(ai.memory()).build())
                        .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, cid))
                        .call()
                        .content();
                var products = catalog.byIdsOrdered(tools.mentionedProductIds().stream().limit(6).toList());
                if (products.isEmpty() && tools.bundle() == null) {
                    products = search.search(message, 4).products();
                }
                return new ChatReply(cid, reply, products, tools.bundle(), "ai");
            } catch (Exception e) {
                log.warn("AI chat failed, answering in offline mode: {}", e.getMessage());
            }
        }
        return offline(cid, message);
    }

    private ChatReply offline(String cid, String message) {
        var budget = QueryParser.budget(message);
        if (budget != null && BUNDLE_INTENT.matcher(message).find()) {
            Bundle bundle = bundles.build(message, budget, BundleService.heuristicPlan(message));
            var text = bundle.items().isEmpty()
                    ? "I couldn't put together a bundle for that budget. Try a larger budget or a different need."
                    : "Here's a %d-item bundle for about $%s (budget $%s). Add it all to your cart in one click."
                    .formatted(bundle.items().size(), bundle.total(), bundle.budget());
            return new ChatReply(cid, text, List.of(), bundle, "offline");
        }
        var result = search.search(message, 4);
        List<ProductSummary> products = result.products();
        var text = products.isEmpty()
                ? "I couldn't find a match. Try different words, like \"wireless headphones\" or \"gifts under $50\"."
                : "Here are the best matches I found" + (result.maxPrice() != null ? " under $" + result.maxPrice() : "") + ":";
        return new ChatReply(cid, text, products, null, "offline");
    }
}
