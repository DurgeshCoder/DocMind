package com.substring.ask.controller;

import com.substring.ask.dto.ApiResponse;
import com.substring.ask.dto.DocumentResponseDto;
import com.substring.ask.dto.DocumentUploadResponseDto;
import com.substring.ask.service.DocumentMetadataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
@Tag(name = "Document Management", description = "Endpoints for uploading, listing, and managing documents and their vector embeddings.")
public class DocumentController {

    private final DocumentMetadataService documentService;

    public DocumentController(DocumentMetadataService documentService) {
        this.documentService = documentService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload and index a document (PDF, DOCX, TXT, MD, CSV)")
    public ResponseEntity<ApiResponse<DocumentUploadResponseDto>> uploadDocument(
            @RequestParam("file") MultipartFile file) {
        DocumentUploadResponseDto response = documentService.uploadAndProcess(file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Document uploaded and indexed successfully", response));
    }

    @PostMapping(value = "/upload-multiple", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload and index multiple documents simultaneously")
    public ResponseEntity<ApiResponse<List<DocumentUploadResponseDto>>> uploadMultipleDocuments(
            @RequestParam("files") List<MultipartFile> files) {
        List<DocumentUploadResponseDto> responses = documentService.uploadMultiple(files);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Documents uploaded and indexed successfully", responses));
    }

    @GetMapping
    @Operation(summary = "List all uploaded documents and their indexing status")
    public ResponseEntity<ApiResponse<List<DocumentResponseDto>>> getAllDocuments() {
        List<DocumentResponseDto> documents = documentService.getAllDocuments();
        return ResponseEntity.ok(ApiResponse.ok(documents));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get metadata of a specific document by ID")
    public ResponseEntity<ApiResponse<DocumentResponseDto>> getDocumentById(@PathVariable UUID id) {
        DocumentResponseDto document = documentService.getDocumentById(id);
        return ResponseEntity.ok(ApiResponse.ok(document));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a document and purge its vector embeddings from vector store")
    public ResponseEntity<ApiResponse<Void>> deleteDocument(@PathVariable UUID id) {
        documentService.deleteDocument(id);
        return ResponseEntity.ok(ApiResponse.ok("Document and associated vectors deleted successfully", null));
    }
}
