
package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.service.DocumentService;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping(value = "/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> extractDocument(
            @RequestParam("file") MultipartFile file) throws IOException {

        String extractedText = documentService.extractText(file);

        return Map.of(
                "message", "Document uploaded and text extracted successfully",
                "fileName", file.getOriginalFilename(),
                "characterCount", extractedText.length(),
                "extractedText", extractedText);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(
            IllegalArgumentException exception) {

        return Map.of(
                "error", exception.getMessage());
    }

    @ExceptionHandler(IOException.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public Map<String, String> handleFileError(IOException exception) {

        return Map.of(
                "error", "Unable to read the uploaded document.");
    }
}
