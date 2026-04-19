package dev.leons.ward.services;

import dev.leons.ward.Ward;
import dev.leons.ward.dto.NetworkDto;
import dev.leons.ward.dto.NetworkRatePointDto;
import dev.leons.ward.exceptions.ApplicationNotConfiguredException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import oshi.SystemInfoFFM;
import oshi.hardware.NetworkIF;
import oshi.software.os.InternetProtocolStats;
import oshi.util.Util;

import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

/**
 * NetworkService provides network usage information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@Service
public class NetworkService
{
    /**
     * Autowired SystemInfo object
     * Used for getting network information
     */
    @Autowired
    private SystemInfoFFM systemInfo;

    /**
     * Previous network statistics for calculating rate
     */
    private volatile long prevBytesSent = 0;
    private volatile long prevBytesRecv = 0;
    private volatile long prevTimestamp = 0;

    /**
     * Current upload speed in bytes per second
     */
    private volatile long currentUploadSpeed = 0;

    /**
     * Current download speed in bytes per second
     */
    private volatile long currentDownloadSpeed = 0;

    /**
     * History of network rates for last minute
     */
    private final LinkedList<NetworkRatePointDto> rateHistory = new LinkedList<>();

    /**
     * Maximum number of data points to keep (60 points for 1 minute, 1 per second)
     */
    private static final int MAX_HISTORY_POINTS = 60;

    /**
     * Initialize the service with baseline network statistics
     */
    @PostConstruct
    public void init()
    {
        List<NetworkIF> networkIFs = systemInfo.getHardware().getNetworkIFs();
        long totalBytesSent = 0;
        long totalBytesRecv = 0;

        for (NetworkIF netIF : networkIFs)
        {
            netIF.updateAttributes();
            totalBytesSent += netIF.getBytesSent();
            totalBytesRecv += netIF.getBytesRecv();
        }

        prevBytesSent = totalBytesSent;
        prevBytesRecv = totalBytesRecv;
        prevTimestamp = System.currentTimeMillis();
    }

    /**
     * Scheduled task to update network statistics every second
     */
    @Scheduled(fixedRate = 1000)
    public void updateNetworkStats()
    {
        List<NetworkIF> networkIFs = systemInfo.getHardware().getNetworkIFs();
        long totalBytesSent = 0;
        long totalBytesRecv = 0;

        for (NetworkIF netIF : networkIFs)
        {
            netIF.updateAttributes();
            totalBytesSent += netIF.getBytesSent();
            totalBytesRecv += netIF.getBytesRecv();
        }

        long currentTimestamp = System.currentTimeMillis();
        long timeDelta = currentTimestamp - prevTimestamp;

        if (timeDelta > 0 && prevBytesSent >= 0 && prevBytesRecv >= 0)
        {
            long bytesSentDelta = totalBytesSent - prevBytesSent;
            long bytesRecvDelta = totalBytesRecv - prevBytesRecv;

            if (bytesSentDelta >= 0)
            {
                currentUploadSpeed = (bytesSentDelta * 1000) / timeDelta;
            }
            if (bytesRecvDelta >= 0)
            {
                currentDownloadSpeed = (bytesRecvDelta * 1000) / timeDelta;
            }
        }

        prevBytesSent = totalBytesSent;
        prevBytesRecv = totalBytesRecv;
        prevTimestamp = currentTimestamp;

        synchronized (rateHistory)
        {
            rateHistory.add(new NetworkRatePointDto(currentTimestamp, currentUploadSpeed, currentDownloadSpeed));
            while (rateHistory.size() > MAX_HISTORY_POINTS)
            {
                rateHistory.removeFirst();
            }
        }
    }

    /**
     * Gets total bytes sent across all network interfaces
     *
     * @return total bytes sent
     */
    private long getTotalBytesSent()
    {
        List<NetworkIF> networkIFs = systemInfo.getHardware().getNetworkIFs();
        long total = 0;
        for (NetworkIF netIF : networkIFs)
        {
            netIF.updateAttributes();
            total += netIF.getBytesSent();
        }
        return total;
    }

    /**
     * Gets total bytes received across all network interfaces
     *
     * @return total bytes received
     */
    private long getTotalBytesRecv()
    {
        List<NetworkIF> networkIFs = systemInfo.getHardware().getNetworkIFs();
        long total = 0;
        for (NetworkIF netIF : networkIFs)
        {
            netIF.updateAttributes();
            total += netIF.getBytesRecv();
        }
        return total;
    }

    /**
     * Gets TCP connections count
     *
     * @return number of TCP connections
     */
    private int getTcpConnections()
    {
        try
        {
            InternetProtocolStats ipStats = systemInfo.getOperatingSystem().getInternetProtocolStats();
            InternetProtocolStats.TcpStats tcpStats = ipStats.getTCPv4Stats();
            return (int) Math.min(tcpStats.getConnectionsEstablished(), Integer.MAX_VALUE);
        }
        catch (Exception e)
        {
            return 0;
        }
    }

    /**
     * Gets UDP connections/datagrams count
     *
     * @return number of UDP datagrams received/sent indicator
     */
    private int getUdpConnections()
    {
        try
        {
            InternetProtocolStats ipStats = systemInfo.getOperatingSystem().getInternetProtocolStats();
            InternetProtocolStats.UdpStats udpStats = ipStats.getUDPv4Stats();
            long total = udpStats.getDatagramsReceived() + udpStats.getDatagramsSent();
            return (int) Math.min(total, Integer.MAX_VALUE);
        }
        catch (Exception e)
        {
            return 0;
        }
    }

    /**
     * Gets a copy of the rate history
     *
     * @return list of network rate points
     */
    private List<NetworkRatePointDto> getRateHistory()
    {
        synchronized (rateHistory)
        {
            return new ArrayList<>(rateHistory);
        }
    }

    /**
     * Used to deliver dto to corresponding controller
     *
     * @return NetworkDto filled with network info
     */
    public NetworkDto getNetworkInfo() throws ApplicationNotConfiguredException
    {
        if (!Ward.isFirstLaunch())
        {
            NetworkDto networkDto = new NetworkDto();

            networkDto.setUploadSpeed(currentUploadSpeed);
            networkDto.setDownloadSpeed(currentDownloadSpeed);
            networkDto.setTcpConnections(getTcpConnections());
            networkDto.setUdpConnections(getUdpConnections());
            networkDto.setRateHistory(getRateHistory());

            return networkDto;
        }
        else
        {
            throw new ApplicationNotConfiguredException();
        }
    }
}
