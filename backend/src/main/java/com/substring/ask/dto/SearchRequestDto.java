package com.substring.ask.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public class SearchRequestDto {

    @NotBlank(message = "Query cannot be empty")
    private String query;

    private UUID documentId;

    private Integer topK;

    private Double minSimilarity;

    public SearchRequestDto() {}

    public SearchRequestDto(String query, UUID documentId, Integer topK, Double minSimilarity) {
        this.query = query;
        this.documentId = documentId;
        this.topK = topK;
        this.minSimilarity = minSimilarity;
    }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }

    public Integer getTopK() { return topK; }
    public void setTopK(Integer topK) { this.topK = topK; }

    public Double getMinSimilarity() { return minSimilarity; }
    public void setMinSimilarity(Double minSimilarity) { this.minSimilarity = minSimilarity; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String query;
        private UUID documentId;
        private Integer topK;
        private Double minSimilarity;

        public Builder query(String query) { this.query = query; return this; }
        public Builder documentId(UUID documentId) { this.documentId = documentId; return this; }
        public Builder topK(Integer topK) { this.topK = topK; return this; }
        public Builder minSimilarity(Double minSimilarity) { this.minSimilarity = minSimilarity; return this; }

        public SearchRequestDto build() {
            return new SearchRequestDto(query, documentId, topK, minSimilarity);
        }
    }
}
