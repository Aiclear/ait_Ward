package dev.leons.ward.dto;

import lombok.Getter;
import lombok.Setter;

/**
 * NetworkRatePointDto is a values container for presenting network rate at a specific time point
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@Getter
@Setter
public class NetworkRatePointDto
{
    /**
     * Timestamp of the data point
     */
    private long timestamp;

    /**
     * Upload speed in bytes per second at this point
     */
    private long uploadSpeed;

    /**
     * Download speed in bytes per second at this point
     */
    private long downloadSpeed;

    public NetworkRatePointDto(long timestamp, long uploadSpeed, long downloadSpeed)
    {
        this.timestamp = timestamp;
        this.uploadSpeed = uploadSpeed;
        this.downloadSpeed = downloadSpeed;
    }
}
