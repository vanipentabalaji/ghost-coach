package com.ghostcoach.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Service
public class GeminiVisionService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public String analyzeStance(String base64Image, String position, String experienceLevel) {
        String prompt = buildPrompt(position, experienceLevel);
        Map<String, Object> requestBody = buildRequestBody(prompt, base64Image);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        String urlWithKey = apiUrl + "?key=" + apiKey;
        ResponseEntity<String> response = restTemplate.postForEntity(urlWithKey, entity, String.class);

        return extractJsonFromResponse(response.getBody());
    }

    private String buildPrompt(String position, String experienceLevel) {
        return "You are an elite Cricket Coach. Analyze the image for a " + experienceLevel + " " + position + ". " +
                "Respond ONLY with a valid JSON object matching this exact structure: " +
                "{ \"overallScore\": 8, \"strengths\": [\"\"], \"areasToImprove\": [\"\"], \"priorityFix\": \"\", \"drillSuggestion\": \"\", \"confidenceLevel\": \"High\" }";
    }

    private Map<String, Object> buildRequestBody(String prompt, String base64Image) {
        Map<String, Object> partText = new HashMap<>();
        partText.put("text", prompt);

        Map<String, Object> inlineData = new HashMap<>();
        inlineData.put("mimeType", "image/jpeg");
        inlineData.put("data", base64Image);

        Map<String, Object> partImage = new HashMap<>();
        partImage.put("inlineData", inlineData);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", Arrays.asList(partText, partImage));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", Collections.singletonList(content));

        return requestBody;
    }

    private String extractJsonFromResponse(String responseBody) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(responseBody);

            // Dig into Google's response structure
            String rawText = rootNode.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

            // 1. Strip out markdown blocks if they exist
            String cleanedText = rawText.replaceAll("```json", "")
                    .replaceAll("```", "")
                    .trim();

            // 2. Sometimes Gemini adds intro text. We want ONLY the JSON between { and }
            int startIndex = cleanedText.indexOf('{');
            int endIndex = cleanedText.lastIndexOf('}');

            if (startIndex != -1 && endIndex != -1) {
                return cleanedText.substring(startIndex, endIndex + 1);
            }

            return cleanedText;

        } catch (Exception e) {
            System.err.println("Error parsing Gemini response: " + e.getMessage());
            System.err.println("Raw Body was: " + responseBody);
            // Return a safe, empty JSON structure so the frontend doesn't crash
            return "{ \"overallScore\": 0, \"priorityFix\": \"Analysis failed. Please try again.\", \"strengths\": [], \"areasToImprove\": [], \"drillSuggestion\": \"\" }";
        }
    }

    public String chatWithCoach(String prompt) {
        // Build a text-only payload
        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", Collections.singletonList(textPart));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", Collections.singletonList(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        String endpointUrl = apiUrl + "?key=" + apiKey;
        ResponseEntity<String> response = restTemplate.postForEntity(endpointUrl, entity, String.class);

        // We can reuse the same extractor since the Google response structure is the
        // same!
        return extractJsonFromResponse(response.getBody());
    }
}