package com.api.recruitment.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.recruitment.entity.Candidate;
import com.api.recruitment.entity.User;
import com.api.recruitment.repository.CandidateRepository;
import com.api.recruitment.repository.UserRepository;
import com.api.recruitment.service.CandidateService;

@Service
public class CandidateServiceImpl implements CandidateService {

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public Candidate addCandidate(Candidate candidate) {
        if (candidate.getUsername() == null || candidate.getUsername().isBlank()) {
            throw new RuntimeException("Username is required.");
        }
        if (candidate.getPassword() == null || candidate.getPassword().isBlank()) {
            throw new RuntimeException("Password is required.");
        }
        if (userRepository.existsByUsername(candidate.getUsername())) {
            throw new RuntimeException("Username already exists.");
        }
        if (candidateRepository.existsByEmail(candidate.getEmail())) {
            throw new RuntimeException("Candidate with this email already exists.");
        }

        User user = User.builder()
                .username(candidate.getUsername())
                .password(candidate.getPassword())
                .role("CANDIDATE")
                .build();
        user = userRepository.save(user);

        candidate.setUser(user);

        return candidateRepository.save(candidate);
    }

    @Override
    public List<Candidate> getAllCandidates() {
        return candidateRepository.findAll();
    }

    @Override
    public Candidate getCandidateById(Long candidateId) {
        return candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found."));
    }

    @Override
    @Transactional
    public Candidate updateCandidate(Long candidateId, Candidate candidate) {
        Candidate existingCandidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found."));

        existingCandidate.setFullName(candidate.getFullName());
        existingCandidate.setEmail(candidate.getEmail());
        existingCandidate.setPhone(candidate.getPhone());
        existingCandidate.setQualification(candidate.getQualification());
        existingCandidate.setSkills(candidate.getSkills());

        return candidateRepository.save(existingCandidate);
    }

    @Override
    @Transactional
    public void deleteCandidate(Long candidateId) {
        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found."));
        
        User user = candidate.getUser();
        candidateRepository.delete(candidate);
        if (user != null) {
            userRepository.delete(user);
        }
    }
}