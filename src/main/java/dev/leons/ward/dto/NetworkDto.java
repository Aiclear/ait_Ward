package dev.leons.ward.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * NetworkDto is a values container for presenting network information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@Getter
@Setter
public class NetworkDto
{
    /**
     * Upload speed in bytes per second
     */
    private long uploadSpeed;

    /**
     * Download speed in bytes per second
     */
    private long downloadSpeed;

    /**
     * TCP connections count
     */
    private int tcpConnections;

    /**
     * UDP connections count
     */
    private int udpConnections;

    /**
     * List of network rate history points for last minute
     */
    private List<NetworkRatePointDto> rateHistory;
}
