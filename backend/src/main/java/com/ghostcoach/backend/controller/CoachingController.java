package com.ghostcoach.backend.controller;

import com.ghostcoach.backend.model.CoachingSession;
import com.ghostcoach.backend.repository.SessionRepository;
import com.ghostcoach.backend.service.GeminiVisionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:5173")
public class CoachingController {

    @Autowired
    private GeminiVisionService geminiService;

    @Autowired
    private SessionRepository sessionRepository;

    @PostMapping("/analyze")
    public ResponseEntity<CoachingSession> analyzeImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userId") Long userId,
            @RequestParam("position") String position,
            @RequestParam("experienceLevel") String experienceLevel) throws Exception {

        String base64Image = Base64.getEncoder().encodeToString(file.getBytes());
        String aiJsonResponse = geminiService.analyzeStance(base64Image, position, experienceLevel);

        CoachingSession session = new CoachingSession();
        session.setUserId(userId);
        session.setImagePath("local/path/placeholder");

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(aiJsonResponse);

            session.setOverallScore(rootNode.path("overallScore").asInt());
            session.setPriorityFix(rootNode.path("priorityFix").asText());
            session.setDrillSuggestion(rootNode.path("drillSuggestion").asText());
            session.setConfidenceLevel(rootNode.path("confidenceLevel").asText());

            List<String> strengthsList = new ArrayList<>();
            rootNode.path("strengths").forEach(node -> strengthsList.add(node.asText()));
            session.setStrengths(strengthsList);

            List<String> areasList = new ArrayList<>();
            rootNode.path("areasToImprove").forEach(node -> areasList.add(node.asText()));
            session.setAreasToImprove(areasList);
        } catch (Exception e) {
            System.err.println("Error parsing/populating AI response: " + e.getMessage());
        }

        session = sessionRepository.save(session);
        return ResponseEntity.ok(session);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<CoachingSession>> getUserHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(sessionRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping("/{sessionId}/chat")
    public ResponseEntity<String> handleChat(
            @PathVariable Long sessionId,
            @RequestBody Map<String, String> payload) {

        String userMessage = payload.get("message");

        // 1. Fetch the session to give Gemini memory of what they are talking about
        CoachingSession session = sessionRepository.findById(sessionId).orElse(null);
        String priorityFix = (session != null) ? session.getPriorityFix() : "their technique";

        // 2. Build the context-aware prompt
        String prompt = "You are an elite Cricket Coach. The player previously uploaded a stance. " +
                "Your previous feedback highlighted this priority fix: " + priorityFix + ". " +
                "The player is now asking: '" + userMessage + "'. " +
                "Give a short, actionable, and encouraging 2-3 sentence reply. Do NOT use JSON formatting, just plain text.";

        // 3. Send to Gemini
        String aiResponse = geminiService.chatWithCoach(prompt);

        return ResponseEntity.ok(aiResponse);
    }
}