package com.acadnet.controller;

import com.acadnet.model.Post;
import com.acadnet.security.UserPrincipal;
import com.acadnet.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/feed")
@RequiredArgsConstructor
public class FeedController {

    private final PostService postService;

    @GetMapping
    public ResponseEntity<List<Post>> getFeed(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "ALL") String type) {

        List<Post> feed = postService.getFeedForUser(userPrincipal.getId(), page, size, type);
        return ResponseEntity.ok(feed);
    }

    @GetMapping("/alumni")
    public ResponseEntity<List<Post>> getAlumniFeed(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "MY_COLLEGE") String scope,
            @RequestParam(defaultValue = "All") String filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postService.getAlumniFeed(userPrincipal.getId(), scope, filter, page, size));
    }
}
