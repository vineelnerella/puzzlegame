package com.luminescent.controller;

import com.luminescent.entity.User;
import com.luminescent.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<Map<String, Object>> getLeaderboard() {
        List<User> topUsers = userRepository.findTop10ByOrderByTotalScoreDesc();
        return topUsers.stream()
                .map(u -> Map.of("name", (Object) u.getName(), "score", (Object) u.getTotalScore()))
                .collect(Collectors.toList());
    }
}
