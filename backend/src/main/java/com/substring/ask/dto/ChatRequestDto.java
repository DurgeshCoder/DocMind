package com.substring.ask.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public class ChatRequestDto {

    @NotBlank(message = "Question cannot be empty")
    private String question;

    private UUID documentId;

    private Integer topK;

    private Double minSimilarity;

    private String conversationId;

    public ChatRequestDto() {}

    public ChatRequestDto(String question, UUID documentId, Integer topK, Double minSimilarity, String conversationId) {
        this.question = question;
        this.documentId = documentId;
        this.topK = topK;
        this.minSimilarity = minSimilarity;
        this.conversationId = conversationId;
    }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }

    public Integer getTopK() { return topK; }
    public void setTopK(Integer topK) { this.topK = topK; }

    public Double getMinSimilarity() { return minSimilarity; }
    public void setMinSimilarity(Double minSimilarity) { this.minSimilarity = minSimilarity; }

    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String question;
        private UUID documentId;
        private Integer topK;
        private Double minSimilarity;
        private String conversationId;

        public Builder question(String question) { this.question = question; return this; }
        public Builder documentId(UUID documentId) { this.documentId = documentId; return this; }
        public Builder topK(Integer topK) { this.topK = topK; return this; }
        public Builder minSimilarity(Double minSimilarity) { this.minSimilarity = minSimilarity; return this; }
        public Builder conversationId(String conversationId) { this.conversationId = conversationId; return this; }

        public ChatRequestDto build() {
            return new ChatRequestDto(question, documentId, topK, minSimilarity, conversationId);
        }
    }
}
