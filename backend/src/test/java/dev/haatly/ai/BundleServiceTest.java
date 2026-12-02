package dev.haatly.ai;

import dev.haatly.catalog.dto.CatalogDtos.ProductSummary;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class BundleServiceTest {

    @Test
    void curatedPlaybooksCoverCommonIntents() {
        assertThat(BundleService.playbook("Home office setup")).hasValueSatisfying(p -> assertThat(p).contains("standing desk", "ergonomic chair"));
        assertThat(BundleService.playbook("weekend camping trip")).hasValueSatisfying(p -> assertThat(p).contains("tent"));
        assertThat(BundleService.playbook("something for my cat")).isEmpty();
    }

    @Test
    void heuristicSplitsFreeFormNeeds() {
        assertThat(BundleService.heuristicPlan("candles, picture frames and a vase under $80"))
                .containsExactly("candles", "picture frames", "vase");
    }

    private static ProductSummary product(long id, String price) {
        return new ProductSummary(id, "P" + id, "p" + id, "", "Cat", "cat", "Brand", new BigDecimal(price), null,
                null, BigDecimal.ZERO, 0, 0, 10, false, id, List.of());
    }

    @Test
    void optimiserFillsTheMostSlotsWithinBudget() {
        var desk = product(1, "349");
        var cheapDesk = product(2, "199");
        var chair = product(3, "249");
        var lamp = product(4, "45");
        var picks = BundleService.optimise(List.of(List.of(desk, cheapDesk), List.of(chair), List.of(lamp)), new BigDecimal("500"));
        // 349 + 249 would blow the budget, so the cheaper desk is chosen to fit all three slots.
        assertThat(picks).containsExactly(cheapDesk, chair, lamp);
    }

    @Test
    void optimiserSkipsSlotsThatCannotFitAndNeverRepeatsProducts() {
        var shared = product(1, "20");
        var pricey = product(2, "900");
        var picks = BundleService.optimise(List.of(List.of(shared), List.of(shared), List.of(pricey)), new BigDecimal("100"));
        assertThat(picks[0]).isEqualTo(shared);
        assertThat(picks[1]).isNull();
        assertThat(picks[2]).isNull();
    }

    @Test
    void relevanceFilterPrefersTheHeadNoun() {
        var chair = new ProductSummary(1L, "Nordlys Ergonomic Chair", "c", "", "Home Office", "home-office", "Nordlys",
                new BigDecimal("249"), null, null, BigDecimal.ZERO, 0, 0, 5, false, 1L, List.of("ergonomic"));
        var stand = new ProductSummary(2L, "Aluminium Laptop Stand", "s", "", "Home Office", "home-office", "Nordlys",
                new BigDecimal("39"), null, null, BigDecimal.ZERO, 0, 0, 5, false, 2L, List.of("ergonomic"));
        assertThat(BundleService.relevant("ergonomic chair", List.of(stand, chair))).containsExactly(chair);
        assertThat(BundleService.relevant("ergonomic seating", List.of(stand, chair))).containsExactly(stand, chair);
    }
}
