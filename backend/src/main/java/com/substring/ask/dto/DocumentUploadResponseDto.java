package com.substring.ask.dto;

import com.substring.ask.entity.DocumentStatus;
import java.util.UUID;

public class DocumentUploadResponseDto {
    private UUID documentId;
    private String fileName;
    private Long fileSize;
    private DocumentStatus status;
    private Integer chunksCreated;
    private String message;

    public DocumentUploadResponseDto() {}

    public DocumentUploadResponseDto(UUID documentId, String fileName, Long fileSize, DocumentStatus status, Integer chunksCreated, String message) {
        this.documentId = documentId;
        this.fileName = fileName;
        this.fileSize = fileSize;
        this.status = status;
        this.chunksCreated = chunksCreated;
        this.message = message;
    }

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public DocumentStatus getStatus() { return status; }
    public void setStatus(DocumentStatus status) { this.status = status; }

    public Integer getChunksCreated() { return chunksCreated; }
    public void setChunksCreated(Integer chunksCreated) { this.chunksCreated = chunksCreated; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID documentId;
        private String fileName;
        private Long fileSize;
        private DocumentStatus status;
        private Integer chunksCreated;
        private String message;

        public Builder documentId(UUID documentId) { this.documentId = documentId; return this; }
        public Builder fileName(String fileName) { this.fileName = fileName; return this; }
        public Builder fileSize(Long fileSize) { this.fileSize = fileSize; return this; }
        public Builder status(DocumentStatus status) { this.status = status; return this; }
        public Builder chunksCreated(Integer chunksCreated) { this.chunksCreated = chunksCreated; return this; }
        public Builder message(String message) { this.message = message; return this; }

        public DocumentUploadResponseDto build() {
            return new DocumentUploadResponseDto(documentId, fileName, fileSize, status, chunksCreated, message);
        }
    }
}
