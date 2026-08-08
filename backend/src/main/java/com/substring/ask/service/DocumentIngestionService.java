package com.substring.ask.service;

import com.substring.ask.config.AppProperties;
import com.substring.ask.entity.DocumentMetadata;
import com.substring.ask.entity.DocumentStatus;
import com.substring.ask.exception.DocumentProcessingException;
import com.substring.ask.repository.DocumentMetadataRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class DocumentIngestionService {

    private static final Logger log = LoggerFactory.getLogger(DocumentIngestionService.class);

    private final VectorStore vectorStore;
    private final DocumentMetadataRepository metadataRepository;
    private final AppProperties appProperties;

    public DocumentIngestionService(VectorStore vectorStore, DocumentMetadataRepository metadataRepository, AppProperties appProperties) {
        this.vectorStore = vectorStore;
        this.metadataRepository = metadataRepository;
        this.appProperties = appProperties;
    }

    @Transactional
    public int ingest(DocumentMetadata metadata, List<Document> parsedDocuments) {
        log.info("Ingesting document [id={}, name={}, pages={}]", metadata.getId(), metadata.getFileName(), parsedDocuments.size());

        try {
            metadata.setStatus(DocumentStatus.PROCESSING);
            metadata.setTotalPages(parsedDocuments.size());
            metadataRepository.save(metadata);

            // 1. Text chunking using TokenTextSplitter
            TokenTextSplitter splitter = new TokenTextSplitter(
                    appProperties.getRag().getChunkSize(),
                    appProperties.getRag().getChunkOverlap(),
                    5,
                    10000,
                    true
            );

            List<Document> chunks = splitter.apply(parsedDocuments);

            if (chunks.isEmpty()) {
                log.warn("No text content extracted from document: {}", metadata.getFileName());
                metadata.setStatus(DocumentStatus.FAILED);
                metadata.setErrorMessage("Document appears to be empty or unscannable.");
                metadataRepository.save(metadata);
                return 0;
            }

            // 2. Metadata enrichment on each chunk
            List<Document> enrichedChunks = new ArrayList<>();
            for (int i = 0; i < chunks.size(); i++) {
                Document chunk = chunks.get(i);
                Map<String, Object> enrichedMetadata = new HashMap<>(chunk.getMetadata());
                enrichedMetadata.put("documentId", metadata.getId().toString());
                enrichedMetadata.put("fileName", metadata.getFileName());
                enrichedMetadata.put("contentType", metadata.getContentType());
                enrichedMetadata.put("chunkIndex", i);

                // Preserve or calculate page number if available
                Object pageNumber = chunk.getMetadata().get("page_number");
                if (pageNumber == null) {
                    pageNumber = chunk.getMetadata().get("pageNumber");
                }
                if (pageNumber != null) {
                    enrichedMetadata.put("pageNumber", pageNumber);
                }

                Document enrichedDoc = new Document(chunk.getText(), enrichedMetadata);
                enrichedChunks.add(enrichedDoc);
            }

            // 3. Write chunks & embeddings to pgvector
            log.info("Writing {} vector chunks to PgVectorStore for document: {}", enrichedChunks.size(), metadata.getFileName());
            vectorStore.add(enrichedChunks);

            // 4. Update Document status to INDEXED
            metadata.setStatus(DocumentStatus.INDEXED);
            metadata.setTotalChunks(enrichedChunks.size());
            metadata.setErrorMessage(null);
            metadataRepository.save(metadata);

            log.info("Successfully indexed document [id={}, name={}, chunks={}]", metadata.getId(), metadata.getFileName(), enrichedChunks.size());
            return enrichedChunks.size();

        } catch (Exception e) {
            log.error("Failed to ingest document into vector store: {}", metadata.getFileName(), e);
            metadata.setStatus(DocumentStatus.FAILED);
            metadata.setErrorMessage(e.getMessage());
            metadataRepository.save(metadata);
            throw new DocumentProcessingException("Failed to index document: " + e.getMessage(), e);
        }
    }
}
