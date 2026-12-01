
package AIApplicationMonitoring.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;

@Service
public class DocumentService {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

    public String extractText(MultipartFile file) throws IOException {

        validateFile(file);

        String fileName = file.getOriginalFilename();

        if (fileName == null) {
            throw new IllegalArgumentException("File name is missing.");
        }

        String extension = getExtension(fileName);

        switch (extension) {

            case "pdf":
                return extractPdfText(file);

            case "docx":
                return extractDocxText(file);

            case "txt":
                return extractTxtText(file);

            default:
                throw new IllegalArgumentException(
                        "Unsupported file format. Upload PDF, DOCX, or TXT.");
        }
    }

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please upload a file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 10 MB.");
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null || fileName.trim().isEmpty()) {
            throw new IllegalArgumentException("Invalid file name.");
        }

        String extension = getExtension(fileName);

        if (!extension.equals("pdf")
                && !extension.equals("docx")
                && !extension.equals("txt")) {

            throw new IllegalArgumentException(
                    "Only PDF, DOCX, and TXT files are supported.");
        }
    }

    private String getExtension(String fileName) {

        int lastDot = fileName.lastIndexOf('.');

        if (lastDot == -1 || lastDot == fileName.length() - 1) {
            return "";
        }

        return fileName.substring(lastDot + 1)
                .toLowerCase(Locale.ROOT);
    }

    private String extractPdfText(MultipartFile file) throws IOException {

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {

            PDFTextStripper stripper = new PDFTextStripper();

            String text = stripper.getText(document);

            return validateExtractedText(text);
        }
    }

    private String extractDocxText(MultipartFile file) throws IOException {

        try (XWPFDocument document = new XWPFDocument(
                new ByteArrayInputStream(file.getBytes()))) {

            StringBuilder text = new StringBuilder();

            // Extract paragraphs
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                text.append(paragraph.getText()).append("\n");
            }

            // Extract table content
            for (XWPFTable table : document.getTables()) {

                for (XWPFTableRow row : table.getRows()) {

                    for (XWPFTableCell cell : row.getTableCells()) {
                        text.append(cell.getText()).append(" | ");
                    }

                    text.append("\n");
                }
            }

            return validateExtractedText(text.toString());
        }
    }

    private String extractTxtText(MultipartFile file) throws IOException {

        byte[] bytes = file.getBytes();

        String text = new String(bytes, StandardCharsets.UTF_8);

        return validateExtractedText(text);
    }

    private String validateExtractedText(String text) {

        if (text == null || text.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "No readable text found in the document. "
                            + "If this is a scanned PDF, OCR support will be required.");
        }

        return text.trim();
    }
}
