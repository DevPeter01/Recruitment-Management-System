package com.api.recruitment.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.api.recruitment.entity.Candidate;
import com.api.recruitment.service.CandidateService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/candidates")
@CrossOrigin(origins = "*")
public class CandidateController {

    @Autowired
    private CandidateService candidateService;

    // Add Candidate (Registration)
    @PostMapping
    public Candidate addCandidate(@Valid @RequestBody Candidate candidate) {
        return candidateService.addCandidate(candidate);
    }

    // Get All Candidates
    @GetMapping
    public List<Candidate> getAllCandidates() {
        return candidateService.getAllCandidates();
    }

    // Get Candidate By ID
    @GetMapping("/{id}")
    public Candidate getCandidateById(@PathVariable Long id) {
        return candidateService.getCandidateById(id);
    }

    // Update Candidate
    @PutMapping("/{id}")
    public Candidate updateCandidate(@PathVariable Long id,
                                     @Valid @RequestBody Candidate candidate) {
        return candidateService.updateCandidate(id, candidate);
    }

    // Delete Candidate
    @DeleteMapping("/{id}")
    public String deleteCandidate(@PathVariable Long id) {
        candidateService.deleteCandidate(id);
        return "Candidate deleted successfully.";
    }

}