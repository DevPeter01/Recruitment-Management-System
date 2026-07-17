package com.api.recruitment.service;

import com.api.recruitment.entity.User;

public interface UserService {
    User login(String username, String password);
}
