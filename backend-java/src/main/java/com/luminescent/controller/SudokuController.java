package com.luminescent.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luminescent.entity.Score;
import com.luminescent.entity.SudokuPuzzle;
import com.luminescent.entity.User;
import com.luminescent.repository.ScoreRepository;
import com.luminescent.repository.SudokuPuzzleRepository;
import com.luminescent.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/sudoku")
public class SudokuController {

    @Autowired
    private SudokuPuzzleRepository puzzleRepository;

    @Autowired
    private ScoreRepository scoreRepository;
    
    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<?> getPuzzle(@RequestParam(required = false) String difficulty) throws JsonProcessingException {
        SudokuPuzzle puzzle;
        if (difficulty != null && !difficulty.isEmpty()) {
            puzzle = puzzleRepository.findRandomByDifficulty(difficulty);
        } else {
            puzzle = puzzleRepository.findRandom();
        }

        if (puzzle == null) {
            return ResponseEntity.status(404).body(Map.of("message", "No puzzles found"));
        }

        ObjectMapper mapper = new ObjectMapper();
        Object parsedPuzzle = mapper.readValue(puzzle.getPuzzleData(), Object.class);

        return ResponseEntity.ok(Map.of(
                "id", puzzle.getId(),
                "difficulty", puzzle.getDifficulty(),
                "puzzle", parsedPuzzle
        ));
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitSolution(@RequestBody Map<String, Object> body) throws JsonProcessingException {
        Long puzzleId = ((Number) body.get("puzzleId")).longValue();
        Object solution = body.get("solution");
        Integer timeTaken = (Integer) body.get("timeTaken");

        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Optional<SudokuPuzzle> optPuzzle = puzzleRepository.findById(puzzleId);
        if (optPuzzle.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "Puzzle not found"));
        }

        SudokuPuzzle puzzle = optPuzzle.get();
        ObjectMapper mapper = new ObjectMapper();
        
        Object correctSolution = mapper.readValue(puzzle.getSolution(), Object.class);
        
        boolean isCorrect = correctSolution.equals(solution);

        if (!isCorrect) {
            return ResponseEntity.ok(Map.of("correct", false, "message", "Incorrect solution", "score", 0));
        }

        int basePoints = 50;
        if ("medium".equals(puzzle.getDifficulty())) basePoints = 100;
        if ("hard".equals(puzzle.getDifficulty())) basePoints = 150;

        int penalty = timeTaken / 10;
        int finalScore = Math.max(basePoints - penalty, basePoints / 2);

        User user = userRepository.findById(userId).get();
        
        Score newScore = new Score();
        newScore.setUser(user);
        newScore.setScore(finalScore);
        newScore.setTimeTaken(timeTaken);
        newScore.setDifficulty(puzzle.getDifficulty());
        scoreRepository.save(newScore);

        user.setTotalScore(user.getTotalScore() + finalScore);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("correct", true, "score", finalScore));
    }
}
