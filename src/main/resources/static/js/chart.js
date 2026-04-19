
/**
 * Finds max value in rate history for scaling
 *
 * @param {*} rateHistory array of rate points
 * @return {number} max value
 */
function findMaxRate(rateHistory)
{
    if (!rateHistory || rateHistory.length === 0)
    {
        return 100;
    }

    let maxUpload = 0;
    let maxDownload = 0;

    rateHistory.forEach(point =>
    {
        if (point.uploadSpeed > maxUpload) maxUpload = point.uploadSpeed;
        if (point.downloadSpeed > maxDownload) maxDownload = point.downloadSpeed;
    });

    return Math.max(maxUpload, maxDownload, 100);
}

/**
 * Initializes network chart
 */
function networkChartInitialization()
{
    const ctx = document.getElementById("network-chart-body");
    if (!ctx)
    {
        return;
    }

    const ctx2d = ctx.getContext("2d");

    const dataLight =
    {
        data:
        {
            labels: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
            datasets:
            [
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(89, 101, 249, 1)",
                    pointRadius: 1.5,
                    pointHoverRadius: 2.5,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(230, 232, 254, 1)",
                    backgroundColor: "rgba(230, 232, 254, 0.3)",
                    fill: true,
                    data: Array(60).fill(0)
                },
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(8, 193, 141, 1)",
                    pointRadius: 1.5,
                    pointHoverRadius: 2.5,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(212, 242, 225, 1)",
                    backgroundColor: "rgba(212, 242, 225, 0.3)",
                    fill: true,
                    data: Array(60).fill(0)
                }
            ]
        }
    };

    const dataDark =
    {
        data:
        {
            labels: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
            datasets:
            [
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(89, 101, 249, 1)",
                    pointRadius: 1.5,
                    pointHoverRadius: 2.5,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(230, 232, 254, 1)",
                    backgroundColor: "rgba(230, 232, 254, 0.3)",
                    fill: true,
                    data: Array(60).fill(0)
                },
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(8, 193, 141, 1)",
                    pointRadius: 1.5,
                    pointHoverRadius: 2.5,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(212, 242, 225, 1)",
                    backgroundColor: "rgba(212, 242, 225, 0.3)",
                    fill: true,
                    data: Array(60).fill(0)
                }
            ]
        }
    };

    const options =
    {
        type: "line",
        options:
        {
            border: { display: false },
            maintainAspectRatio: false,
            plugins:
            {
                legend:
                {
                    display: true,
                    position: 'top',
                    labels:
                    {
                        usePointStyle: true,
                        padding: 15,
                        generateLabels: function(chart)
                        {
                            return [
                                {
                                    text: 'Upload',
                                    fillStyle: 'rgba(89, 101, 249, 1)',
                                    strokeStyle: 'rgba(89, 101, 249, 1)',
                                    hidden: false,
                                    lineCap: 'butt',
                                    lineDash: [],
                                    lineDashOffset: 0,
                                    lineJoin: 'miter',
                                    lineWidth: 2,
                                    pointStyle: 'circle',
                                    rotation: 0
                                },
                                {
                                    text: 'Download',
                                    fillStyle: 'rgba(8, 193, 141, 1)',
                                    strokeStyle: 'rgba(8, 193, 141, 1)',
                                    hidden: false,
                                    lineCap: 'butt',
                                    lineDash: [],
                                    lineDashOffset: 0,
                                    lineJoin: 'miter',
                                    lineWidth: 2,
                                    pointStyle: 'circle',
                                    rotation: 0
                                }
                            ];
                        }
                    }
                },
                tooltip:
                {
                    callbacks:
                    {
                        label: function(context)
                        {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y || 0;
                            return label + ': ' + formatBytesPerSecond(value);
                        }
                    }
                }
            },
            elements:
            {
                line:
                {
                    tension: 0
                }
            },
            scales:
            {
                y:
                {
                    beginAtZero: true,
                    suggestedMin: 0,
                    suggestedMax: 1000,
                    ticks:
                    {
                        display: true,
                        callback: function(value)
                        {
                            return formatBytesPerSecond(value);
                        }
                    },
                    grid:
                    {
                        drawTicks: false
                    }
                },
                x:
                {
                    ticks:
                    {
                        display: false
                    },
                    grid:
                    {
                        drawTicks: false
                    }
                }
            },
            animation:
            {
                duration: 150
            }
        }
    };

    networkChart = new Chart(ctx2d, Object.assign((html.getAttribute("theme") === "light") ? dataLight : dataDark, options));
}

/**
 * Updates network chart with new data
 *
 * @param {*} networkData network data from API
 */
function networkChartTick(networkData)
{
    if (!networkChart || !networkData)
    {
        return;
    }

    const datasets = networkChart.data.datasets;
    const rateHistory = networkData.rateHistory;

    if (rateHistory && rateHistory.length > 0)
    {
        const maxRate = findMaxRate(rateHistory);
        networkChart.options.scales.y.suggestedMax = maxRate * 1.2;

        for (let i = 0; i < 60; i++)
        {
            if (i < rateHistory.length)
            {
                const historyIndex = rateHistory.length - 60 + i;
                if (historyIndex >= 0)
                {
                    datasets[0].data[i] = rateHistory[historyIndex].uploadSpeed;
                    datasets[1].data[i] = rateHistory[historyIndex].downloadSpeed;
                }
                else
                {
                    datasets[0].data[i] = 0;
                    datasets[1].data[i] = 0;
                }
            }
            else
            {
                datasets[0].data[i] = 0;
                datasets[1].data[i] = 0;
            }
        }
    }
    else
    {
        const uploadDataset = datasets[0].data;
        const downloadDataset = datasets[1].data;

        for (let k = 0; k < uploadDataset.length - 1; k++)
        {
            uploadDataset[k] = uploadDataset[k + 1];
            downloadDataset[k] = downloadDataset[k + 1];
        }
        uploadDataset[uploadDataset.length - 1] = networkData.uploadSpeed || 0;
        downloadDataset[downloadDataset.length - 1] = networkData.downloadSpeed || 0;
    }

    networkChart.update();
}

/**
 * Initializes labels and datasets
 */
function chartInitialization()
{
    const processorRectangle = document.getElementById("processor-rectangle");
    const ramRectangle = document.getElementById("ram-rectangle");
    const storageRectangle = document.getElementById("storage-rectangle");

    const ctx = document.getElementById("chart-body").getContext("2d");

    processorTriangle = document.getElementById("processor-triangle");
    ramTriangle = document.getElementById("ram-triangle");
    storageTriangle = document.getElementById("storage-triangle");

    const dataLight =
    {
        data:
        {
            labels: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
            datasets:
            [
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(89, 101, 249, 1)",
                    pointRadius: 2,
                    pointHoverRadius: 3,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(230, 232, 254, 1)",
                    backgroundColor: "rgba(230, 232, 254, 0.3)",
                    fill:true,
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                },
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(255, 89, 89, 1)",
                    pointRadius: 2,
                    pointHoverRadius: 3,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(249, 226, 226, 1)",
                    backgroundColor: "rgba(249, 226, 226, 0.3)",
                    fill:true,
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                },
                {
                    borderWidth: 1.5,
                    borderColor: "rgba(8, 193, 141, 1)",
                    pointRadius: 2,
                    pointHoverRadius: 3,
                    pointBackgroundColor: "rgba(255, 255, 255, 1)",
                    pointHoverBackgroundColor: "rgba(212, 242, 225, 1)",
                    backgroundColor: "rgba(212, 242, 225, 0.3)",
                    fill:true,
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                }
            ]
        }
    }
    const dataDark =
    {
        data:
        {
            labels: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
            datasets:
                [
                    {
                        borderWidth: 1.5,
                        borderColor: "rgba(89, 101, 249, 1)",
                        pointRadius: 2,
                        pointHoverRadius: 3,
                        pointBackgroundColor: "rgba(255, 255, 255, 1)",
                        pointHoverBackgroundColor: "rgba(230, 232, 254, 1)",
                        backgroundColor: "rgba(230, 232, 254, 0.3)",
                        fill:true,
                        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                    },
                    {
                        borderWidth: 1.5,
                        borderColor: "rgba(255, 89, 89, 1)",
                        pointRadius: 2,
                        pointHoverRadius: 3,
                        pointBackgroundColor: "rgba(255, 255, 255, 1)",
                        pointHoverBackgroundColor: "rgba(249, 226, 226, 1)",
                        backgroundColor: "rgba(249, 226, 226, 0.3)",
                        fill:true,
                        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                    },
                    {
                        borderWidth: 1.5,
                        borderColor: "rgba(8, 193, 141, 1)",
                        pointRadius: 2,
                        pointHoverRadius: 3,
                        pointBackgroundColor: "rgba(255, 255, 255, 1)",
                        pointHoverBackgroundColor: "rgba(212, 242, 225, 1)",
                        backgroundColor: "rgba(212, 242, 225, 0.3)",
                        fill:true,
                        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                    }
                ]
        }
    }
    const options =
    {
        type: "line",
        options:
        {
            border: { display: false },
            maintainAspectRatio: false,
            plugins:
            {
                legend:
                {
                    display: false
                }
            },
            elements:
            {
                line:
                {
                    tension: 0
                }
            },
            scales:
            {
                y:
                {
                    beginAtZero: true,
                    suggestedMin: 0,
                    suggestedMax: 100,
                    ticks:
                    {
                        display: false
                    },
                    grid:
                    {
                        drawTicks: false
                    }
                },
                x:
                {
                    ticks:
                    {
                        display: false
                    },
                    grid:
                    {
                        drawTicks: false
                    }
                }
            },
            animation:
            {
                duration: 150
            }
        }
    };

    chart = new Chart(ctx, Object.assign((html.getAttribute("theme") === "light") ? dataLight : dataDark, options));

    processorRectangle.addEventListener("click", (event) => {hideDataset(event.target || event.srcElement)});
    ramRectangle.addEventListener("click", (event) => {hideDataset(event.target || event.srcElement)});
    storageRectangle.addEventListener("click", (event) => {hideDataset(event.target || event.srcElement)});
}

/**
 * Updates datasets shifting previous values
 *
 * @param {*} datasets datasets to update
 * @param {*} usageData new data
 */
function chartTick(usageData)
{
    const datasets = chart.data.datasets;

    for (let i = 0; i < datasets.length; i++)
    {
        const dataset = datasets[i].data;
        const usageDataArray = Object.values(usageData);

        for (let k = 0; k < dataset.length - 1; k++)
        {
            dataset[k] = dataset[k + 1];
        }
        dataset[dataset.length - 1] = usageDataArray[i];
    }

    chart.update();
}

/**
 * Hides chosen dataset from chart
 *
 * @param {*} element dataset to hide
 */
function hideDataset(element)
{
    switch (String(element.id))
    {
        case "processor-rectangle":
        {
            processorTriangle.style.animation = (chart.getDatasetMeta(0).hidden) ? "fade-in-triangle 0.5s forwards" : "fade-out-triangle 0.5s forwards";

            chart.getDatasetMeta(0).hidden = (chart.getDatasetMeta(0).hidden) ? false : true;
            break;
        }
        case "ram-rectangle":
        {
            ramTriangle.style.animation = (chart.getDatasetMeta(1).hidden) ? "fade-in-triangle 0.5s forwards" : "fade-out-triangle 0.5s forwards";

            chart.getDatasetMeta(1).hidden = (chart.getDatasetMeta(1).hidden) ? false : true;
            break;
        }
        case "storage-rectangle":
        {
            storageTriangle.style.animation = (chart.getDatasetMeta(2).hidden) ? "fade-in-triangle 0.5s forwards" : "fade-out-triangle 0.5s forwards";

            chart.getDatasetMeta(2).hidden = (chart.getDatasetMeta(2).hidden) ? false : true;
            break;
        }
    }

    chart.update();
}