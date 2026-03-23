package com.acadnet.service;

import com.acadnet.model.Campus;
import com.acadnet.model.College;
import com.acadnet.repository.CampusRepository;
import com.acadnet.repository.CollegeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
// import java.util.stream.Collectors; // Unused

@Service
@RequiredArgsConstructor
@Slf4j
public class CollegeService {

    private final CollegeRepository collegeRepository;
    private final CampusRepository campusRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Cacheable(value = "college_search", key = "#query + '-' + #state", unless = "#result.isEmpty()")
    public List<Map<String, Object>> searchColleges(String query, String state) {
        String searchQuery = query + " university";
        if (state != null && !state.isEmpty()) {
            searchQuery += " " + state;
        }

        String url = "https://nominatim.openstreetmap.org/search?q=" + searchQuery
                + "&countrycodes=in&format=json&addressdetails=1&limit=20";

        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("User-Agent", "AcadConnect/1.0");
            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(headers);

            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, new ParameterizedTypeReference<List<Map<String, Object>>>() {
                    });

            List<Map<String, Object>> results = response.getBody();
            if (results == null)
                return new ArrayList<>();

            List<Map<String, Object>> cleanResults = new ArrayList<>();

            for (Map<String, Object> res : results) {
                String osmId = res.get("osm_id").toString();
                String name = (String) res.get("display_name");

                // Extract specific address parts if available
                @SuppressWarnings("unchecked")
                Map<String, String> address = (Map<String, String>) res.get("address");
                String city = address != null && address.containsKey("city") ? address.get("city") : "";
                String resState = address != null && address.containsKey("state") ? address.get("state") : "";

                // Optionally auto-save unknown colleges found this way (basic flow)
                // Note: Real application would do this asynchronously or on explicit selection

                Map<String, Object> cleanRes = Map.of(
                        "osmId", osmId,
                        "name", name,
                        "city", city,
                        "state", resState,
                        "lat", res.get("lat"),
                        "lng", res.get("lon"));
                cleanResults.add(cleanRes);
            }

            return cleanResults;
        } catch (Exception e) {
            log.error("Failed to search Nominatim API", e);
            return new ArrayList<>();
        }
    }

    public List<Campus> getCampusesByCollegeId(UUID collegeId) {
        return campusRepository.findByCollegeId(collegeId);
    }

    public List<Campus> getCampusesByOsmId(String osmId, String collegeName) {
        // 1. Check local DB by osmId
        Optional<College> collegeOpt = collegeRepository.findByOsmId(osmId);
        if (collegeOpt.isPresent()) {
            List<Campus> dbCampuses = campusRepository.findByCollegeId(collegeOpt.get().getId());
            if (!dbCampuses.isEmpty())
                return dbCampuses;
        }

        // 2. Fallback check if a campus with this osmId is stored directly
        List<Campus> directCampuses = campusRepository.findByOsmId(osmId)
                .map(List::of)
                .orElse(new ArrayList<>());
        if (!directCampuses.isEmpty())
            return directCampuses;

        // 3. Dynamic lookup from Nominatim if we have the college name
        if (collegeName == null || collegeName.isEmpty()) {
            return new ArrayList<>();
        }

        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("User-Agent", "AcadConnect/1.0");
            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(headers);

            // Search for campuses associated with this college
            String url = "https://nominatim.openstreetmap.org/search?q=" + collegeName + " campus"
                    + "&countrycodes=in&format=json&addressdetails=1&limit=10";

            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, new ParameterizedTypeReference<List<Map<String, Object>>>() {
                    });

            List<Map<String, Object>> results = response.getBody();
            if (results == null || results.isEmpty()) {
                return new ArrayList<>();
            }

            List<Campus> nominatimCampuses = new ArrayList<>();
            for (Map<String, Object> res : results) {
                Campus c = new Campus();
                c.setId(UUID.randomUUID()); // Dummy UUID for frontend selection
                c.setOsmId(res.get("osm_id").toString());
                c.setName((String) res.get("name"));

                if (c.getName() == null || c.getName().isEmpty()) {
                    c.setName((String) res.get("display_name"));
                }

                @SuppressWarnings("unchecked")
                Map<String, String> address = (Map<String, String>) res.get("address");
                if (address != null) {
                    c.setCity(address.getOrDefault("city", address.getOrDefault("county", "")));
                    c.setStateName(address.getOrDefault("state", ""));
                }

                nominatimCampuses.add(c);
            }
            return nominatimCampuses;

        } catch (Exception e) {
            log.error("Failed to dynamically fetch campuses", e);
            return new ArrayList<>();
        }
    }
}
