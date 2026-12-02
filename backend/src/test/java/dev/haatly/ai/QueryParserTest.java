package dev.haatly.ai;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class QueryParserTest {

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "wireless mouse under $50        | 50",
            "headphones below 120 dollars    | 120",
            "a gift up to $35.50 please      | 35.50",
            "desk lamp less than 80          | 80"})
    void extractsMaxPrice(String input, BigDecimal expected) {
        assertThat(QueryParser.parse(input).maxPrice()).isEqualByComparingTo(expected);
    }

    @Test
    void stripsFillerWordsAndPriceFromQuery() {
        var parsed = QueryParser.parse("I need a quiet wireless mouse under $50!");
        assertThat(parsed.query()).isEqualTo("quiet wireless mouse");
    }

    @Test
    void noPriceMeansNoLimit() {
        assertThat(QueryParser.parse("cozy linen throw").maxPrice()).isNull();
        assertThat(QueryParser.parse(null).query()).isEmpty();
    }

    @Test
    void detectsBudgetAnywhere() {
        assertThat(QueryParser.budget("home office setup for $500")).isEqualByComparingTo("500");
        assertThat(QueryParser.budget("camping kit, 300 bucks")).isEqualByComparingTo("300");
        assertThat(QueryParser.budget("gaming gear under 250")).isEqualByComparingTo("250");
        assertThat(QueryParser.budget("just browsing")).isNull();
    }
}
