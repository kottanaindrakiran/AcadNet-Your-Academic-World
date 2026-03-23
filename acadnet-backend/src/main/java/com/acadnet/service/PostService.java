package com.acadnet.service;

import com.acadnet.model.Post;
import com.acadnet.model.PostLike;
import com.acadnet.model.User;
import com.acadnet.repository.FollowRepository;
import com.acadnet.repository.PostLikeRepository;
import com.acadnet.repository.PostRepository;
import com.acadnet.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
// import org.springframework.data.redis.core.StringRedisTemplate; // Unused
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final FollowRepository followRepository;
    private final PostLikeRepository postLikeRepository;
    // private final StringRedisTemplate redisTemplate; // Unused

    public Post createPost(UUID userId, String content, String postType, String visibility, List<String> mediaUrls,
            List<String> mediaTypes) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        // PostgreSQL TEXT[] columns reject empty Java lists — use null for empty arrays
        List<String> safeMediaUrls = (mediaUrls != null && !mediaUrls.isEmpty()) ? mediaUrls : null;
        List<String> safeMediaTypes = (mediaTypes != null && !mediaTypes.isEmpty()) ? mediaTypes : null;

        Post post = Post.builder()
                .user(user)
                .content(content)
                .postType(postType != null ? postType : "ACADEMIC")
                .visibility(visibility != null ? visibility : "PUBLIC")
                .mediaUrls(safeMediaUrls)
                .mediaTypes(safeMediaTypes)
                .likesCount(0)
                .commentsCount(0)
                .sharesCount(0)
                .isDeleted(false)
                .build();

        return postRepository.save(post);
    }

    public Post getPost(UUID id) {
        return postRepository.findById(id).filter(p -> !p.getIsDeleted())
                .orElseThrow(() -> new RuntimeException("Post not found"));
    }

    public List<Post> getFeedForUser(UUID userId, int page, int size, String type) {
        User currentUser = userRepository.findById(userId).orElse(null);
        if (currentUser == null)
            return List.of();

        List<Post> allPosts;
        try {
            allPosts = postRepository.findAll();
        } catch (Exception e) {
            log.error("Error fetching posts: {}", e.getMessage());
            return List.of();
        }

        List<UUID> followedUserIds;
        try {
            followedUserIds = followRepository.findByFollowerId(userId)
                    .stream().map(f -> f.getFollowing().getId()).collect(Collectors.toList());
        } catch (Exception e) {
            followedUserIds = List.of();
        }

        final List<UUID> finalFollowedIds = followedUserIds;
        final User safeUser = currentUser;

        List<Post> rankedPosts = allPosts.stream()
                .filter(p -> p != null && !Boolean.TRUE.equals(p.getIsDeleted())
                        && (type.equals("ALL") || type.equals(p.getPostType())))
                .map(p -> new AbstractMap.SimpleEntry<>(p, calculatePostScore(p, safeUser, finalFollowedIds)))
                .sorted((e1, e2) -> Double.compare(e2.getValue(), e1.getValue()))
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // 0-based pagination (frontend sends page=0 for first page)
        int start = Math.max(0, page * size);
        int end = Math.min(start + size, rankedPosts.size());
        if (start >= rankedPosts.size())
            return List.of();

        return rankedPosts.subList(start, end);
    }

    private double calculatePostScore(Post post, User currentUser, List<UUID> followedUserIds) {
        double score = 0.0;
        if (post == null || post.getUser() == null)
            return score;
        User author = post.getUser();

        try {
            if (author.getCampus() != null && currentUser.getCampus() != null &&
                    author.getCampus().getId() != null &&
                    author.getCampus().getId().equals(currentUser.getCampus().getId())) {
                score += 100;
            } else if (author.getCampus() != null && currentUser.getCampus() != null &&
                    author.getCampus().getCollege() != null && currentUser.getCampus().getCollege() != null &&
                    author.getCampus().getCollege().getId() != null &&
                    author.getCampus().getCollege().getId().equals(currentUser.getCampus().getCollege().getId())) {
                score += 80;
            }

            if (author.getBranch() != null && currentUser.getBranch() != null &&
                    author.getBranch().getId() != null &&
                    author.getBranch().getId().equals(currentUser.getBranch().getId())) {
                score += 60;
            }

            if (followedUserIds.contains(author.getId())) {
                score += 40;
            }

            if (author.getCampus() != null && currentUser.getCampus() != null &&
                    author.getCampus().getStateName() != null &&
                    author.getCampus().getStateName().equals(currentUser.getCampus().getStateName())) {
                score += 20;
            }
        } catch (Exception e) {
            log.warn("Score calc error for post {}: {}", post.getId(), e.getMessage());
        }

        // Recency factor
        try {
            if (post.getCreatedAt() != null) {
                long hoursSince = Duration.between(post.getCreatedAt(), LocalDateTime.now()).toHours();
                score -= hoursSince;
            }
        } catch (Exception ignored) {
        }

        // Engagement boost
        score += ((post.getLikesCount() != null ? post.getLikesCount() : 0) * 1.5)
                + ((post.getCommentsCount() != null ? post.getCommentsCount() : 0) * 3.0)
                + ((post.getSharesCount() != null ? post.getSharesCount() : 0) * 5.0);

        return score;
    }

    public List<Post> getAlumniFeed(UUID userId, String scope, String filter, int page, int size) {
        User currentUser = userRepository.findById(userId).orElseThrow();

        List<Post> allPosts = postRepository.findAll();

        return allPosts.stream()
                .filter(p -> p.getUser() != null && "ALUMNI".equals(p.getUser().getUserType()))
                .filter(p -> {
                    if ("MY_COLLEGE".equals(scope)) {
                        return p.getUser().getCampus() != null &&
                                currentUser.getCampus() != null &&
                                p.getUser().getCampus().getCollege().getId()
                                        .equals(currentUser.getCampus().getCollege().getId());
                    }
                    return true;
                })
                .filter(p -> "All".equals(filter) || p.getPostType().equalsIgnoreCase(filter.replace(" ", "_")))
                .sorted((p1, p2) -> p2.getCreatedAt().compareTo(p1.getCreatedAt()))
                .skip(page * size)
                .limit(size)
                .collect(Collectors.toList());
    }

    public List<Post> getPostsByUserId(UUID userId) {
        return postRepository.findByUserIdAndIsDeletedFalse(userId);
    }

    public void deletePost(UUID postId, UUID userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        if (!post.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to delete this post");
        }
        post.setIsDeleted(true);
        postRepository.save(post);
    }

    @Transactional
    public void likePost(UUID postId, UUID userId) {
        if (postLikeRepository.findByPostIdAndUserId(postId, userId).isPresent()) {
            return; // Already liked
        }

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PostLike like = PostLike.builder()
                .post(post)
                .user(user)
                .build();

        postLikeRepository.save(like);

        // Increment count
        post.setLikesCount((post.getLikesCount() != null ? post.getLikesCount() : 0) + 1);
        postRepository.save(post);
    }

    @Transactional
    public void unlikePost(UUID postId, UUID userId) {
        Optional<PostLike> likeOpt = postLikeRepository.findByPostIdAndUserId(postId, userId);
        if (likeOpt.isPresent()) {
            postLikeRepository.deleteByPostIdAndUserId(postId, userId);

            Post post = postRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));
            // Decrement count
            post.setLikesCount(Math.max(0, (post.getLikesCount() != null ? post.getLikesCount() : 0) - 1));
            postRepository.save(post);
        }
    }
}
