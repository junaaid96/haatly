package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI")
public class AiController {
    private final AiGateway ai;
    private final ProductIndexService index;
    private final ShoppingAssistantService assistant;
    private final SmartSearchService search;
    private final BundleService bundles;

    public AiController(AiGateway ai, ProductIndexService index, ShoppingAssistantService assistant,
                        SmartSearchService search, BundleService bundles) {
        this.ai = ai;
        this.index = index;
        this.assistant = assistant;
        this.search = search;
        this.bundles = bundles;
    }

    @GetMapping("/status")
    AiStatus status() {
        return new AiStatus(ai.chatProvider(), ai.chatModelName(), ai.chatAvailable(), ai.embeddingProvider(),
                ai.embeddingModelName(), ai.embeddingAvailable(), index.indexedCount());
    }

    @PostMapping("/chat")
    ChatReply chat(@Valid @RequestBody ChatRequest req) {
        return assistant.chat(req.conversationId(), req.message());
    }

    @GetMapping("/search")
    SearchResult search(@RequestParam String q, @RequestParam(defaultValue = "12") int limit) {
        return search.search(q, Math.min(limit, 48));
    }

    @PostMapping("/bundle")
    Bundle bundle(@Valid @RequestBody BundleRequest req) {
        return bundles.build(req.need(), req.budget());
    }
}
