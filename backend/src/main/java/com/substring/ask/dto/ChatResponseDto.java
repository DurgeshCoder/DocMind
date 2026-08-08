package com.substring.ask.dto;

import java.util.List;

public class ChatResponseDto {
    private String answer;
    private String conversationId;
    private List<CitationDto> citations;
    private Long responseTimeMs;

    public ChatResponseDto() {}

    public ChatResponseDto(String answer, String conversationId, List<CitationDto> citations, Long responseTimeMs) {
        this.answer = answer;
        this.conversationId = conversationId;
        this.citations = citations;
        this.responseTimeMs = responseTimeMs;
    }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }

    public List<CitationDto> getCitations() { return citations; }
    public void setCitations(List<CitationDto> citations) { this.citations = citations; }

    public Long getResponseTimeMs() { return responseTimeMs; }
    public void setResponseTimeMs(Long responseTimeMs) { this.responseTimeMs = responseTimeMs; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String answer;
        private String conversationId;
        private List<CitationDto> citations;
        private Long responseTimeMs;

        public Builder answer(String answer) { this.answer = answer; return this; }
        public Builder conversationId(String conversationId) { this.conversationId = conversationId; return this; }
        public Builder citations(List<CitationDto> citations) { this.citations = citations; return this; }
        public Builder responseTimeMs(Long responseTimeMs) { this.responseTimeMs = responseTimeMs; return this; }

        public ChatResponseDto build() {
            return new ChatResponseDto(answer, conversationId, citations, responseTimeMs);
        }
    }
}
