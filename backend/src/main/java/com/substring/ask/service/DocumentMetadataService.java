package com.substring.ask.service;

import com.substring.ask.dto.DocumentResponseDto;
import com.substring.ask.dto.DocumentUploadResponseDto;
import com.substring.ask.entity.DocumentMetadata;
import com.substring.ask.entity.DocumentStatus;
import com.substring.ask.exception.ResourceNotFoundException;
import com.substring.ask.repository.DocumentMetadataRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class DocumentMetadataService {

    private static final Logger log = LoggerFactory.getLogger(DocumentMetadataService.class);

    private final DocumentMetadataRepository metadataRepository;
    private final DocumentParserService parserService;
    private final DocumentIngestionService ingestionService;
    private final JdbcTemplate jdbcTemplate;

    public DocumentMetadataService(DocumentMetadataRepository metadataRepository, DocumentParserService parserService, DocumentIngestionService ingestionService, JdbcTemplate jdbcTemplate) {
        this.metadataRepository = metadataRepository;
        this.parserService = parserService;
        this.ingestionService = ingestionService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public DocumentUploadResponseDto uploadAndProcess(MultipartFile file) {
        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document";
        String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";

        // Create initial record
        DocumentMetadata metadata = DocumentMetadata.builder()
                .fileName(fileName)
                .contentType(contentType)
                .fileSize(file.getSize())
                .status(DocumentStatus.UPLOADING)
                .build();

        metadata = metadataRepository.save(metadata);

        // Parse file
        List<Document> parsedDocs = parserService.parse(file);

        // Ingest into vector store
        int chunksCreated = ingestionService.ingest(metadata, parsedDocs);

        return DocumentUploadResponseDto.builder()
                .documentId(metadata.getId())
                .fileName(metadata.getFileName())
                .fileSize(metadata.getFileSize())
                .status(metadata.getStatus())
                .chunksCreated(chunksCreated)
                .message("Document successfully processed and indexed.")
                .build();
    }

    public List<DocumentUploadResponseDto> uploadMultiple(List<MultipartFile> files) {
        List<DocumentUploadResponseDto> results = new ArrayList<>();
        for (MultipartFile file : files) {
            results.add(uploadAndProcess(file));
        }
        return results;
    }

    public List<DocumentResponseDto> getAllDocuments() {
        return metadataRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public DocumentResponseDto getDocumentById(UUID id) {
        DocumentMetadata metadata = metadataRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + id));
        return mapToDto(metadata);
    }

    @Transactional
    public void deleteDocument(UUID id) {
        DocumentMetadata metadata = metadataRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + id));

        // Delete vector entries belonging to this document from pgvector table
        try {
            String deleteVectorsSql = "DELETE FROM vector_store WHERE metadata->>'documentId' = ?";
            int deletedVectors = jdbcTemplate.update(deleteVectorsSql, id.toString());
            log.info("Deleted {} vector chunks for documentId: {}", deletedVectors, id);
        } catch (Exception e) {
            log.warn("Could not delete vectors from vector_store directly: {}", e.getMessage());
        }

        // Delete metadata record
        metadataRepository.delete(metadata);
        log.info("Deleted document metadata for ID: {}", id);
    }

    private DocumentResponseDto mapToDto(DocumentMetadata entity) {
        return DocumentResponseDto.builder()
                .id(entity.getId())
                .fileName(entity.getFileName())
                .contentType(entity.getContentType())
                .fileSize(entity.getFileSize())
                .totalPages(entity.getTotalPages())
                .totalChunks(entity.getTotalChunks())
                .status(entity.getStatus())
                .errorMessage(entity.getErrorMessage())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
