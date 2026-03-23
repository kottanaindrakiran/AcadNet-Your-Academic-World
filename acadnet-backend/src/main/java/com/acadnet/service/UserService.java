package com.acadnet.service;

import com.acadnet.model.User;
import com.acadnet.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public User getUserById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public User updateUserProfile(UUID id, User updatedData) {
        User user = getUserById(id);

        if (updatedData.getFullName() != null)
            user.setFullName(updatedData.getFullName());
        if (updatedData.getBio() != null)
            user.setBio(updatedData.getBio());
        if (updatedData.getSkills() != null)
            user.setSkills(updatedData.getSkills());
        if (updatedData.getInterests() != null)
            user.setInterests(updatedData.getInterests());
        if (updatedData.getJobRole() != null)
            user.setJobRole(updatedData.getJobRole());
        if (updatedData.getCurrentCompany() != null)
            user.setCurrentCompany(updatedData.getCurrentCompany());
        if (updatedData.getGithubLink() != null)
            user.setGithubLink(updatedData.getGithubLink());
        if (updatedData.getLinkedinLink() != null)
            user.setLinkedinLink(updatedData.getLinkedinLink());

        return userRepository.save(user);
    }

    public User updateProfilePicture(UUID id, String url) {
        User user = getUserById(id);
        user.setProfilePictureUrl(url);
        return userRepository.save(user);
    }

    public User updateCoverPhoto(UUID id, String url) {
        User user = getUserById(id);
        user.setCoverPhotoUrl(url);
        return userRepository.save(user);
    }

    public User updatePrivacy(UUID id, String profileVisibility, String messagePermission) {
        User user = getUserById(id);
        if (profileVisibility != null)
            user.setProfileVisibility(profileVisibility);
        if (messagePermission != null)
            user.setMessagePermission(messagePermission);
        return userRepository.save(user);
    }

    public User updateFcmToken(UUID id, String fcmToken) {
        User user = getUserById(id);
        user.setFcmToken(fcmToken);
        return userRepository.save(user);
    }

    public List<User> discoverUsers(String q, String userType) {
        return userRepository.discoverUsers(q != null ? q : "",
                userType != null && !userType.isEmpty() ? userType : null);
    }

    public Page<User> discoverUsersPaged(String q, String userType, int page, int size) {
        return userRepository.discoverUsersPaged(
                q != null ? q : "",
                userType != null && !userType.isEmpty() ? userType : null,
                PageRequest.of(page, size));
    }
}
