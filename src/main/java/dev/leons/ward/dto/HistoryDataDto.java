package dev.leons.ward.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/**
 * HistoryDataDto is a values container for presenting history usage data
 */
@Getter
@Setter
public class HistoryDataDto
{
    private Long timestamp;
    private int cpuUsage;
    private int memoryUsage;
    private int diskIoUsage;

    public String getFormattedTime()
    {
        LocalDateTime dateTime = LocalDateTime.ofInstant(
            Instant.ofEpochMilli(timestamp), 
            ZoneId.systemDefault()
        );
        return dateTime.format(DateTimeFormatter.ofPattern("HH:mm:ss"));
    }
}
