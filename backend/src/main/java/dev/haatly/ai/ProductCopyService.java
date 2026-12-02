package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/** Admin copywriter: product description, short pitch, SEO title/description and tags. */
@Service
public class ProductCopyService {
    private static final Logger log = LoggerFactory.getLogger(ProductCopyService.class);

    public record AiCopy(String shortDescription, String description, String seoTitle, String seoDescription, List<String> tags) {
    }

    private final AiGateway ai;

    public ProductCopyService(AiGateway ai) {
        this.ai = ai;
    }

    public ProductCopy generate(ProductCopyRequest req) {
        var client = ai.chat();
        if (client.isPresent()) {
            try {
                var out = client.get().prompt()
                        .system("""
                                You are an e-commerce copywriter. Write persuasive but honest product copy.
                                shortDescription: one sentence under 25 words.
                                description: 2 short paragraphs (about 90 words total), no markdown headings.
                                seoTitle: under 60 characters. seoDescription: under 155 characters.
                                tags: 4-6 lowercase keywords.
                                """)
                        .user("Product: %s\nCategory: %s\nBrand: %s\nKey features: %s\nTone: %s".formatted(req.name(),
                                Objects.toString(req.category(), ""), Objects.toString(req.brand(), ""),
                                Objects.toString(req.keywords(), ""), Objects.toString(req.tone(), "friendly")))
                        .call()
                        .entity(AiCopy.class);
                if (out != null && out.description() != null) {
                    return new ProductCopy(out.shortDescription(), out.description(), trim(out.seoTitle(), 60),
                            trim(out.seoDescription(), 155), out.tags() == null ? List.of() : out.tags(), "ai");
                }
            } catch (Exception e) {
                log.warn("AI copy generation failed, using template: {}", e.getMessage());
            }
        }
        return template(req);
    }

    static ProductCopy template(ProductCopyRequest req) {
        var features = req.keywords() == null ? List.<String>of()
                : Arrays.stream(req.keywords().split(",")).map(String::trim).filter(s -> !s.isBlank()).toList();
        var brand = req.brand() == null || req.brand().isBlank() ? "" : req.brand() + " ";
        var featureText = features.isEmpty() ? "thoughtful details" : String.join(", ", features);
        var shortDesc = "%s%s built for everyday life, with %s.".formatted(brand, req.name(), featureText);
        var description = """
                Meet the %s%s — designed to make every day a little easier. It brings together %s in a package that looks as good as it works.

                Whether it's for you or a gift, it's backed by Haatly's 30-day returns and loyalty points on every order.""".formatted(brand, req.name(), featureText);
        var seoTitle = trim(req.name() + (req.category() == null ? "" : " | " + req.category()) + " | Haatly", 60);
        var seoDescription = trim("Shop the " + brand + req.name() + ": " + featureText + ". Free shipping over $75 and easy returns at Haatly.", 155);
        var tags = new java.util.ArrayList<String>(features.stream().map(String::toLowerCase).limit(4).toList());
        if (req.category() != null) tags.add(req.category().toLowerCase());
        return new ProductCopy(shortDesc, description, seoTitle, seoDescription, tags, "template");
    }

    private static String trim(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max - 1).trim() + "…";
    }
}
