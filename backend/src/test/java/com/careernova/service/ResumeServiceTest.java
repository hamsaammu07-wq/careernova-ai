package com.careernova.service;

import com.careernova.exception.BadRequestException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.ResumeRepository;
import com.careernova.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertThrows;

@ExtendWith(MockitoExtension.class)
class ResumeServiceTest {

    @Mock
    private ResumeRepository resumeRepository;
    @Mock
    private ResumeAnalysisRepository resumeAnalysisRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CandidateProfileRepository candidateProfileRepository;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private ExternalAiService externalAiService;

    @InjectMocks
    private ResumeService resumeService;

    @Test
    void uploadResume_rejectsEmptyFile() {
        MockMultipartFile emptyFile = new MockMultipartFile(
                "file", "resume.pdf", "application/pdf", new byte[0]);
        assertThrows(BadRequestException.class, () -> resumeService.uploadResume(emptyFile));
    }

    @Test
    void uploadResume_rejectsNonPdfExtension() {
        MockMultipartFile txtFile = new MockMultipartFile(
                "file", "resume.txt", "text/plain", "Hello world".getBytes(StandardCharsets.UTF_8));
        assertThrows(BadRequestException.class, () -> resumeService.uploadResume(txtFile));
    }

    @Test
    void uploadResume_rejectsInvalidContentTypeEvenWithPdfExtension() {
        MockMultipartFile imageAsPdf = new MockMultipartFile(
                "file", "malicious.pdf", "image/png", "%PDF-1.4\nfake".getBytes(StandardCharsets.UTF_8));
        assertThrows(BadRequestException.class, () -> resumeService.uploadResume(imageAsPdf));
    }

    @Test
    void uploadResume_rejectsSpoofedPdfWithoutMagicSignature() {
        MockMultipartFile fakePdf = new MockMultipartFile(
                "file", "spoofed.pdf", "application/pdf", "Not really a PDF binary".getBytes(StandardCharsets.UTF_8));
        assertThrows(BadRequestException.class, () -> resumeService.uploadResume(fakePdf));
    }
}
