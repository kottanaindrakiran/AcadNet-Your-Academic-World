package com.acadnet.controller;

import com.acadnet.model.Branch;
import com.acadnet.model.Campus;
import com.acadnet.model.State;
import com.acadnet.repository.BranchRepository;
import com.acadnet.repository.StateRepository;
import com.acadnet.service.CollegeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CollegeController {

    private final CollegeService collegeService;
    private final StateRepository stateRepository;
    private final BranchRepository branchRepository;

    @GetMapping("/colleges/search")
    public ResponseEntity<?> searchColleges(
            @RequestParam String q,
            @RequestParam(required = false) String state) {
        List<Map<String, Object>> results = collegeService.searchColleges(q, state);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/colleges/{id}/campuses")
    public ResponseEntity<List<Campus>> getCampuses(
            @PathVariable String id,
            @RequestParam(required = false) String collegeName) {
        return ResponseEntity.ok(collegeService.getCampusesByOsmId(id, collegeName));
    }

    @GetMapping("/states")
    public ResponseEntity<List<State>> getStates() {
        return ResponseEntity.ok(stateRepository.findAll());
    }

    @GetMapping("/branches")
    public ResponseEntity<List<Branch>> getBranches() {
        return ResponseEntity.ok(branchRepository.findAll());
    }
}
