package com.substring.ask.dto;

import java.util.List;

public class SearchResultDto {
    private String query;
    private int totalMatches;
    private List<CitationDto> matches;

    public SearchResultDto() {}

    public SearchResultDto(String query, int totalMatches, List<CitationDto> matches) {
        this.query = query;
        this.totalMatches = totalMatches;
        this.matches = matches;
    }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public int getTotalMatches() { return totalMatches; }
    public void setTotalMatches(int totalMatches) { this.totalMatches = totalMatches; }

    public List<CitationDto> getMatches() { return matches; }
    public void setMatches(List<CitationDto> matches) { this.matches = matches; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String query;
        private int totalMatches;
        private List<CitationDto> matches;

        public Builder query(String query) { this.query = query; return this; }
        public Builder totalMatches(int totalMatches) { this.totalMatches = totalMatches; return this; }
        public Builder matches(List<CitationDto> matches) { this.matches = matches; return this; }

        public SearchResultDto build() {
            return new SearchResultDto(query, totalMatches, matches);
        }
    }
}
