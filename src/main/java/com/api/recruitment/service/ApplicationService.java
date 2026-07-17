package com.api.recruitment.service;

import java.util.List;

import com.api.recruitment.entity.Application;

public interface ApplicationService {

    Application applyJob(Application application);

    List<Application> getAllApplications();

    Application getApplicationById(Long applicationId);

    Application updateApplication(Long applicationId,
                                  Application application);

    void deleteApplication(Long applicationId);

    List<Application> getApplicationsByCandidateId(Long candidateId);
}