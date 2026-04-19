
/**
 * Converts bytes per second to readable format
 *
 * @param {number} bytesPerSecond bytes per second
 * @return {string} formatted string with appropriate unit
 */
function formatBytesPerSecond(bytesPerSecond)
{
    if (bytesPerSecond >= 1073741824)
    {
        return (bytesPerSecond / 1073741824).toFixed(1) + " GB/s";
    }
    else if (bytesPerSecond >= 1048576)
    {
        return (bytesPerSecond / 1048576).toFixed(1) + " MB/s";
    }
    else if (bytesPerSecond >= 1024)
    {
        return (bytesPerSecond / 1024).toFixed(1) + " KB/s";
    }
    else
    {
        return bytesPerSecond + " B/s";
    }
}

/**
 * Initializes uptime, labels and chart values
 */
function indexInitialization()
{
    showCards();

    currentClockSpeed = document.getElementById("currentClockSpeed");
    currentProcCount = document.getElementById("currentProcCount");
    currentTotalStorage = document.getElementById("currentTotalStorage");
    currentDiskCount = document.getElementById("currentDiskCount");

    cloudLeft = document.getElementById("cloud-left");
    cloudRight = document.getElementById("cloud-right");

    days = document.getElementById("uptime-days");
    hours = document.getElementById("uptime-hours");
    minutes = document.getElementById("uptime-minutes");
    seconds = document.getElementById("uptime-seconds");

    usageXHR = new XMLHttpRequest();
    infoXHR = new XMLHttpRequest();
    uptimeXHR = new XMLHttpRequest();
    networkXHR = new XMLHttpRequest();
    processXHR = new XMLHttpRequest();

    networkChartInitialization();

    sendUsageRequest();
}

/**
 * Changes cards opacity with random sequence
 */
function showCards()
{
    const cards = document.getElementsByClassName("card");
    const versionLabel = document.getElementById("project-version");

    const randomSequenceArray = getRandomSequenceArray(cards.length);

    for (let i = 0; i < cards.length; i++)
    {
        setTimeout(()=> 
        {
            cards[randomSequenceArray[i]].style.opacity = "1";

            if (randomSequenceArray[i] === 4)
            {
                versionLabel.style.opacity = "1";
            }
        }, 70 * i);
    }
}

/**
 * Generates random sequence
 *
 * @param {number} count number of elements to generate
 */
function getRandomSequenceArray(count)
{
    const buffer = [];

    while (buffer.length < count)
    {
        const randomNumber = Math.floor(Math.random() * count);

        if ((buffer.indexOf(randomNumber) === -1))
        {
            buffer.push(randomNumber);
        }
    }

    return buffer;
}

/**
 * Sending ajax request to receive usage info
 */
function sendUsageRequest()
{
    usageXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            labelsTick(response);
            chartTick(response);

            sendInfoRequest();
        }
    }

    usageXHR.open("GET", "/api/usage");
    usageXHR.send();
}

/**
 * Sending ajax request to receive info about server
 */
function sendInfoRequest()
{
    infoXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            currentClockSpeed.innerHTML = response.processor.clockSpeed;
            currentProcCount.innerHTML = response.machine.procCount;
            currentTotalStorage.innerHTML = response.storage.total;
            currentDiskCount.innerHTML = response.storage.diskCount;

            sendUptimeRequest();
        }
    }

    infoXHR.open("GET", "/api/info");
    infoXHR.send();
}

/**
 * Sending ajax request to receive server uptime
 */
function sendUptimeRequest()
{
    infoXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            days.innerHTML = response.days;
            hours.innerHTML = response.hours;
            minutes.innerHTML = response.minutes;
            seconds.innerHTML = response.seconds;

            sendNetworkRequest();
        }
    }

    infoXHR.open("GET", "/api/uptime");
    infoXHR.send();
}

/**
 * Sending ajax request to receive network info
 */
function sendNetworkRequest()
{
    networkXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            updateNetworkDisplay(response);
            networkChartTick(response);

            sendProcessRequest();
        }
    }

    networkXHR.open("GET", "/api/network");
    networkXHR.send();
}

/**
 * Updates network display elements
 *
 * @param {*} networkData network data from API
 */
function updateNetworkDisplay(networkData)
{
    const uploadSpeed = document.getElementById("upload-speed");
    const downloadSpeed = document.getElementById("download-speed");
    const tcpConnections = document.getElementById("tcp-connections");
    const udpConnections = document.getElementById("udp-connections");
    const networkStats = document.getElementById("network-stats");

    uploadSpeed.innerHTML = formatBytesPerSecond(networkData.uploadSpeed);
    downloadSpeed.innerHTML = formatBytesPerSecond(networkData.downloadSpeed);
    tcpConnections.innerHTML = networkData.tcpConnections;
    udpConnections.innerHTML = networkData.udpConnections;

    const uploadText = formatBytesPerSecond(networkData.uploadSpeed);
    const downloadText = formatBytesPerSecond(networkData.downloadSpeed);
    networkStats.innerHTML = `↑ ${uploadText} / ↓ ${downloadText}`;
}

/**
 * Sending ajax request to receive process info
 */
function sendProcessRequest()
{
    processXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);
            updateProcessTable(response);

            sendUsageRequest();
        }
    }

    processXHR.open("GET", "/api/processes?sortBy=" + currentProcessSort);
    processXHR.send();
}

/**
 * Updates process table with new data
 *
 * @param {*} processes array of process data
 */
function updateProcessTable(processes)
{
    const tbody = document.getElementById("process-tbody");

    if (!processes || processes.length === 0)
    {
        tbody.innerHTML = '<tr><td colspan="5" class="loading-text">No processes found</td></tr>';
        return;
    }

    let html = '';
    processes.forEach(proc =>
    {
        html += '<tr>';
        html += '<td class="process-name" title="' + proc.name + '">' + (proc.name.length > 20 ? proc.name.substring(0, 20) + '...' : proc.name) + '</td>';
        html += '<td>' + proc.pid + '</td>';
        html += '<td>' + proc.cpuPercent.toFixed(1) + '</td>';
        html += '<td>' + proc.memoryPercent.toFixed(1) + '</td>';
        html += '<td class="process-status-' + proc.state.toLowerCase() + '">' + proc.state + '</td>';
        html += '</tr>';
    });

    tbody.innerHTML = html;
}

/**
 * Sorts processes by specified criteria
 *
 * @param {string} sortBy 'cpu' or 'memory'
 */
function sortProcesses(sortBy)
{
    currentProcessSort = sortBy;

    const sortCpuBtn = document.getElementById("sort-cpu");
    const sortMemoryBtn = document.getElementById("sort-memory");

    if (sortBy === 'cpu')
    {
        sortCpuBtn.classList.add('active');
        sortMemoryBtn.classList.remove('active');
    }
    else
    {
        sortCpuBtn.classList.remove('active');
        sortMemoryBtn.classList.add('active');
    }

    sendProcessRequest();
}

/**
 * Animates clouds
 *
 * @param {*} new page
 */
function setCloudAnimation(newSquareScale)
{
    switch (newSquareScale)
    {
        case 1:
        {
            cloudLeft.style.animation = "fade-in-cloud-left 0.3s forwards";
            cloudRight.style.animation = "fade-in-cloud-right 0.3s forwards";
            break;
        }
        case 2:
        {
            cloudLeft.style.animation = "fade-out-cloud-left 0.3s forwards";
            cloudRight.style.animation = "fade-out-cloud-right 0.3s forwards";
            break;
        }
    }
}

/**
 * Changes opacity of control
 *
 * @param {*} new page
 */
function setControlOpacity(newSquareScale)
{
    switch (newSquareScale)
    {
        case 1:
        {
            firstControl.style.opacity = "0.5";
            secondControl.style.opacity = "1";
            break;
        }
        case 2:
        {
            firstControl.style.opacity = "1";
            secondControl.style.opacity = "0.5";
            break;
        }
    }
}