package com.substring.ask.controller;

import com.substring.ask.dto.*;
import com.substring.ask.service.RagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "RAG & Chat", description = "Endpoints for document Q&A, streaming answers, and similarity search.")
public class ChatController {

    private final RagService ragService;

    public ChatController(RagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping("/chat/query")
    @Operation(summary = "Ask a question against all documents or a specific document with citations")
    public ResponseEntity<ApiResponse<ChatResponseDto>> askQuestion(@Valid @RequestBody ChatRequestDto request) {
        ChatResponseDto response = ragService.askQuestion(request);
        return ResponseEntity.ok(ApiResponse.ok("Query answered successfully", response));
    }

    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Stream real-time Q&A answer tokens via Server-Sent Events (SSE)")
    public Flux<String> streamQuestion(@Valid @RequestBody ChatRequestDto request) {
        return ragService.streamQuestionAnswer(request);
    }

    @PostMapping("/search/similarity")
    @Operation(summary = "Perform semantic similarity search on stored document vectors")
    public ResponseEntity<ApiResponse<SearchResultDto>> searchSimilar(@Valid @RequestBody SearchRequestDto request) {
        SearchResultDto results = ragService.searchSimilarChunks(request);
        return ResponseEntity.ok(ApiResponse.ok(results));
    }
}
