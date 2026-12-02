package dev.haatly.ai;

import dev.haatly.catalog.Product;
import dev.haatly.catalog.ProductChangedEvent;
import dev.haatly.catalog.ProductRepository;
import dev.haatly.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.pgvector.PgVectorStore;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.util.*;

/** Semantic product search backed by Spring AI's PgVectorStore (pgvector) and the configured embedding model. */
@Service
public class ProductIndexService {
    private static final Logger log = LoggerFactory.getLogger(ProductIndexService.class);

    private final AiGateway ai;
    private final JdbcTemplate jdbc;
    private final ProductRepository products;
    private final int dimensions;
    private volatile PgVectorStore store;
    private volatile boolean indexing;
    private final TransactionTemplate readTx;

    public ProductIndexService(AiGateway ai, JdbcTemplate jdbc, ProductRepository products, AppProperties props,
                               PlatformTransactionManager txManager) {
        this.readTx = new TransactionTemplate(txManager);
        this.readTx.setReadOnly(true);
        this.ai = ai;
        this.jdbc = jdbc;
        this.products = products;
        this.dimensions = props.ai().embeddingDimensions();
    }

    private Optional<PgVectorStore> store() {
        if (ai.embedding().isEmpty()) return Optional.empty();
        if (store == null) {
            synchronized (this) {
                if (store == null) {
                    store = PgVectorStore.builder(jdbc, ai.embeddingModelBean())
                            .dimensions(dimensions)
                            .distanceType(PgVectorStore.PgDistanceType.COSINE_DISTANCE)
                            .indexType(PgVectorStore.PgIndexType.HNSW)
                            .initializeSchema(false)
                            .vectorTableName("vector_store")
                            .build();
                }
            }
        }
        return Optional.of(store);
    }

    public long indexedCount() {
        try {
            return Optional.ofNullable(jdbc.queryForObject("select count(*) from vector_store", Long.class)).orElse(0L);
        } catch (Exception e) {
            return 0;
        }
    }

    public boolean available() {
        return store().isPresent();
    }

    @EventListener(ApplicationReadyEvent.class)
    @Async
    public void indexOnStartup() {
        if (store().isEmpty()) {
            log.info("Embedding model not available — semantic search will use keyword fallback");
            return;
        }
        var active = products.count();
        if (indexedCount() >= active) return;
        reindexAll();
    }

    public synchronized int reindexAll() {
        var vs = store().orElse(null);
        if (vs == null || indexing) return 0;
        indexing = true;
        try {
            jdbc.update("delete from vector_store");
            var docs = readTx.execute(status -> products.findAll().stream().filter(Product::isActive)
                    .map(ProductIndexService::toDocument).toList());
            for (int i = 0; i < docs.size(); i += 16) {
                vs.add(docs.subList(i, Math.min(i + 16, docs.size())));
            }
            log.info("Indexed {} products for semantic search", docs.size());
            return docs.size();
        } catch (Exception e) {
            log.warn("Semantic indexing failed: {}", e.getMessage());
            return 0;
        } finally {
            indexing = false;
        }
    }

    @Async
    @TransactionalEventListener(fallbackExecution = true)
    public void onProductChanged(ProductChangedEvent event) {
        var vs = store().orElse(null);
        if (vs == null) return;
        try {
            var id = docId(event.productId());
            vs.delete(List.of(id));
            var doc = readTx.execute(status -> products.findById(event.productId()).filter(Product::isActive)
                    .map(ProductIndexService::toDocument).orElse(null));
            if (doc != null) vs.add(List.of(doc));
        } catch (Exception e) {
            log.warn("Could not re-index product {}: {}", event.productId(), e.getMessage());
        }
    }

    /** Returns product ids ordered by semantic similarity, or empty when embeddings are unavailable. */
    public List<Long> search(String query, int topK) {
        var vs = store().orElse(null);
        if (vs == null || query == null || query.isBlank()) return List.of();
        try {
            var docs = vs.similaritySearch(SearchRequest.builder().query(query).topK(topK).similarityThreshold(0.25).build());
            var ids = new ArrayList<Long>();
            for (var d : docs) {
                var pid = d.getMetadata().get("productId");
                if (pid != null) ids.add(Long.valueOf(pid.toString()));
            }
            return ids;
        } catch (Exception e) {
            log.warn("Semantic search failed, using keyword fallback: {}", e.getMessage());
            return List.of();
        }
    }

    static String docId(Long productId) {
        return UUID.nameUUIDFromBytes(("haatly-product-" + productId).getBytes(StandardCharsets.UTF_8)).toString();
    }

    static Document toDocument(Product p) {
        var text = new StringBuilder()
                .append(p.getName()).append(". ")
                .append(p.getBrand() == null ? "" : "Brand: " + p.getBrand().getName() + ". ")
                .append("Category: ").append(p.getCategory().getName()).append(". ")
                .append(Objects.toString(p.getShortDescription(), "")).append(' ')
                .append("Tags: ").append(Objects.toString(p.getTags(), "")).append(". ")
                .append(Objects.toString(p.getDescription(), ""));
        var content = text.length() > 1500 ? text.substring(0, 1500) : text.toString();
        return new Document(docId(p.getId()), content, Map.of("productId", p.getId(), "slug", p.getSlug(),
                "price", p.getBasePrice().doubleValue(), "category", p.getCategory().getSlug()));
    }
}
