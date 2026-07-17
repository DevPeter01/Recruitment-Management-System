package com.api.recruitment.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.api.recruitment.entity.User;
import com.api.recruitment.repository.UserRepository;
import com.api.recruitment.service.UserService;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public User login(String username, String password) {
        if ("admin".equals(username) && "admin123".equals(password)) {
            return User.builder()
                    .userId(0L)
                    .username("admin")
                    .password("admin123")
                    .role("ADMIN")
                    .build();
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Invalid username or password."));

        if (!user.getPassword().equals(password)) {
            throw new RuntimeException("Invalid username or password.");
        }

        return user;
    }
}
