const data1 = {path: "penguins_cleaned.csv", name: "Penguins Cleared"}
const data2 = {path: "Pokemon.csv", name: "Pokemon with stats"}
const data3 = {path: "/testing/data/Test1.csv", name: "Test1"}
const data4 = {path: "/testing/data/Test2.csv", name: "Test2"}
let chosenData = {}
let xAttributes = {};
let yAttrubutes = {};
let colors = {};
let boxPlot = {};
const allchars = "bcdfghjklmnpqrstvwxzaeiouy"
const margin = {top: 20, right: 20, bottom: 30, left: 40}
const width = 750 - margin.left - margin.right
const height = 550 - margin.top - margin.bottom
let Data;
let selectedDataGlobal;
window.addEventListener('load', (event) => {
    chooseDataset(event)
    renderScatterPlot(Data);
})
document.getElementById("Dataset").addEventListener('change', (event) => {handleControlChange(event)})

document.getElementById("X Attribute").addEventListener('change', (event) => {handleControlChange(event)
    drawOrUpdateBoxPlot();
})
document.getElementById("Y Attribute").addEventListener('change', (event) => {handleControlChange(event)
    drawOrUpdateBoxPlot();
})
document.getElementById("Color").addEventListener('change', (event) => {handleControlChange(event)
    drawOrUpdateBoxPlot();
})
document.getElementById("Boxplot").addEventListener('change', (event) => {drawOrUpdateBoxPlot(selectedDataGlobal)})

function handleControlChange(event) {
  const id = event.target.id;

  d3.select("#scatterplot svg").selectAll("circle")
    .attr("stroke", null)
    .attr("opacity", 0.8);
  document.getElementById("numberofpoints").innerText = "Scatter Plot";

  if (id === "Dataset") {
    chooseDataset(event);  
    return;
  }

  // Otherwise, attributes changed → just re-render scatter
  renderScatterPlot(Data);
}


function chooseDataset(event) 
{
    drawOrUpdateBoxPlot();
    event.preventDefault();
    let choice = document.getElementById("Dataset").value;
    if (choice==="data1") chosenData = data1;
    else if (choice==="data2") chosenData = data2;
    else if (choice==="data3") chosenData = data3;
    else if (choice==="data4") chosenData = data4;
    d3.csv(chosenData.path).then(function(data){
        preProcessData(data);
        Data = data;
    })
}

function preProcessData(data)
{
    chosenData.attributes = []
    data.columns.forEach(function(column){
        if (chosenData.name==="Pokemon with stats" && (column==="#" || column==="Name" || column==="Type 2"))
        {
            ;
        }
        else
        {
            chosenData.attributes[column] = "";
        }
    })
    
    for (const attr in chosenData.attributes)
    {
        for (const c of data[0][attr].toLowerCase())
        {
            if (allchars.includes(c))
            {
                chosenData.attributes[attr] = "categorical";
                break;
            }
        }
        if (chosenData.attributes[attr] == "") chosenData.attributes[attr] = "quantitative";
    }
    fillControlPanel(data);
}

function fillControlPanel(data)
{
    let quantitativeText = ""
    let categoricalText = ""
    for (const attr in chosenData.attributes)
    {
        if (chosenData.attributes[attr]==="categorical") 
        {
            categoricalText += `<option value="${attr}">${attr}</option>`;
        }
        else if (chosenData.attributes[attr]==="quantitative") 
        {
            quantitativeText += `<option value="${attr}">${attr}</option>`;
        }
    }
    let select = document.getElementById("X Attribute")
    select.innerHTML = quantitativeText;

    select = document.getElementById("Y Attribute")
    select.innerHTML = quantitativeText;

    select = document.getElementById("Color")
    select.innerHTML = categoricalText;

    select = document.getElementById("Boxplot")
    select.innerHTML = quantitativeText;

    renderScatterPlot(data);
}

function drawColorLegend(svg, colorScale, colorattr, legendX, legendY) {
  const legendGroup = svg.selectAll(".color-legend")
    .data([null])
    .join("g")
    .attr("class", "color-legend")
    .attr("transform", `translate(${legendX - width + 90}, ${legendY + 80})`);

  const categories = colorScale.domain();
  const itemWidth = 80;
  const rowHeight = 20;
  const itemsPerRow = Math.floor(width / itemWidth);

  const legendItems = legendGroup.selectAll(".legend-item")
    .data(categories)
    .join("g")
    .attr("class", "legend-item")
    .attr("transform", (d, i) => {
      const row = Math.floor(i / itemsPerRow);
      const col = i % itemsPerRow;
      return `translate(${col * itemWidth}, ${row * rowHeight})`;
    });

  legendItems.selectAll("rect")
    .data(d => [d])
    .join("rect")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", 10)
    .attr("height", 10)
    .attr("fill", d => colorScale(d));

  legendItems.selectAll("text")
    .data(d => [d])
    .join("text")
    .attr("x", 15)
    .attr("y", 9)
    .attr("font-size", "10px")
    .text(d => d);

  const legendTitle = legendGroup.selectAll(".legend-title")
    .data([colorattr])
    .join("text")
    .attr("class", "legend-title")
    .attr("x", 0)
    .attr("y", -10)
    .attr("font-size", "12px")
    .attr("font-weight", "bold")
    .text(`Color: ${colorattr}`)
    .attr("text-anchor", "middle");

}


function drawOrUpdateBoxPlot(selectedData) {
  selectedDataGlobal = selectedData;
  const colorAttr = document.getElementById("Color").value;
  const boxAttr   = document.getElementById("Boxplot").value;
  const dataset   = Data;

  const boxDiv = d3.select("#boxplotfig");
  const svgWidth  = width + margin.left + margin.right+40;
  const svgHeight = height + margin.top + margin.bottom+80;

  let svg = boxDiv.select("svg");
  if (svg.empty()) {
    svg = boxDiv
      .append("svg")
      .attr("width", svgWidth)
      .attr("height", svgHeight)
      .append("g")
      .attr("transform", `translate(${margin.left+50},${margin.top+15})`);
  } else {
    svg = svg.select("g");
  }

  svg.selectAll("text").remove();

  if (!selectedData || selectedData.length === 0) {
  const allGroups = svg.selectAll(".box-group");
  const allOutliers = svg.selectAll(".outlier");

  allOutliers.transition()
    .duration(300)
    .style("opacity", 0)
    .remove();

  allGroups.selectAll("rect, line")
    .transition()
    .delay((d, i) => i * 300)
    .duration(800)
    .attr("y", height)
    .attr("height", 0)
    .style("opacity", 0);

  allGroups.transition()
  .duration(500)
  .style("opacity", 0)
  .remove();

  svg.selectAll(".no-selection, .dataset-text").remove();

  svg.append("text")
    .attr("class", "no-selection")
    .attr("x", width / 2)
    .attr("y", height / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "14px")
    .style("opacity", 0)
    .text("No points selected")
    .transition()
    .duration(600)
    .style("opacity", 1);

  svg.selectAll(".x-axis").remove();
  svg.selectAll(".y-axis").remove();

  return;
}



  if (!selectedData || selectedData.length === 0) {
    svg.selectAll(".outlier")
      .transition().duration(300).style("opacity", 0).remove();

    svg.selectAll(".box-group")
      .transition().duration(500)
      .attr("transform", `translate(0,${height})`)
      .selectAll("rect, line")
        .attr("y", height)
        .attr("height", 0)
      .remove();

    svg.selectAll(".box-group").remove();

    svg.selectAll("text.no-selection").remove();
    return;
  }

  const groups = d3.group(selectedData, d => d[colorAttr]);
  const groupKeys = Array.from(groups.keys());

  const stats = groupKeys.map(group => {
    const vals = groups.get(group).map(d => +d[boxAttr]).filter(v => !isNaN(v)).sort(d3.ascending);
    if (vals.length === 0) return { group, empty: true };
    const q1 = d3.quantile(vals, 0.25);
    const median = d3.quantile(vals, 0.5);
    const q3 = d3.quantile(vals, 0.75);
    const iqr = q3 - q1;
    const lower = q1 - 1.5 * iqr;
    const upper = q3 + 1.5 * iqr;
    const outliers = vals.filter(v => v < lower || v > upper);
    const whiskerMin = d3.min(vals.filter(v => v >= lower));
    const whiskerMax = d3.max(vals.filter(v => v <= upper));
    return { group, q1, median, q3, min: whiskerMin, max: whiskerMax, outliers, values: vals, empty: false };
  });

  const xScale = d3.scaleBand().domain(groupKeys).range([0, width]).padding(0.3);
  const yScale = d3.scaleLinear()
      .domain(d3.extent(dataset.map(d => +d[boxAttr]).filter(v => !isNaN(v))))
      .nice()
      .range([height, 0]);

  const colorScale = d3.scaleOrdinal(d3.schemeAccent).domain(groupKeys);
  const boxWidth   = Math.max(15, Math.min(50, xScale.bandwidth()));

  svg.selectAll(".x-axis").remove();

  svg.append("g")
      .attr("class","x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
        .attr("text-anchor", groupKeys.length > 6 ? "end":"middle")
        .attr("transform", groupKeys.length > 6 ? "rotate(-30)":"")
        .attr("dx", groupKeys.length > 6 ? "-0.6em":"")
        .attr("dy", groupKeys.length > 6 ? "0.1em":"0.8em");

      const yAxis = svg.select(".y-axis");
    if (yAxis.empty()) {
    svg.append("g")
        .attr("class", "y-axis")
        .call(d3.axisLeft(yScale));
    } else {
    yAxis.transition()
        .duration(1000)
        .ease(d3.easeCubicInOut)
        .call(d3.axisLeft(yScale));
    }

    svg.selectAll(".box-group")
    .filter(d => !groupKeys.includes(d.group))
    .remove();

    svg.selectAll(".outlier")
    .transition()
    .duration(200)
    .style("opacity", 0)
    .remove();

  const boxGroups = svg.selectAll(".box-group")
  .data(stats, d => d.group)
  .join(
    enter => {
      const g = enter.append("g")
        .attr("class", "box-group")
        .attr("transform", d => `translate(${xScale(d.group)},0)`)
        .style("opacity", 0);

      g.append("rect")
        .attr("class", "box")
        .attr("x", (xScale.bandwidth() - boxWidth) / 2)
        .attr("width", boxWidth)
        .attr("y", height)
        .attr("height", 0)
        .attr("fill", d => colorScale(d.group))
        .attr("stroke", "black");

      g.append("line").attr("class", "median");
      g.append("line").attr("class", "whisker");

      g.transition()
        .duration(500)
        .style("opacity", 1);

      return g;
    },
    update => update
      .transition()
      .duration(600)
      .attr("transform", d => `translate(${xScale(d.group)},0)`),
    exit => {
      exit.selectAll("rect, line")
        .transition()
        .duration(400)
        .attr("y", height)
        .attr("height", 0)
        .style("opacity", 0);

      exit.transition()
        .delay(400)
        .remove();
    }
  );
  

boxGroups.select(".whisker")
  .transition()
  .duration(400)
  .attr("x1", xScale.bandwidth() / 2)
  .attr("x2", xScale.bandwidth() / 2)
  .attr("y1", d => d.empty ? height : yScale(d.min))
  .attr("y2", d => d.empty ? height : yScale(d.max))
  .attr("stroke", "black");

boxGroups.select(".box")
  .transition()
  .duration(800)
  .attr("x", (xScale.bandwidth() - boxWidth) / 2)
  .attr("width", boxWidth)
  .attr("y", d => d.empty ? height : yScale(d.q3))
  .attr("height", d => d.empty ? 0 : yScale(d.q1) - yScale(d.q3))
  .attr("fill", d => colorScale(d.group));

boxGroups.select(".median")
  .transition()
  .duration(1000)
  .attr("x1", (xScale.bandwidth() - boxWidth) / 2)
  .attr("x2", (xScale.bandwidth() + boxWidth) / 2)
  .attr("y1", d => d.empty ? height : yScale(d.median))
  .attr("y2", d => d.empty ? height : yScale(d.median))
  .attr("stroke", "black");


const outlierData = stats.flatMap(d =>
  d.empty ? [] : d.outliers.map(v => ({ group: d.group, val: v }))
);

svg.selectAll(".outlier")
  .data(outlierData, d => `${d.group}-${d.val}`)
  .join(
    enter => enter.append("circle")
      .attr("class", "outlier")
      .attr("cx", d => xScale(d.group) + xScale.bandwidth() / 2)
      .attr("cy", d => yScale(d.val))
      .attr("r", 3)
      .attr("fill", d => colorScale(d.group))
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .style("opacity", 1),
    update => update.transition()
      .duration(300)
      .attr("cx", d => xScale(d.group) + xScale.bandwidth() / 2)
      .attr("cy", d => yScale(d.val)),
    exit => exit.transition().duration(200).style("opacity", 0).remove()
  );


svg.selectAll(".axis-label").remove();
const xLabelOffset = groupKeys.length > 10 ? 85 : 55;
svg.append("text")
  .attr("class", "axis-label")
  .attr("x", width / 2)
  .attr("y", height + xLabelOffset)
  .attr("text-anchor", "middle")
  .style("font-weight", "bold")
  .text(colorAttr);

svg.append("text")
  .attr("class", "axis-label")
  .attr("transform", "rotate(-90)")
  .attr("x", -height / 2)
  .attr("y", -margin.left-10)
  .attr("text-anchor", "middle")
  .style("font-weight", "bold")
  .text(boxAttr);

}


function renderScatterPlot(data) {
  drawOrUpdateBoxPlot();
  if (!data) return;

  let svgContainer = d3.select("#scatterplot svg");
  if (svgContainer.empty()) {
    const outerSvg = d3.select("#scatterplot")
      .append("svg")
      .attr("width", width + margin.left + margin.right + 20)
      .attr("height", height + margin.top + margin.bottom + 80);

    svgContainer = outerSvg.append("g")
      .attr("transform", `translate(${margin.left + 50}, ${margin.top + 15})`);

    svgContainer.append("clipPath")
      .attr("id", "clip")
      .append("rect")
      .attr("width", width)
      .attr("height", height);

    svgContainer.append("g").attr("class", "x-axis").attr("transform", `translate(0, ${height})`);
    svgContainer.append("g").attr("class", "y-axis");
    svgContainer.append("g").attr("class", "plot-area").attr("clip-path", "url(#clip)");
    svgContainer.append("g").attr("class", "lasso-layer");

    let overlay = svgContainer.select(".lasso-overlay");
    if (overlay.empty()) {
    overlay = svgContainer.append("rect")
        .attr("class", "lasso-overlay")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", width)
        .attr("height", height)
        .style("fill", "none")
        .style("pointer-events", "all");
    }

  }

  const svg = svgContainer;
  const plotArea = svg.select(".plot-area");

  const xattr = document.getElementById("X Attribute").value;
  const yattr = document.getElementById("Y Attribute").value;
  const colorattr = document.getElementById("Color").value;

  const xScale = d3.scaleLinear()
    .domain(d3.extent(data, d => +d[xattr])).nice()
    .range([0, width]);

  const yScale = d3.scaleLinear()
    .domain(d3.extent(data, d => +d[yattr])).nice()
    .range([height, 0]);

  const colorScale = d3.scaleOrdinal(d3.schemeAccent);

  svg.select(".x-axis")
    .transition().duration(800)
    .call(d3.axisBottom(xScale));

  svg.select(".y-axis")
    .transition().duration(800)
    .call(d3.axisLeft(yScale));

  let xlabel = svg.selectAll(".x-label").data([xattr]);
  xlabel.enter()
    .append("text")
    .attr("class", "x-label")
    .attr("x", width / 2)
    .attr("y", height + margin.bottom+10)
    .attr("text-anchor", "middle")
    .style("font-weight", "bold")
    .merge(xlabel)
    .text(xattr);

  let ylabel = svg.selectAll(".y-label").data([yattr]);
  ylabel.enter()
    .append("text")
    .attr("class", "y-label")
    .attr("x", -height / 2)
    .attr("y", -margin.left -10)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .style("font-weight", "bold")
    .merge(ylabel)
    .text(yattr);

  const circles = plotArea.selectAll("circle")
    .data(data, d => d.id || JSON.stringify(d));

  circles.join(
    enter => enter.append("circle")
      .attr("cx", () => -50 + Math.random() * (width + 100))
      .attr("cy", height + 40)
      .attr("r", 0)
      .attr("fill", d => colorScale(d[colorattr]))
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .attr("cx", d => xScale(+d[xattr]))
      .attr("cy", d => yScale(+d[yattr]))
      .attr("r", 4)
      .style("opacity", 0.8),
    update => update.transition()
      .duration(800)
      .attr("cx", d => xScale(+d[xattr]))
      .attr("cy", d => yScale(+d[yattr]))
      .attr("fill", d => colorScale(d[colorattr])),
    exit => exit.transition()
      .duration(500)
      .attr("r", 0)
      .style("opacity", 0)
      .remove()
  );
let overlay = svgContainer.select(".lasso-overlay");
if (overlay.empty()) {
  overlay = svgContainer.append("rect")
    .attr("class", "lasso-overlay")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", width)
    .attr("height", height)
    .style("fill", "none")
    .style("pointer-events", "all");
}

let lassoLayer = svgContainer.select(".lasso-layer");
if (lassoLayer.empty()) {
  lassoLayer = svgContainer.append("g").attr("class", "lasso-layer");
}

let lassoPath = null;
let lassoPoints = [];
let dragging = false;
const line = d3.line().curve(d3.curveLinear);

overlay
  .on("mousedown", (event) => {
    dragging = true;
    lassoPoints = [d3.pointer(event)];
    if (lassoPath) lassoPath.remove();

    lassoPath = lassoLayer.append("path")
      .attr("class", "lasso-path")
      .attr("fill", "rgba(173, 216, 230, 0.3)")
      .attr("stroke", "steelblue")
      .attr("stroke-width", 1.5)
      .attr("d", line(lassoPoints));
  })
  .on("mousemove", (event) => {
    if (!dragging || !lassoPath) return;
    lassoPoints.push(d3.pointer(event));
    lassoPath.attr("d", line(lassoPoints));

    const polygon = [...lassoPoints, lassoPoints[0]];
    let count = 0;

    svgContainer.select(".plot-area").selectAll("circle").each(function (d) {
      const cx = +d3.select(this).attr("cx");
      const cy = +d3.select(this).attr("cy");
      if (d3.polygonContains(polygon, [cx, cy])) {
        d3.select(this)
          .attr("stroke", "black")
          .attr("stroke-width", 1.5)
          .attr("opacity", 1);
          count += 1;
      } else {
        d3.select(this)
          .attr("stroke", null)
          .attr("opacity", 0.8);
      }
    document.getElementById("numberofpoints").innerText = "Scatter Plot - " + (count) + " points selected"

    });
  })
  .on("mouseup", () => {
    if (!dragging) return;
    dragging = false;

    const polygon = [...lassoPoints, lassoPoints[0]];
    const selected = [];

    svgContainer.select(".plot-area").selectAll("circle").each(function (d) {
      const cx = +d3.select(this).attr("cx");
      const cy = +d3.select(this).attr("cy");
      if (d3.polygonContains(polygon, [cx, cy])) {
        selected.push(d);
      }
    })

    if (selected.length>0){
        document.getElementById("numberofpoints").innerText = "Scatter Plot - " + (selected.length) + " points selected"
    }
    else{
        document.getElementById("numberofpoints").innerText = "Scatter Plot"
        d3.select("#scatterplot svg").selectAll("circle")
      .attr("stroke", null)
      .attr("opacity", 0.8);
    }

    if (lassoPath) {
      lassoPath.transition().duration(150).style("opacity", 0).remove();
      lassoPath = null;
    }

    drawOrUpdateBoxPlot(selected);
  });
  drawColorLegend(svg, colorScale, colorattr, width - 45, height);
}


