package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai")
@Tag(name = "Admin · AI")
public class AdminAiController {
    private final ProductCopyService copy;
    private final ProductIndexService index;

    public AdminAiController(ProductCopyService copy, ProductIndexService index) {
        this.copy = copy;
        this.index = index;
    }

    @PostMapping("/product-copy")
    ProductCopy productCopy(@Valid @RequestBody ProductCopyRequest req) {
        return copy.generate(req);
    }

    @PostMapping("/reindex")
    Map<String, Integer> reindex() {
        return Map.of("indexed", index.reindexAll());
    }
}
