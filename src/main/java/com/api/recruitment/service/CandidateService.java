package com.api.recruitment.service;

import java.util.List;

import com.api.recruitment.entity.Candidate;

public interface CandidateService {

    Candidate addCandidate(Candidate candidate);

    List<Candidate> getAllCandidates();

    Candidate getCandidateById(Long candidateId);

    Candidate updateCandidate(Long candidateId, Candidate candidate);

    void deleteCandidate(Long candidateId);

}