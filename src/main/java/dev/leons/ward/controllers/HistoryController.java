package dev.leons.ward.controllers;

import dev.leons.ward.dto.HistoryDataDto;
import dev.leons.ward.services.HistoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * HistoryController provides REST API for historical usage data
 */
@RestController
@RequestMapping(value = "/api/history")
public class HistoryController
{
    @Autowired
    private HistoryService historyService;

    @GetMapping
    public ResponseEntity<List<HistoryDataDto>> getHistory(@RequestParam(name = "range", defaultValue = "5m") String range)
    {
        List<HistoryDataDto> historyData;
        
        switch (range.toLowerCase()) {
            case "5m":
            case "5minutes":
                historyData = historyService.getHistoryLast5Minutes();
                break;
            case "15m":
            case "15minutes":
                historyData = historyService.getHistoryLast15Minutes();
                break;
            case "1h":
            case "1hour":
                historyData = historyService.getHistoryLast1Hour();
                break;
            default:
                historyData = historyService.getHistoryLast5Minutes();
        }
        
        return new ResponseEntity<>(historyData, HttpStatus.OK);
    }

    @GetMapping("/5m")
    public ResponseEntity<List<HistoryDataDto>> getHistory5Minutes()
    {
        return new ResponseEntity<>(historyService.getHistoryLast5Minutes(), HttpStatus.OK);
    }

    @GetMapping("/15m")
    public ResponseEntity<List<HistoryDataDto>> getHistory15Minutes()
    {
        return new ResponseEntity<>(historyService.getHistoryLast15Minutes(), HttpStatus.OK);
    }

    @GetMapping("/1h")
    public ResponseEntity<List<HistoryDataDto>> getHistory1Hour()
    {
        return new ResponseEntity<>(historyService.getHistoryLast1Hour(), HttpStatus.OK);
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Integer>> getDataCount()
    {
        Map<String, Integer> result = new HashMap<>();
        result.put("count", historyService.getDataCount());
        return new ResponseEntity<>(result, HttpStatus.OK);
    }
}
