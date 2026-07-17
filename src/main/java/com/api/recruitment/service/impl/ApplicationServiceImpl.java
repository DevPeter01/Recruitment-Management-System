package com.api.recruitment.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.api.recruitment.entity.Application;
import com.api.recruitment.repository.ApplicationRepository;
import com.api.recruitment.service.ApplicationService;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Override
    public Application applyJob(Application application) {
        return applicationRepository.save(application);
    }

    @Override
    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    @Override
    public Application getApplicationById(Long applicationId) {

        return applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new RuntimeException("Application not found."));
    }

    @Override
    public Application updateApplication(Long applicationId,
                                         Application application) {

        Application existingApplication =
                applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new RuntimeException("Application not found."));

        if (application.getCandidate() != null) {
            existingApplication.setCandidate(application.getCandidate());
        }
        if (application.getJob() != null) {
            existingApplication.setJob(application.getJob());
        }
        if (application.getStatus() != null) {
            existingApplication.setStatus(application.getStatus());
        }

        return applicationRepository.save(existingApplication);
    }

    @Override
    public void deleteApplication(Long applicationId) {

        Application application =
                applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new RuntimeException("Application not found."));

        applicationRepository.delete(application);

    }

    @Override
    public List<Application> getApplicationsByCandidateId(Long candidateId) {
        return applicationRepository.findByCandidateCandidateId(candidateId);
    }

}