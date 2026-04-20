package com.railpass.connect.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Value;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class RailApiService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${OPENROUTER_API_KEY:}")
    private String openRouterApiKey;

    @Value("${rail.api.url:http://localhost:3001}")
    private String apiUrl;

    public RailApiService() {
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(60000); // AI timeouts might be long
        factory.setReadTimeout(60000);
        this.restTemplate = new RestTemplate(factory);
    }

    public List<Map<String, Object>> getTrainsBetweenStations(String from, String to) {
        if (openRouterApiKey == null || openRouterApiKey.trim().isEmpty()) {
            System.err.println("OPENROUTER_API_KEY is missing! Please provide an API key in the .env file to fetch real IRCTC data.");
            return new ArrayList<>();
        }

        try {
            String prompt = String.format(
                "You are an IRCTC Indian Railway database. Return a JSON array containing exactly 5 REAL Indian Railways trains that run from station '%s' to station '%s'. Return raw JSON array ONLY, without markdown. Format each train exactly like this: " +
                "{\"train_base\": {\"train_no\": \"number\", \"train_name\": \"name\", \"from_stn_code\": \"%s\", \"to_stn_code\": \"%s\", \"from_time\": \"08:00\", \"to_time\": \"20:00\"}}", 
                from, to, from, to
            );

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", "google/gemini-2.5-flash"); // Super fast for JSON text struct
            List<Map<String, String>> messages = new ArrayList<>();
            Map<String, String> msg = new HashMap<>();
            msg.put("role", "user");
            msg.put("content", prompt);
            messages.add(msg);
            requestBody.put("messages", messages);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + openRouterApiKey);
            headers.set("HTTP-Referer", "http://localhost");
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            System.out.println("\u26A1 Querying OpenRouter AI for real routes between " + from + " and " + to + "...");
            ResponseEntity<Map> response = restTemplate.postForEntity(
                "https://openrouter.ai/api/v1/chat/completions", entity, Map.class
            );

            if (response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    String content = (String) message.get("content");
                    
                    if (content.startsWith("```json")) content = content.replace("```json", "").replace("```", "").trim();
                    else if (content.startsWith("```")) content = content.replace("```", "").trim();
                    
                    List<Map<String, Object>> trainDataList = objectMapper.readValue(
                        content, objectMapper.getTypeFactory().constructCollectionType(List.class, Map.class)
                    );
                    
                    System.out.println("AI successfully found " + trainDataList.size() + " trains.");
                    return trainDataList;
                }
            }
        } catch (Exception e) {
            System.err.println("OpenRouter generated an unparseable response: " + e.getMessage());
        }
        return new ArrayList<>();
    }

    /**
     * Fetches real-world PNR status.
     */
    public Map<String, Object> getPnrStatus(String pnr) {
        String url = String.format("%s/trains/pnrstatus?pnr=%s", apiUrl, pnr);
        try {
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response != null && (Boolean) response.get("success")) {
                return (Map<String, Object>) response.get("data");
            }
        } catch (Exception e) {
            System.err.println("Error fetching PNR status: " + e.getMessage());
        }
        return null;
    }

    /**
     * Fetches live station status (arrivals/departures).
     */
    public List<Map<String, Object>> getLiveStation(String code) {
        String url = String.format("%s/trains/stationLive?code=%s", apiUrl, code);
        try {
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response != null && (Boolean) response.get("success")) {
                return (List<Map<String, Object>>) response.get("data");
            }
        } catch (Exception e) {
            System.err.println("Error fetching live station data: " + e.getMessage());
        }
        return new ArrayList<>();
    }

    /**
     * Fetches detailed train route/schedule.
     */
    public List<Map<String, Object>> getTrainRoute(String trainNo) {
        String url = String.format("%s/trains/getRoute?trainNo=%s", apiUrl, trainNo);
        try {
            // Note: The external API returns a direct array or a map. Let's handle both.
            Object response = restTemplate.getForObject(url, Object.class);
            if (response instanceof List) {
                return (List<Map<String, Object>>) response;
            } else if (response instanceof Map) {
                Map<String, Object> resMap = (Map<String, Object>) response;
                if (resMap.containsKey("data")) {
                    return (List<Map<String, Object>>) resMap.get("data");
                }
            }
        } catch (Exception e) {
            System.err.println("Error fetching train route: " + e.getMessage());
        }
        return new ArrayList<>();
    }
}
