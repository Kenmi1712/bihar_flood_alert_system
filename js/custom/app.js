// global varialbles
import { buildGSLayer, buildGsLabelLayer } from './gs-ol-0.3.js';
import { get_geoentity_param_values, get_geoentity_otf_param_values, get_chart_series } from './gs-client-0.3.js';
import { paramsDict, getAvlDates, get_color_ramp, get_color_map, rainfallOptions } from './params.js';
import { get_label_Layer, get_Layer } from './reflayers_new.js'

function yyyymmddToTimestamp(dateString) {
    // Extract year, month, and day from the date string
    var year = dateString.substring(0, 4);
    var month = dateString.substring(4, 6) - 1; // Month is 0-indexed, so subtract 1
    var day = dateString.substring(6, 8);

    // Create a new Date object
    var date = new Date(year, month, day);

    // Get the timestamp in milliseconds
    var timestamp = date.getTime();

    return timestamp;
}

function getSeasonList(numPastSeasons) {
    // Get the current date
    const currentDate = new Date();
    console.log('Called Get season');

    // Define season start dates
    const seasonStartDates = {
        postMonsoon: new Date(currentDate.getFullYear(), 9, 1), // Oct of past year
        winter: new Date(currentDate.getFullYear(), 0, 1), // Jan
        preMonsoon: new Date(currentDate.getFullYear(), 2, 1), // Mar
        monsoon: new Date(currentDate.getFullYear(), 5, 1), // Jun
    };
    

    const seasonEndDates = {
        postMonsoon: new Date(currentDate.getFullYear(), 11, 31), // Oct of past year
        winter: new Date(currentDate.getFullYear(), 1, 28), // Jan
        preMonsoon: new Date(currentDate.getFullYear(), 4, 31), // Mar
        monsoon: new Date(currentDate.getFullYear(), 8, 30), // Jun
    };
    

    console.log('Season start dates:-',seasonStartDates, seasonEndDates, seasonEndDates);
    // Generate the list of objects
    const seasonList = [];

    // Push the current season
    const currentSeason = getCurrentSeason(seasonStartDates, seasonEndDates, currentDate);
    console.log('\n Current season',currentSeason);
    seasonList.push({
        seasonName: currentSeason,
        label: getSeasonLabel(currentSeason, currentDate),
        startDate: formatDate(seasonStartDates[currentSeason]),
        endDate: formatDate(seasonEndDates[currentSeason]), // Add endDate for the current season
    });

    // Push the preceding seasons dynamically
    for (let i = 1; i <= numPastSeasons; i++) {
        const pastSeason = getPastSeason(currentSeason, i);
        const year = (pastSeason === "postMonsoon" && i > 1) ? currentDate.getFullYear()  : currentDate.getFullYear()-1;

        const startDate = new Date(year, seasonStartDates[pastSeason].getMonth(), seasonStartDates[pastSeason].getDate());
        const endDate = new Date(year, seasonEndDates[pastSeason].getMonth(), seasonEndDates[pastSeason].getDate());

        console.log("Season pushing", seasonEndDates[pastSeason]);


        seasonList.push({
            seasonName: pastSeason,
            label: getSeasonLabel(pastSeason, startDate),
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });

        console.log("season pushing", pastSeason, getSeasonLabel(pastSeason, startDate), formatDate(startDate), formatDate(endDate))

        if (pastSeason === "postMonsoon" && i > 1) {
            currentDate.setFullYear(currentDate.getFullYear() - 1);
        }
    }

    return seasonList;
}

// Helper function to get the current season
function getCurrentSeason(seasonStartDates,seasonEndDates, currentDate) {
    for (const season in seasonStartDates) {
        if (currentDate >= seasonStartDates[season] && currentDate<= seasonEndDates[season]) {
            return season;
        }
    }
}

// Helper function to get a past season dynamically
function getPastSeason(currentSeason, pastSeasons) {
    const seasons = ["postMonsoon", "winter", "preMonsoon", "monsoon"];
    const currentIndex = seasons.indexOf(currentSeason);
    console.log("Current season index", currentSeason, currentIndex);
    const pastIndex = (currentIndex - pastSeasons + seasons.length * 10) % seasons.length; // Handle circular indexing
    console.log("Past season index", pastIndex);
    return seasons[pastIndex];
}

// Helper function to get the label for a season
function getSeasonLabel(season, startDate) {
    switch (season) {
        case "postMonsoon":
            return `Oct-Dec (${startDate.getFullYear()}-${startDate.getFullYear()+1 })`;
        case "winter":
            return `Jan-Feb (${startDate.getFullYear() - 1}-${startDate.getFullYear()})`;
        case "preMonsoon":
            return `Mar-May (${startDate.getFullYear() - 1}-${startDate.getFullYear()})`;
        case "monsoon":
            return `Jun-Sep (${startDate.getFullYear()}-${startDate.getFullYear() +1})`;
        default:
            return "";
    }
}



// Helper function to format date as yyyymmdd
function formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`;
}

// Example usage with 5 past seasons
const seasonList = getSeasonList(2);
seasonList.reverse();

console.log("Seasonlist", seasonList);



var current_param_layer = null;
var highlight_layer = null;
var map = null;
var overlay = null;
var tehsil_label_layer, tehsil_layer = null;

var rightChart = null;
var leftchart = null;
const NUM_HISTOGRAM_BINS = 24;

var app = null;
var country_code = 'C91'

const { jsPDF } = window.jspdf;

var aggLevels = [{
    lbl: 'District',
    val: 'District',
    id: 3
},
{
    lbl: 'Tehsil',
    val: 'Block',
    id: 4
}];

var property_path_dict = {
    '61': 'value',
    '102': 'value.rsi_percentage',
    '42': 'value.mean',
    '52': 'value.mean',
    '38': 'value.mean',
    '20': 'value.mean',
    '47': 'value.mean',
    '62': 'value.mean',
    '74': 'value.mean',
    '76': 'value.mean',
    '78': 'value.mean',
    '50000': 'slope',
    '50054': 'ratio',
    '94': 'value',
    '95': 'value',
    '50063': 'mean',
    '50064': 'mean',
    '50065': 'mean',
    '50066': 'mean'
}

// map and chart display functions

async function showParameterChart(state, param, selectedAggLevel) {

    var returned_data = null;
    if (param.param_id != '94' && param.param_id != '95') {
        returned_data = await getParameterValuesAsync(state, param, selectedAggLevel);
    }
    else {
        returned_data = await getParameterValuesAsync(state, param, { id: 2 });
    }

    console.log('Returnd data from Show', returned_data);
    var percent_series = getCategoryPercentageSeriesForParam(param, selectedAggLevel, returned_data);
    showPieChartForSeries(param.chart.title, 'Precentage', percent_series);
    var hitogram_series = getHistogramSeriesForParam(param, selectedAggLevel, returned_data);
    showBarChartForSeries(param.chart.title, 'Histogram', hitogram_series);
    app.dataPending = false;
    app.$forceUpdate();
}


// getting data from url and converting response to uniform format of an array with a mandatory val property because calling methods of this function expect a val property
// in future if there is new source of data which does not have mean property we will create condition base on param
async function getParameterValuesAsync(state, param, selectedAggLevel) {

    var prefix = state.val == 'ALLD' ? country_code : state.val + 'D';
    // prefix = state.val == '3' ? prefix+'D' : prefix+'T';
    var data = [];
    var from_time = param.selectedDate.val;
    var to_time = param.selectedDate.val;
    let response = '';
    var property_path = property_path_dict[param.param_id] ? property_path_dict[param.param_id] : '';
    let source_id = selectedAggLevel.id;
    let aux = '';
    let args, timestamp, mean, param_id_arr = '';

    //Set different parameters attributes 
    var local_param_id = param.param_id;
    if (!param.is_derived_param) {

        if (param.param_id == '61') {
            aux = 1;
            from_time = '';
            to_time = '';
        } else if (param.param_id == '102') {
            source_id = '10';
            prefix = 'R';
        }

        response = await get_geoentity_param_values(
            {
                geoentity_source_id: source_id,
                prefix: prefix,
                params: param.param_id,
                aux: aux,
                from_time: from_time,
                to_time: to_time,

            });

    } else {
        console.log('1:- Local param id', local_param_id);
        if (param.is_slope) {
            args = param.selectedDate.val + ';' + param.show_years.selected_year + ';yes',
                timestamp = param.selectedDate.val;
        } else {

            if (local_param_id.includes(':')) {
                param_id_arr = param.param_id.split(':')
                local_param_id = param_id_arr[0]
                let dt = param.selectedDate.lbl.split('-').join('');
                if (param.trigger_no == 1) {
                    args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt +';'+ param.rainfall_source + ';' ;
                    // args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt +';'+ param.rainfall_source + ';' +app.selectedSeason.startDate;
                }
                else {
                    if (param_id_arr[1] == 'Irr')
                        args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + '3W;' + dt + ';true;crop;' + dt + ';ndvi_lswi_vci;' + dt + ';smi;' + dt + ';' + param.rainfall_source;
                    else
                        args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + '3W;' + dt + ';false;crop;' + dt + ';ndvi_lswi_vci;' + dt + ';smi;' + dt + ';' + param.rainfall_source;
                }

            } else if (param.rainfall_source && param.rainfall_source_send_in_args) {
                console.log('Inside cur:-', param.rainfall_source);
                args = param.selectedDate.lbl.split('-').join('') + ';' + param.rainfall_source;
            }
            else {
                args = param.args ? param.args : param.selectedDate.lbl.split('-').join('');
            }

            if (param.isSeasonal) {
                console.log("Seasonal param so appending season start date")
                if (!args.endsWith(';' + app.selectedSeason.startDate)) {
                    args = args + ';' + app.selectedSeason.startDate;
                }
            }

            timestamp = '';
        }

        // if (local_param_id == '50054') {
        //     args = args + ';' + 'onlycurrent';
        // }

        response = await get_geoentity_otf_param_values(
            {
                geoentity_source_id: selectedAggLevel.id,
                prefix: prefix,
                params: local_param_id,
                args: args,
                timestamp: param.selectedDate.val,

            });

    }


    let parent_name = '';
    for (var geoentity_id in response) {
        mean = response[geoentity_id]['param_values'][local_param_id]
        parent_name = response[geoentity_id]['parent_name']
        if (property_path == 'value.mean') {
            mean = mean[param.selectedDate.val]['value']['mean']
        } else if (property_path == '') {
            mean = mean ? Object.values(mean)[0] : mean
        } else {
            var paths = property_path.split(".")
            mean = mean[param.selectedDate.val][paths[0]]
            for (var pi = 1; pi < paths.length; pi++) {
                mean = mean[paths[pi]]
            }

        }

        data.push({
            date: param.selectedDate.val,
            id: geoentity_id,
            mean: mean,
            name: response[geoentity_id]['name'],
            param_id: param.param_id,
            param_name: param.name,
            val: mean,
            parent_name: parent_name
        })
    }

    if (param.valueConvertor) {
        data = data.map(function (x) { x.val = param.valueConvertor(x.val); return x; })
    }

    return data;

}


// get category for value based on parameter category
function getCategoryForValue(param, val) {

    // default matcher is max_val_matcher
    var matcher = (vl, ctval) => vl <= ctval;

    // if categorical_string then use equal for comparison otherwise use default matcher
    matcher = param.param_type == 'categorical_string' ? (vl, ctvl) => vl == ctvl : matcher

    for (var i = 0; i < param.categories.length; i++) {
        if (matcher(val, param.categories[i].val)) {
            return param.categories[i];
        }
    }
    return param.categories[param.categories.length - 1];

}


// construct highcharts series required for pie chart and counter data for counter tiles
function getCategoryPercentageSeriesForParam(param, selectedAggLevel, returned_data) {


    // create an empty series object which will be used to create pie chart
    var series = {
        name: param.chart.series_name,
        colorByPoint: true,
        data: []
    }

    var invalid_data = [];

    // filter out invalid data if invalid value is specified keep it in array for later use when creating counter tiles data at the end of this method
    if (param.invalidVal) {
        invalid_data = returned_data.filter(o => o.val == param.invalidVal);
        returned_data = returned_data.filter(o => o.val != param.invalidVal);
    }

    // console.log("invalid data 1", invalid_data);

    // filter out invalid data based on range if defined
    if (param.valid_range) {
        invalid_data = invalid_data.concat(returned_data.filter(o => o.val < param.valid_range[0] || o.val > param.valid_range[1] || o.val === null));
        returned_data = returned_data.filter(o => o.val >= param.valid_range[0] && o.val <= param.valid_range[1]);
    }

    // console.log("invalid data 2", invalid_data);

    // push zero count value (y) for each category of the parameter
    for (var i = 0; i < param.categories.length; i++) {
        series.data.push({
            tooltip: ' (' + param.categories[i].range_text + ')',
            name: param.categories[i].name,
            category: param.categories[i],
            y: 0,
            color: param.categories[i].color,
            tableData: []
        });
    }


    // loop over data and increment count for first category that matches
    for (var j = 0; j < returned_data.length; j++) {
        // console.log('Returned data :-', returned_data[j]);
        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val = param.param_type == 'categorical_string' ? returned_data[j].val : parseFloat(returned_data[j].val);

        // if value is not a number and param is not categorical_string then skip this data item
        if (isNaN(val) && param.param_type != 'categorical_string') {
            continue;
        }

        //loop over categories and increment count for first category that matches
        for (var i = 0; i < param.categories.length; i++) {

            // default matcher is max_val_matcher
            var matcher = (vl, ctval) => vl <= ctval;

            // if categorical_string then use equal for comparison otherwise use default matcher
            matcher = param.param_type == 'categorical_string' ? (vl, ctvl) => vl == ctvl : matcher

            // increment count for first category that matches then break because categoreis are defined by max value

            if (matcher(val, param.categories[i].val)) {
                series.data[i].y = series.data[i].y + 1;

                var tableval = val;

                if (param.tableValueFormatter) {
                    tableval = param.tableValueFormatter(val);
                }

                series.data[i].tableData.push({ statecode: (returned_data[j].id), state: stateNameByStateCode(returned_data[j].id.split('D')[0]), parent_name: returned_data[j].parent_name, name: returned_data[j].name, val: tableval });
                break;
            }

        }
    }


    // copy data to counterData for counter tiles as vue data variable for binding

    app.counterData = JSON.parse(JSON.stringify(series.data))

    var invalidCounterData = null;

    // add invalid data count to counterData if there is invalid count
    if (invalid_data.length > 0) {
        invalidCounterData = {
            tooltip: ' (' + param.invalidVal + ')',
            name: param.nodata_label ? param.nodata_label : 'No Data',
            y: 0,
            color: '#00000000',
            tableData: [],
            category: { name: 'No Data', range_text: '' }
        };
        app.counterData.push(invalidCounterData);

    }




    // loop over invalid data and increment count 
    for (var j = 0; j < invalid_data.length; j++) {

        invalidCounterData.y++;

        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val = param.param_type == 'categorical_string' ? invalid_data[j].val : parseFloat(invalid_data[j].val);

        var tableval = val;

        if (param.tableValueFormatter) {
            tableval = param.tableValueFormatter(val);
        }

        invalidCounterData.tableData.push({ statecode: (invalid_data[j].id), state: stateNameByStateCode(invalid_data[j].id.split('D')[0]), name: invalid_data[j].name, val: "no data" });
    }
    return series;

}

//construct highcharts series required for bar chart with histogram
function getHistogramSeriesForParam(param, selectedAggLevel, returned_data) {
    var invalid_data = [];
    // filter out invalid data if invalid value is specified keep it in array for later use when creating counter tiles data at the end of this method
    if (param.invalidVal) {
        invalid_data = returned_data.filter(o => o.val == param.invalidVal);
        returned_data = returned_data.filter(o => o.val != param.invalidVal);
    }



    var binValues = [];


    // if histogram_from_category is true generate bins based on categories


    if (param.histogram_from_category || param.param_type == 'categorical_string') {

        // push binValues based on categories
        for (var i = 0; i < param.categories.length; i++) {
            if (!param.categories[i].hide_histogram) {
                binValues.push(param.categories[i].val);
            }

        }
    }
    else {

        var min = 9999;
        var max = -9999;

        if (param.valid_range) {
            invalid_data = invalid_data.concat(returned_data.filter(o => o.val < param.valid_range[0] || o.val > param.valid_range[1]));
            returned_data = returned_data.filter(o => o.val >= param.valid_range[0] && o.val <= param.valid_range[1]);
            min = param.valid_range[0];
            max = param.valid_range[1];
        }
        else {

            // get min and max value of data
            min = Math.min.apply(Math, returned_data.map(function (o) { return o.val; }))
            max = Math.max.apply(Math, returned_data.map(function (o) { return o.val; }))

        }

        if (param.histogram_range) {
            min = param.histogram_range[0];
            max = param.histogram_range[1];
        }

        // generate NUM_HISTOGRAM_BINS between min and max
        for (var i = min; i < (max - ((max - min) / (NUM_HISTOGRAM_BINS * 2))); i += (max - min) / NUM_HISTOGRAM_BINS) {
            binValues.push(i + (max - min) / NUM_HISTOGRAM_BINS);
        }

    }

    // create an empty series object which will be used to create bar chart
    var series = {
        name: param.chart.series_name,
        colorByPoint: true,
        data: []
    }

    // push zero count value (y) for each bin
    for (var i = 0; i < binValues.length; i++) {

        var binName = null;
        var tooltip = null;

        if (param.histogram_from_category || param.param_type == 'categorical_string') {
            binName = param.categories[i].range_text;
            tooltip = ' (' + param.categories[i].range_text + ')';
        }
        else {
            if (param.tableValueFormatter) {
                binName = param.tableValueFormatter(binValues[i] - (max - min) / NUM_HISTOGRAM_BINS) + ' - ' + param.tableValueFormatter(binValues[i]);
                tooltip = ' (' + param.tableValueFormatter(binValues[i] - (max - min) / NUM_HISTOGRAM_BINS) + ' - ' + param.tableValueFormatter(binValues[i]) + ')';
            }
            else {
                binName = (binValues[i] - (max - min) / NUM_HISTOGRAM_BINS).toFixed(2) + ' - ' + binValues[i].toFixed(2);
                tooltip = ' (' + (binValues[i] - (max - min) / NUM_HISTOGRAM_BINS).toFixed(2) + ' - ' + binValues[i].toFixed(2) + ')';
            }


        }

        series.data.push({
            name: binName,
            tooltip: tooltip,
            y: 0,
            color: getCategoryForValue(param, binValues[i]).color,
            borderColor: 'black',
            borderWidth: 0.5
        });

    }



    // loop over returned_data and increment value for each bin that matches
    for (var j = 0; j < returned_data.length; j++) {

        var val = parseFloat(returned_data[j].val);

        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val = param.param_type == 'categorical_string' ? returned_data[j].val : parseFloat(returned_data[j].val);


        // if value is not a number and param is not categorical_string then skip this data item

        if (isNaN(val) && param.param_type != 'categorical_string') {
            continue;
        }

        //loop over categories and increment count for first category that matches
        for (var i = 0; i < binValues.length; i++) {
            // if param is categorical then we need to check if val is equal to category val and then icrement count
            if (param.param_type == 'categorical_string') {
                if (val == binValues[i] || (i == binValues.length - 1)) {
                    series.data[i].y = series.data[i].y + 1;
                    break;
                }
            }
            else {

                // incremente count for first category that matches then break because categoreis are defined by max value
                if (val <= binValues[i] || ((!param.histogram_exclude_out_of_range) && (i == binValues.length - 1))) {
                    series.data[i].y = series.data[i].y + 1;
                    break;
                }
            }





        }

    }

    return series;

}

// show bar chart for series dont show label on each point

function showBarChartForSeries(title, subtitle, series) {
    rightChart = Highcharts.chart('rightchart', {
        chart: {
            type: 'column'
        },
        title: {
            text: title,
            align: 'left'
        },
        subtitle: {
            text: subtitle,
            align: 'left'
        },
        xAxis: {
            type: 'category'
        },
        yAxis: {
            title: {
                text: 'Count'
            }

        },
        legend: {
            enabled: false
        },
        plotOptions: {
            series: {
                borderWidth: 0,
                dataLabels: {
                    enabled: false,
                    //format: '{point.y}'
                }
            }
        },

        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y}</b> of total<br/>'
        },

        series: [
            {
                name: series.name,
                colorByPoint: true,
                data: series.data
            }
        ]
    });
}

// show pie chart for series
function showPieChartForSeries(title, subtitle, series) {

    leftchart = Highcharts.chart('leftchart', {
        chart: {
            plotBackgroundColor: null,
            plotBorderWidth: null,
            type: 'pie',
        },
        title: {
            text: title,
            align: 'left'
        },
        subtitle: {
            text: subtitle,
            align: 'left'
        },
        tooltip: {
            pointFormat: '{series.name} {point.tooltip}: <b>{point.percentage:.1f}%</b>'
        },
        accessibility: {
            point: {
                valueSuffix: '%'
            }
        },
        legend: {
            enabled: false,
            labelFormatter: function () {
                return this.name + ' ' + this.tooltip + ': ' + this.y;
            }
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: !app.isDesktop,
                    formatter: function () {
                        return this.point.name + ' [' + this.point.percentage.toFixed(1) + '%]';
                    }
                },

                showInLegend: true,
                innerSize: 50,
                depth: 70

            }
        },
        series: [series]
    });
}

function get_yearwise_ndvi_for_slope(feature) {

    const yearwise_ndvi = feature.get('param_value')['yearwise_ndvi'].map(x => [x[0] * 1000, x[1]]);
    // sort yearwise_ndvi by year
    yearwise_ndvi.sort((a, b) => a[0] - b[0]);
    // round off ndvi values to 2 decimal places
    yearwise_ndvi.forEach(x => x[1] = Math.round(x[1] * 100) / 100);
    // console.log('Yearwise NDVi ',yearwise_ndvi);
    return yearwise_ndvi;

}

function get_predicted_yearwise_ndvi_for_slope(yearwise_ndvi) {
    // calculate slope and intercept from yearwise_ndvi using regression without using any library
    const x = yearwise_ndvi.map(x => (new Date(x[0])).getFullYear());
    const y = yearwise_ndvi.map(x => x[1]);
    const n = x.length;
    const x_mean = x.reduce((a, b) => a + b) / n;
    const y_mean = y.reduce((a, b) => a + b) / n;
    const x_sum = x.reduce((a, b) => a + b * b, 0);
    const y_sum = y.reduce((a, b) => a + b * b, 0);
    const xy_sum = x.reduce((a, b, i) => a + b * y[i], 0);
    const slope = (xy_sum - n * x_mean * y_mean) / (x_sum - n * x_mean * x_mean);
    const intercept = y_mean - slope * x_mean;

    // calculate predicted yearwise_ndvi from slope and intercept
    const predicted_yearwise_ndvi = yearwise_ndvi.map(x => [x[0], parseFloat((slope * (new Date(x[0])).getFullYear() + intercept))]);
    // console.log('Predicted NDVI',predicted_yearwise_ndvi);
    return predicted_yearwise_ndvi;
}

function get_predicted_yearwise_slope(yearwise_ndvi) {
    // calculate slope and intercept from yearwise_ndvi using regression without using any library
    const x = yearwise_ndvi.map(x => (new Date(x[0])).getFullYear());
    const y = yearwise_ndvi.map(x => x[1]);
    const n = x.length;
    const x_mean = x.reduce((a, b) => a + b) / n;
    const y_mean = y.reduce((a, b) => a + b) / n;
    const x_sum = x.reduce((a, b) => a + b * b, 0);
    const y_sum = y.reduce((a, b) => a + b * b, 0);
    const xy_sum = x.reduce((a, b, i) => a + b * y[i], 0);
    const slope = (xy_sum - n * x_mean * y_mean) / (x_sum - n * x_mean * x_mean);
    const intercept = y_mean - slope * x_mean;

    // calculate predicted yearwise_ndvi from slope and intercept
    const predicted_yearwise_ndvi = yearwise_ndvi.map(x => [x[0], parseFloat((slope * (new Date(x[0])).getFullYear() + intercept))]);
    // console.log('Predicted NDVI',predicted_yearwise_ndvi);
    return slope;
}

function show_chart_for_SPI(spi_series_data, titleString) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;
    //  Highcharts.setOptions({
    //     time:{
    //         useUTC:false
    //     },
    //  })
    Highcharts.chart('slope-chart-container', {

        chart: {
            type: 'line'
        },
        title: {
            text: "SPI: " + titleString
        },
        xAxis: {
            type: 'datetime',
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: 'Date'
            }
        },
        yAxis: {
            title: {
                text: 'SPI'
            }

        },
        tooltip: {
            pointFormat: " {point.y:.2f}",
        },
        series: [{
            name: 'SPI',
            data: spi_series_data,
            color: 'green',
            lineWidth: 5
        }
        ]
    });


}

function show_chart_for_NDVI_slope(yearwise_ndvi, predicted_yearwise_ndvi, titleString, slope) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;
    //  Highcharts.setOptions({
    //     time:{
    //         useUTC:false
    //     },
    //  })
    Highcharts.chart('slope-chart-container', {

        chart: {
            type: 'line'
        },
        title: {
            text: titleString
        },
        xAxis: {


            //       labels: {
            //         format: "{value:%d-%b-%Y}",
            type: 'datetime',
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: 'Year'
            }
        },
        yAxis: {
            title: {
                text: 'NDVI'
            }

        },
        tooltip: {
            pointFormat: " {point.y:.2f}",
        },
        series: [{
            name: 'NDVI (' + (new Date(app.selectedParam.selectedDate.lbl)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).replace(/ /g, '-') + ')',
            data: yearwise_ndvi,
            color: 'green',
            lineWidth: 5
        },
        {
            name: 'Trend (' + slope.toFixed(4) + ')',
            data: predicted_yearwise_ndvi
        }
        ]
    });


}

function get_cummulative_data(data) {
    let result = [];
    let cur_time, sum_val = '';

    //Push first date and val by default.
    result.push(data[0])
    //loop to calculate sum from start till current iteration.
    for (var i = 1; i < data.length; i++) {
        cur_time = data[i][0]
        sum_val = result[i - 1][1] + data[i][1]
        result.push([cur_time, sum_val])
    }

    return result;
}

function show_chart_for_RF(normal_rf_arr, cuur_rf_arr, cum_normal_rf_arr, cum_cur_rf_arr, titleString, oldStyle, isWeekly) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;
    var chartType = 'column';

    var yAxis = [{

        title: {
            text: 'Rainfall (mm)',

        }

    }, {
        title: {

            text: 'Cumulative Rainfall (mm)'
        },
        opposite: true
    }
    ]

    var series = [cuur_rf_arr, normal_rf_arr, cum_normal_rf_arr, cum_cur_rf_arr];

    var tickPositions = []

    if (oldStyle) {
        series = [
            {
                color: '#7CB5EC',
                type: 'column',
                name: 'Weekly Current RF',
                legendIndex: 0,
                data: cuur_rf_arr ? (cuur_rf_arr.map(x => { x[0] = x[0] + 11 * 30 * 60 * 1000; return x; })) : null
            }, {
                color: '#888',
                //  color:'#7CB5EC',
                type: 'column',
                name: 'Weekly Normal RF',
                legendIndex: 1,
                data: normal_rf_arr ? (normal_rf_arr.map(x => { x[0] = x[0] + 11 * 30 * 60 * 1000; return x; })) : null
            },
            {

                color: '#888',
                type: 'line',
                name: 'Cumumulative Normal Rainfall',
                legendIndex: 3,
                data: cum_normal_rf_arr ? (cum_normal_rf_arr.map(x => { x[0] = x[0] + 11 * 30 * 60 * 1000; return x; })) : null,
                yAxis: 1
            },
            {
                type: 'line',
                color: '#7CB5EC',
                name: 'Cumulative Current Rainfall',
                legendIndex: 2,
                data: cum_cur_rf_arr ? (cum_cur_rf_arr.map(x => { x[0] = x[0] + 11 * 30 * 60 * 1000; return x; })) : null,
                lineWidth: 5,
                yAxis: 1
            },


        ]
    }
    else {



        if (normal_rf_arr && cuur_rf_arr && !cum_normal_rf_arr && !cum_cur_rf_arr) {
            yAxis = yAxis[0]
            series[0].legendIndex = 1;
            series[1].legendIndex = 1;
            series = [series[0], series[1]]
            tickPositions = cuur_rf_arr.data.map(x => x[0])
        }

        if (!normal_rf_arr && !cuur_rf_arr && cum_normal_rf_arr && cum_cur_rf_arr) {
            yAxis = yAxis[0];
            chartType = 'line';
            series[2].legendIndex = 1;
            series[3].legendIndex = 1;
            series = [series[2], series[3]]
            tickPositions = cum_cur_rf_arr.data.map(x => x[0])
        }

    }

    if (tickPositions.length > 12) {
        tickPositions = null;
    }

    console.log("cumchart", series);




    Highcharts.chart('slope-chart-container', {

        chart: {
            type: chartType
        },
        title: {
            useHTML: true,
            text: titleString
        },
        xAxis: {
            type: 'datetime',
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: 'Date'
            },
            tickPositions: tickPositions
        },
        yAxis: yAxis,
        plotOptions: {
            line: {
                marker: {
                    radius: 3,
                    // lineColor:'red',
                    lineWidth: 1
                }
            }
        },
        tooltip: {
            pointFormat: " {point.y:.2f}",
        },
        series: series
    });
}

//Remove overlay and highlight layer if present
function clearOverlayAndHighlightIfShown() {
    if (overlay != null) {
        map.removeOverlay(overlay);
    }

    if (highlight_layer != null) {
        map.removeLayer(highlight_layer);
    }
}

// show map for selected state and parameter
function showParamOnMap(state, param, selectedAggLevel, resetZoom) {

    map.removeLayer(refLayers.district_taluka_layer);
    map.removeLayer(refLayers.district_layer);

    if (selectedAggLevel.id == '3') {
        // map.removeLayer(refLayers.district_taluka_layer);
        map.addLayer(refLayers.district_layer);
        // if(tehsil_label_layer || tehsil_layer){
        //     map.removeLayer(tehsil_layer);
        //     map.removeLayer(tehsil_label_layer);
        // }
    } else {
        // map.removeLayer(refLayers.district_layer);
        map.addLayer(refLayers.district_taluka_layer);
        // tehsil_label_layer = get_label_Layer('4',903,"black","white",3,0.003,"bold italic 12px sans-serif");
        // tehsil_layer = get_Layer('4',900,0.003,'#ccc',1);
        // map.addLayer(tehsil_layer);
        // map.addLayer(tehsil_label_layer);
    }



    // get updated openlayers layer for selected parameter based on selection of District or Block this logic is in params.js
    // var updated_layer = param.getLayer(param, selectedAggLevel);
    var updated_layer = getLayerForParamCommon(param, selectedAggLevel, state);

    // remove previous layer if any
    if (current_param_layer != null) {
        map.removeLayer(current_param_layer);
    }

    map.addLayer(updated_layer);
    current_param_layer = updated_layer;

    // fit map view to the extent of state using data in state_extents array from states.js
    // adjustment of 1 for padding
    var extent = [
        state_extents[state.val].left - 1,
        state_extents[state.val].bottom - 1,
        state_extents[state.val].right + 1,
        state_extents[state.val].top + 1];

    if (resetZoom == true) {
        map.getView().fit(extent, map.getSize());
    }


    var filterstring = state.capname.split("(")[0].split(" ")[0];
    if (state.filterprefix) {
        filterstring = state.filterprefix;
    }

}


function getLayerForParamCommon(param, selectedAggLevel, selectedState) {

    const yyyymmdd_date = param.selectedDate.lbl.split('-').join('');
    let color_map, color_ramp, aux, args, otf, zIndex, timestamp = '';
    let local_param_id = param.param_id
    let param_id_arr = '';
    ///setting attributes depends on different parameter to call layer

    if (param.is_slope) {
        // color_map = get_color_map(param);
        color_ramp = get_color_ramp(param);
        otf = true;
        timestamp = param.selectedDate.val
        args = timestamp + ';' + param.show_years.selected_year + ';yes'

    } else if (param.is_derived_param && param.param_type == 'categorical_string') {
        color_map = get_color_map(param);
        args = yyyymmdd_date;
        otf = true;

        //For trigger 1 which includes : in param id

        if (local_param_id.includes(':')) {
            param_id_arr = param.param_id.split(':')
            local_param_id = param_id_arr[0]
            let dt = param.selectedDate.lbl.split('-').join('');
            if (param.trigger_no == 1) {
                args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt + ';' + param.rainfall_source + ';' ;
                // args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt + ';' + param.rainfall_source + ';' +app.selectedSeason.startDate;
            }
            else {
                if (param_id_arr[1] == 'Irr')
                    args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + '3W;' + dt + ';true;crop;' + dt + ';ndvi_lswi_vci;' + dt + ';smi;' + dt + ';' + param.rainfall_source;
                else
                    args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + '3W;' + dt + ';false;crop;' + dt + ';ndvi_lswi_vci;' + dt + ';smi;' + dt + ';' + param.rainfall_source;
            }
        } else if (param.rainfall_source && param.rainfall_source_send_in_args) {
            args = param.args ? param.args : param.selectedDate.lbl.split('-').join('') + ';' + param.rainfall_source;
        }
        else {
            args = param.args ? param.args : param.selectedDate.lbl.split('-').join('');
        }

        if (param.isSeasonal) {
            console.log("Seasonal param so appending season start date")
            if (!args.endsWith(';' + app.selectedSeason.startDate)) {
                args = args + ';' + app.selectedSeason.startDate;
            }
        }



    } else if (param.is_derived_param && param.param_type != 'categorical_string') {
        color_ramp = get_color_ramp(param);
        otf = true;
        if (param.rainfall_source && param.rainfall_source_send_in_args) {
            args = param.selectedDate.lbl.split('-').join('') + ';' + param.rainfall_source;
        } else {
            args = yyyymmdd_date;
        }

        if (param.isSeasonal) {
            console.log("Seasonal param so appending season start date")
            if (!args.endsWith(';' + app.selectedSeason.startDate)) {
                args = args + ';' + app.selectedSeason.startDate;
            }

        }

    } else if (!param.is_derived_param && param.param_type == 'categorical_string') {
        color_map = get_color_map(param);
        aux = param.param_id == '61' ? 1 : ''
    } else {
        color_ramp = get_color_ramp(param);
        timestamp = param.param_id == '102' ? param.selectedDate.val : '';

        if (param.param_id == '102') {
            var polygonStyleFunction = function (feature, resolution) {

                const value = feature.get('mapvalue');
                var color = '#cccccc';
                zIndex = 999;


                for (var i = 0; i < color_ramp.length; i++) {
                    if (color_ramp[i].val >= value) {
                        color = color_ramp[i].color;
                        break;
                    }
                }

                return new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 5,
                        fill: new ol.style.Fill({
                            color: color
                        }),
                        stroke: new ol.style.Stroke({
                            color: 'transparent',
                            width: 1
                        }),

                    })



                })
            }

        }
    }

    var source_id = null;

    if (local_param_id == '102') {
        source_id = '10';
    }
    else if (local_param_id == '94' || local_param_id == '95') {
        source_id = '2';
    }
    else {
        source_id = selectedAggLevel.id;
    }

    // if (local_param_id == '50054') {
    //     args = args + ';' + 'onlycurrent';
    // }

    const layer = buildGSLayer({
        source_id: source_id,
        param_id: local_param_id,
        prefix: local_param_id == '102' ? 'R' : 'C91',
        highlight_prefix: local_param_id == '102' ? null : ((selectedState.val == 'ALLD' ? 'C91' : selectedState.val)),
        yyyymmdd_date: yyyymmdd_date,
        timestamp: timestamp,
        args: args,
        zIndex: zIndex,
        property_path: property_path_dict[local_param_id] ? property_path_dict[local_param_id] : '',
        color_map: color_map,
        color_ramp: color_ramp,
        otf: otf,
        aux: aux,
        styleFunction: polygonStyleFunction
    });
    return layer;
}


function initMap() {

    map = new ol.Map({
        target: 'map',
        layers: [refLayers.state_layer],
        view: new ol.View({
            projection: 'EPSG:4326',
            center: [78.9629, 22.5937],
            zoom: 5,
            padding: [0, window.innerWidth < 1024 ? 0 : 700, 0, 0]
        })
    });


    map.addControl(new ol.control.ScaleLine());

    


    setInterval(function () {
        map.updateSize();
        if (leftchart) {
            leftchart.reflow();
        }
        if (rightChart) {
            rightChart.reflow();
        }
    }, 500);


    function constructAdminFeatureDisplayString(feature, selectedParam, selectedAggLevel) {

        var geoentity_id = feature.get('geoentity_id');
        var geoentity_name = feature.get('name');

        if (selectedParam.id == '94' || selectedParam.id == '95') {
            return geoentity_name;
        }


        var state_code = geoentity_id.substring(0, 6);
        state_code = state_code.replace('D', '');
        var state_name = stateNameByStateCode(state_code);

        state_name = state_name.includes('Invalid Code') ? '' : state_name.toUpperCase();
        var geoentity_parent_name = feature.get('parent_name')

        //If zone level district then parent is state else foe tehsil parent name is distric name
        geoentity_parent_name = app.selectedAggLevel.id == '3' ? '' : geoentity_parent_name;

        console.log('geoentity_parent_name', geoentity_parent_name);
        var mean = feature.get('mapvalue')
        var popover = document.createElement('div');
        var param_value = feature.get('param_value')
        var mean_formatted = mean;

        if (selectedParam.tableValueFormatter) {
            mean_formatted = selectedParam.tableValueFormatter(mean);
        }

        mean_formatted = mean_formatted + (selectedParam.param_unit ? selectedParam.param_unit : '');



        if (selectedParam.valueConvertor) {
            mean_formatted = selectedParam.valueConvertor(mean_formatted);
        }

        var forret = '<div class="popover-content">' + state_name + geoentity_parent_name + '<span style="font-style:italic">' + geoentity_name + '</span><div></div><div><strong>' + app.selectedParam.chart.title + '</strong>' + ': ' + mean_formatted + '</div></div>'
        if (selectedAggLevel.val == 'Block') {
            forret = '<span style="font-style:italic">' + geoentity_name + '</span>' + ', ' + geoentity_parent_name + ', ' + state_name
        }
        else {
            forret = geoentity_name + ', ' + state_name
        }

        console.log('Title string', forret, selectedAggLevel)
        return forret;


    }

    map.on('click', async function (evt) {

        var feature = map.forEachFeatureAtPixel(evt.pixel,
            function (feature) {
                return feature;
            });

        if (feature) {
            //Block for NDVI Slope
            if (app.selectedParam.param_id == '50000') {

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);

                var yearwise_ndvi = get_yearwise_ndvi_for_slope(feature);
                var predicted_yearwise_ndvi = get_predicted_yearwise_ndvi_for_slope(yearwise_ndvi);
                show_chart_for_NDVI_slope(yearwise_ndvi, predicted_yearwise_ndvi, titleString, get_predicted_yearwise_slope(yearwise_ndvi));

            }
            else if (app.selectedParam.param_id == '50058') {


                var jun1date = new Date(0);
                var nextDate = new Date(2099, 12, 12);

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);
                console.log("cumchart feature param value", app.selectedAggLevel, feature.get('geoentity_id'), app.selectedParam.selectedDate.val, jun1date);

                //geoentity_source_id = '', prefix = '', params = '', geom = null, args = null, print_url = false
                var serverdat = await get_geoentity_otf_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: '50058', args: 'from_time:19000101;to_time:20990101' });
                var curr_series = get_chart_series({ name: 'SPI', data: serverdat, property_path: '', geoentity_id: feature.get('geoentity_id'), param_id: '50058', cumulative: false });

                curr_series[0].type = 'column';
                curr_series[0].color = 'blue';
                curr_series[0].lineWidth = 5;

                console.log(curr_series.data);

                show_chart_for_SPI(curr_series[0].data, titleString);
            }

            else if (app.selectedParam.param_id == '50054') {

                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);

                while ((nextDate.getTime() / 1000) < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);
                console.log("cumchart feature param value", app.selectedAggLevel, feature.get('geoentity_id'), app.selectedParam.selectedDate.val, jun1date);
                var serverdat = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.rainfall_source == 'IMD') ? '76' : '74'), from_time: jun1date.getTime() / 1000, to_time: parseInt((new Date()).getTime() / 1000) + 1 });
                var curr_series = get_chart_series({ name: 'Current cumulative weekly rainfall (mm)', data: serverdat, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.rainfall_source == 'IMD') ? '76' : '74'), cumulative: false });

                console.log("cumr chart serverdat", curr_series);
                var lastts = curr_series[0]['data'][curr_series[0]['data'].length - 1][0]


                var serverdat_norm = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.rainfall_source == 'IMD') ? '77' : '75'), from_time: jun1date.getTime() / 1000, to_time: parseInt(lastts / 1000) + 1 });

                var norm_series = get_chart_series({ name: 'Normal cumulative weekly rainfall (mm)', data: serverdat_norm, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.rainfall_source == 'IMD') ? '77' : '75'), cumulative: false });

                curr_series[0].type = 'column';
                curr_series[0].color = 'blue';
                curr_series[0].lineWidth = 5;

                norm_series[0].color = 'gray';
                norm_series[0].type = 'column';

                show_chart_for_RF(null, null, norm_series[0], curr_series[0], titleString);
            }
            else if (app.selectedParam.param_id == '76' || app.selectedParam.param_id == '74') {

                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);
               
                while ((nextDate.getTime() / 1000) < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);
                console.log("cumchart feature param value", app.selectedAggLevel, feature.get('geoentity_id'), app.selectedParam.selectedDate.val, jun1date);
                var serverdat = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: app.selectedParam.param_id, from_time: jun1date.getTime() / 1000, to_time: parseInt((new Date()).getTime() / 1000) + 1 });
                var curr_series = get_chart_series({ name: 'Current weekly rainfall(mm)', data: serverdat, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: app.selectedParam.param_id });


                console.log("cumr chart serverdat", curr_series);
                var lastts = curr_series[0]['data'][curr_series[0]['data'].length - 1][0]



                var serverdat_norm = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: app.selectedParam.param_id == '74' ? '75' : '77', from_time: jun1date.getTime() / 1000, to_time: parseInt(lastts / 1000) + 1 });

                var norm_series = get_chart_series({ name: 'Normal weekly rainfall(mm)', data: serverdat_norm, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: app.selectedParam.param_id == '74' ? '75' : '77' });

                //curr_series[0].type = 'line';
                curr_series[0].color = 'blue';
                //curr_series[0].lineWidth = 5;

                norm_series[0].color = 'gray';
                //norm_series[0].type = 'line';



                show_chart_for_RF(norm_series[0], curr_series[0], null, null, titleString);

            }
            else if (app.selectedParam.param_id == '50063' || app.selectedParam.param_id == '50064') {

                var jun1timestamp = 1654021800000;
           
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                console.log('Next date',nextDate);
                nextDate.setFullYear(nextDate.getFullYear() + 1);

                while ((nextDate.getTime() / 1000) < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                jun1date = new Date(yyyymmddToTimestamp(app.selectedSeason.startDate));

                var todateprox = new Date();
                todateprox = new Date(yyyymmddToTimestamp(app.selectedSeason.endDate));

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);
                console.log("cumchart feature param value", app.selectedAggLevel, feature.get('geoentity_id'), app.selectedParam.selectedDate.val, jun1date);
                var serverdat = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.param_id == '50063') ? '98' : '99'), from_time: jun1date.getTime() / 1000, to_time: parseInt((todateprox).getTime() / 1000) + 1 });



                var curr_series = get_chart_series({ name: 'Current daily rainfall (mm)', data: serverdat, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.param_id == '50063') ? '98' : '99') });

                console.log("cumr chart serverdat", curr_series);
                var lastts = curr_series[0]['data'][curr_series[0]['data'].length - 1][0]
                console.log("LASTTS", new Date(lastts), app.selectedParam.param_id);

                var serverdat_norm = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.param_id == '50063') ? '101' : '103'), from_time: jun1date.getTime() / 1000, to_time: parseInt(lastts / 1000) + 1 });

                var norm_series = get_chart_series({ name: 'Normal daily rainfall (mm)', data: serverdat_norm, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.param_id == '50063') ? '101' : '103') });

                curr_series[0].type = 'line';
                curr_series[0].color = 'blue';
                curr_series[0].lineWidth = 5;

                norm_series[0].color = 'gray';
                norm_series[0].type = 'line';

                show_chart_for_RF(norm_series[0], curr_series[0], null, null, titleString);

            }
            else if (app.selectedParam.param_id == '50065' || app.selectedParam.param_id == '50066') {

                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);
                console.log('Next date is',nextDate);
                while ((nextDate.getTime() / 1000) < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                jun1date = new Date(yyyymmddToTimestamp(app.selectedSeason.startDate));

                var todateprox = new Date();
                todateprox = new Date(yyyymmddToTimestamp(app.selectedSeason.endDate));

                var titleString = constructAdminFeatureDisplayString(feature, app.selectedParam, app.selectedAggLevel);
                console.log("cumchart feature param value", app.selectedAggLevel, feature.get('geoentity_id'), app.selectedParam.selectedDate.val, jun1date);
                var serverdat = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.param_id == '50065') ? '98' : '99'), from_time: jun1date.getTime() / 1000, to_time: parseInt((todateprox).getTime() / 1000) + 1 });
                var curr_series = get_chart_series({ name: 'Current cumulative daily rainfall (mm)', data: serverdat, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.param_id == '50065') ? '98' : '99'), cumulative: true });




                console.log("cumr chart serverdat", curr_series);
                var lastts = curr_series[0]['data'][curr_series[0]['data'].length - 1][0]
                console.log("LASTTS", new Date(lastts), app.selectedParam.param_id);


                var serverdat_norm = await get_geoentity_param_values({ geoentity_source_id: app.selectedAggLevel.id, prefix: feature.get('geoentity_id'), params: ((app.selectedParam.param_id == '50065') ? '101' : '103'), from_time: jun1date.getTime() / 1000, to_time: parseInt(lastts / 1000) + 1 });

                var norm_series = get_chart_series({ name: 'Normal cumulative daily rainfall (mm)', data: serverdat_norm, property_path: 'value.mean', geoentity_id: feature.get('geoentity_id'), param_id: ((app.selectedParam.param_id == '50065') ? '101' : '103'), cumulative: true });


                curr_series[0].type = 'line';
                curr_series[0].color = 'blue';
                curr_series[0].lineWidth = 5;

                norm_series[0].color = 'gray';
                norm_series[0].type = 'line';

                show_chart_for_RF(null, null, norm_series[0], curr_series[0], titleString);

            }
            else {


                var geoentity_id = feature.get('geoentity_id');
                var geoentity_name = feature.get('name');


                var state_code = geoentity_id.substring(0, 6);
                state_code = state_code.replace('D', '');
                var state_name = stateNameByStateCode(state_code);


                state_name = state_name.includes('Invalid Code') ? '' : state_name.toUpperCase() + '-';
                var geoentity_parent_name = feature.get('parent_name')

                //If zone level district then parent is state else foe tehsil parent name is distric name
                geoentity_parent_name = app.selectedAggLevel.id == '3' ? '' : geoentity_parent_name + '-';

                console.log('geoentity_parent_name', geoentity_parent_name);
                var mean = feature.get('mapvalue')
                var popover = document.createElement('div');
                var param_value = feature.get('param_value')
                var mean_formatted = mean;

                if (app.selectedParam.tableValueFormatter) {
                    mean_formatted = app.selectedParam.tableValueFormatter(mean);
                }

                mean_formatted = mean_formatted + (app.selectedParam.param_unit ? app.selectedParam.param_unit : '');

                popover.className = 'ol-popover';

                if (app.selectedParam.valueConvertor) {
                    mean_formatted = app.selectedParam.valueConvertor(mean_formatted);
                }



                if (app.selectedParam.param_id == '61') {
                    if (mean == 'Yes') {
                        var url = param_value.auxdata
                        popover.innerHTML = '<div class="popover-content" ><span style="font-weight:bold;color:blue">' + geoentity_name + ' (' + state_name + ')</span><div></div><div>' + app.selectedParam.chart.title + '' + ': ' + mean_formatted + '</div><div>Contingency Plan' + ': <a href="' + url + '" target="_blank"' + '>Download</a></div></div>';
                    } else {
                        popover.innerHTML = '<div class="popover-content">' + state_name + geoentity_parent_name + '<span style="font-style:italic">' + geoentity_name + '</span><div></div><div><strong>' + app.selectedParam.chart.title + '</strong>' + ': ' + mean_formatted + '</div></div>';
                    }

                } else if (app.selectedParam.param_id == '94' || app.selectedParam.param_id == '95') {

                    var geoentity_id = feature.get('geoentity_id');
                    var geoentity_name = feature.get('name');

                    var cropdat = await get_geoentity_param_values({ geoentity_source_id: '2', prefix: geoentity_id, params: '100', from_time: 0, to_time: 2000000000 });

                    console.log("Crop data", cropdat);
                    if (cropdat) {
                        console.log("Crop data is not null", cropdat, app.selectedParam.selectedDate);
                        var targetdata = null;
                        try {
                            targetdata = cropdat[geoentity_id]["param_values"]['100'][app.selectedParam.selectedDate.val].value
                        }
                        catch{

                        }
                        var categories = Object.keys(targetdata);
                        console.log("Crop categories", categories);

                        categories = categories.filter(x => x != "Total");
                        categories.push("Total");

                        var series_arr = [
                            {
                                name: 'Normal Season',
                                data: []
                            },
                            {
                                name: 'Normal Corr. Week',
                                data: []
                            },
                            {
                                name: 'Current Year',
                                data: []
                            },
                            {
                                name: 'Last Year',
                                data: []
                            },
                        ]

                        for (var j = 0; j < series_arr.length; j++) {
                            var ser = series_arr[j];
                            for (var i = 0; i < categories.length; i++) {
                                var catg = categories[i];
                                if (targetdata[catg]) {
                                    ser.data[i] = targetdata[catg][j]
                                }
                                else {
                                    ser.data[i] = 0;
                                }
                            }
                        }

                        console.log("crop", categories, series_arr);

                        Highcharts.chart('slope-chart-container', {

                            chart: {
                                type: 'column'
                            },
                            title: {
                                useHTML: true,
                                text: geoentity_name
                            },
                            xAxis: {
                                categories: categories
                            },
                            yAxis: {

                                title: {
                                    text: 'Area (Lakh hectares)',

                                }

                            },
                            plotOptions: {
                                column: {
                                    pointPadding: 0.2,
                                    borderWidth: 0
                                }
                            },
                            tooltip: {
                                pointFormat: " {point.y:.2f}",
                            },
                            series: series_arr
                        });

                        app.is_show_slope_chart = true;


                    }

                    popover.innerHTML = '<div class="popover-content">' + state_name + '<div><strong>' + app.selectedParam.chart.title + '</strong>' + ': ' + mean_formatted + '</div></div>';

                }
                else {

                    popover.innerHTML = '<div class="popover-content">' + state_name + geoentity_parent_name + '<span style="font-style:italic">' + geoentity_name + '</span><div></div><div><strong>' + app.selectedParam.chart.title + '</strong>' + ': ' + mean_formatted + '</div></div>';
                }



                if (app.selectedParam.param_id == '102') {
                    var dat = await get_geoentity_param_values({ geoentity_source_id: '10', prefix: geoentity_id, params: '102', from_time: 0, to_time: 2000000000 });
                    // console.log(dat);

                    var series = [];

                    var ser = get_chart_series({
                        data: dat,
                        param_id: 102,
                        geoentity_id: geoentity_id,
                        property_path: 'value.current_year',
                        name: 'Current Year'
                    })

                    ser[0].data = ser[0].data.map(xtt => { xtt[0] = xtt[0] + 1000 * 11 * 30 * 60; return xtt; })
                    ser[0].color = 'blue';
                    ser[0].lineWidth = '5';

                    series.push(ser[0])

                    ser = get_chart_series({
                        data: dat,
                        param_id: 102,
                        geoentity_id: geoentity_id,
                        property_path: 'value.last_year',
                        name: 'Last Year'
                    })

                    ser[0].data = ser[0].data.map(xtt => { xtt[0] = xtt[0] + 1000 * 11 * 30 * 60; return xtt; })
                    ser[0].color = 'orange';
                    ser[0].lineWidth = '2';

                    series.push(ser[0])


                    ser = get_chart_series({
                        data: dat,
                        param_id: 102,
                        geoentity_id: geoentity_id,
                        property_path: 'value.avg_10year',
                        name: '10 Year Average'
                    })

                    ser[0].data = ser[0].data.map(xtt => { xtt[0] = xtt[0] + 1000 * 11 * 30 * 60; return xtt; })
                    ser[0].color = 'gray';
                    ser[0].lineWidth = '2';

                    series.push(ser[0])



                    console.log(ser);
                    app.is_show_slope_chart = true;
                    Highcharts.chart('slope-chart-container', {

                        chart: {
                            type: 'line'
                        },
                        title: {
                            text: geoentity_name
                        },
                        xAxis: {

                            maxPadding: 0.1,

                            type: 'datetime',
                            labels: {
                                format: "{value:%d-%b-%Y}",
                            },
                            title: {
                                text: 'Date'
                            }
                        },
                        yAxis: {
                            title: {
                                text: 'Live Storage BCM'
                            }
                        },
                        tooltip: {
                            pointFormat: " {point.y:.2f}",
                        },
                        plotOptions: { series: { marker: { enabled: false } } },
                        series: series
                    });
                }

                clearOverlayAndHighlightIfShown();

                overlay = new ol.Overlay({
                    element: popover,
                    positioning: 'center-center',
                    offset: [0, -50],
                    stopEvent: true
                });

                overlay.setPosition(evt.coordinate);
                map.addOverlay(overlay);

                var vectorSource = new ol.source.Vector({
                    features: [feature]
                });

                highlight_layer = new ol.layer.Vector({
                    source: vectorSource,
                    style: new ol.style.Style({
                        stroke: new ol.style.Stroke({
                            color: 'red',
                            width: 2
                        })
                    }),
                    zIndex: 99999
                });

                map.addLayer(highlight_layer);
            }

        }
    });

}



var sortedParams = Object.values(paramsDict);

sortedParams.sort(function (a, b) {
    if (a.order == undefined || b.order == undefined) {
        return -1;
    }

    return a.order - b.order;
});

function set_show_param(params, rainfall_source, obj) {
    for (var [key, param_value] of Object.entries(params)) {
        if (param_value.rainfall_source && param_value.rainfall_source == rainfall_source) {
            param_value.is_not_show = false;
        } else if (param_value.rainfall_source && param_value.rainfall_source != rainfall_source) {
            param_value.is_not_show = true;
        }
    }


    // let seleted_param = obj.selectedParam;
    // if(seleted_param.rainfall_source &&  !seleted_param.is_derived_param && rainfall_source == 'IMD'){
    //     obj.selectedParam = params['76']
    // }else if(seleted_param.rainfall_source &&  !seleted_param.is_derived_param && rainfall_source == 'GSMAP'){
    //     obj.selectedParam = params['74']
    // }
    // else if(seleted_param.rainfall_source && rainfall_source == 'IMD' ){
    //     obj.selectedParam = params[seleted_param.param_id+':IMD']

    // }else if(seleted_param.rainfall_source &&  rainfall_source == 'GSMAP'){
    //     obj.selectedParam = params[seleted_param.param_id+':GSMAP']
    // }



    // console.log('obj.selectedParam',obj.selectedParam);
    // obj.selectedParam = obj.selectedParam.is_not_show ? paramsDict['50038:IMD'] : obj.selectedParam
}

// main Vue app
app = new Vue({
    el: '#app',
    data: {
        sortKey: 'name',
        reverse: true,
        lang: 'en',
        params: paramsDict,
        sortedParams: sortedParams,
        states: states,
        mapsandchartsupdatedonce: false,
        dataPending: false,
        searchText: '',
        aggLevels: aggLevels,
        clickedCounter: { y: -1 },
        selectedParam: paramsDict['50065'],
        selectedAggLevel: aggLevels[0],
        selectedState: states[0],
        counterData: [],
        seasonList: seasonList,
        selectedSeason: seasonList[2],
        // source :{'imd':{key:'imd',value:'IMD'},'gsmap':{key:'gsmap',value:'GSMAP'}},
        // selectedSource:source[0],
        dataTableShown: false,

        isDesktop: window.innerWidth >= 1024,
        mobileUI: { showControls: false, showBarChart: false, showPieChart: false, showCounters: false, showParamDescription: false },
        is_show_slope_chart: false,
        rainfallOptions: rainfallOptions,
        selected_rainfall_options: rainfallOptions[0]
    },

    // this is the first function that is called after framework loads, program starts here
    async mounted() {
        initMap();
        set_show_param(this.params, this.selected_rainfall_options, this);
        await getAvlDates(this.selectedAggLevel);
        await getAvlDates({ id: '2' });
        this.updateMapsandCharts(true);
    },



    methods: {
        // exportTableToPdf function for exporting table to pdf
        exportTableToPdf() {
            var doc = new jsPDF('p', 'pt');
            doc.autoTable({ html: '#tabledata' });
            doc.save('table.pdf');
        },
        translate(key) {
            if (translation[key] && translation[key][this.lang]) {
                return translation[key][this.lang];
            }
            else if (translation[key] && translation[key]['en']) {
                translation[key]['en']
            }
            else {
                'Invalid key:' + key;
            }
        },
        // exportTableToExcel function for exporting table to excel
        exportTableToExcel() {
            var saveAs = (function () {
                var view = new Uint8Array(3);
                return function (blob, name) {
                    var URL = window.URL || window.webkitURL;
                    var a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                };
            }());



            var table = document.getElementById("tabledata");
            var wb = XLSX.utils.table_to_book(table, { sheet: "Sheet JS" });
            var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'binary' });
            function s2ab(s) {
                var buf = new ArrayBuffer(s.length);
                var view = new Uint8Array(buf);
                for (var i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
                return buf;
            }
            saveAs(new Blob([s2ab(wbout)], { type: "application/octet-stream" }), 'table.xlsx');
        },
        // show dataTable as tableData in modal
        showDataTable(counter) {
            
            if (counter.y < 0) {
                for (var counterIndex = 0; counterIndex < this.counterData.length; counterIndex++) {
                    if (this.counterData[counterIndex].y > counter.y) {
                        counter = this.counterData[counterIndex];
                    }
                }
            }

            this.reverse = true;
            this.dataTableShown = true;
            this.clickedCounter = counter;
            this.clickedCounter.filteredData = JSON.parse(JSON.stringify(counter.tableData));
            this.searchText = '';
            this.sortBy('state');
            console.log('Selected Param',this.selectedParam);
            
            if(this.selectedParam.param_id == '102' || this.selectedParam.param_id == '61')
                this.sortBy('Reservoir')
            
        },
        //searchTable function for searching table
        searchTable() {
            if (this.searchText == '') {
                this.clickedCounter.filteredData = this.clickedCounter.tableData;
                this.$forceUpdate();
                return;
            }

            this.clickedCounter.filteredData = this.clickedCounter.tableData.filter(function (row) {
                return Object.keys(row).some(function (key) {
                    return String(row[key]).toLowerCase().indexOf(app.searchText.toLowerCase()) > -1;
                });
            });
            // force update of ui
            this.$forceUpdate();
        },
        // sortBy function for sorting table
        sortBy(key) {
            this.sortKey = key;
            this.reverse = !this.reverse;
            this.clickedCounter.filteredData.sort(function (a, b) {
                if (app.reverse == true) {
                    var atemp = a;
                    a = b;
                    b = atemp;
                }
                else {
                    console.log("not reversing keys", key);
                }

                var akey = a[key];
                var bkey = b[key];

                if (key == 'Reservoir') {
                    akey = a['name'];
                    bkey = b['name'];
                } else {
                    akey = a[key];
                    bkey = b[key];
                }


                if (key == 'name') {
                    return akey.localeCompare(bkey);
                } else if (key == 'Reservoir') {
                    return bkey.localeCompare(akey);
                }
                else if (key == 'parent_name') {
                    return (a['state'] + a['parent_name']).localeCompare(b['state'] + b['parent_name']);
                }
                else if (key == 'state') {
                    return (a['state'] + a['parent_name'] + a['name']).localeCompare(b['state'] + b['parent_name'] + b['name']);
                }
                else {
                    return parseFloat(akey) - parseFloat(bkey);
                }


            });
            this.$forceUpdate();
        },
        // this function is called when user selects a parameter from dropdown this updates charts and maps
        updateMapsandCharts(resetZoom) {
            this.mapsandchartsupdatedonce = true;
            this.is_show_slope_chart = false;
            if (this.selectedParam.not_zonal) {
                this.selectedState = states[0];
            }
            // set_show_param(this.params, this.selected_rainfall_options, this);
            clearOverlayAndHighlightIfShown();
            this.clickedCounter = { y: -1 };
            this.dataPending = true;
            setTimeout(() => { this.updateMapsandChartsHelper(resetZoom); }, 100);

        },

        /*
        
         <div>
        <span class="header-select-label">Date:</span>
        <select v-model="selectedParam.selectedDate" @change="updateMapsandCharts">
        <option v-for="option in selectedParam.avl_date_options" :value="option" :key="option.val">
          {{ option.lbl }}
        </option>
        <button @change="nextParamDate">
          Previous
        </button>
        <button @change="prevParamDate">
          Next
        </button>
      </select>
      </div>

        */

        nextParamDate() {

            console.log("Next param date called")
            let si = 0
            for (; si < this.selectedParam.avl_date_options.length; si++) {
                var cur_date = this.selectedParam.avl_date_options[si]
                if(this.selectedParam.isSeasonal){
                    if (cur_date.val == this.selectedParam.selectedDate.val && cur_date.dtstr < this.selectedSeason.endDate) {

                        break;
    
                    }

                }else{
                    if (cur_date.val == this.selectedParam.selectedDate.val ) {

                        break;
    
                    }
                }
            }

            if (si < (this.selectedParam.avl_date_options.length - 1)) {
                si++;
                this.selectedParam.selectedDate = this.selectedParam.avl_date_options[si];
                this.updateMapsandCharts();
            }

        },
        prevParamDate() {

            console.log("Prev param date called")
            let si = 0
            for (; si < this.selectedParam.avl_date_options.length; si++) {
                console.log('PREVVVV DATE',this.selectedParam.avl_date_options[si],this.selectedSeason)
                var cur_date = this.selectedParam.avl_date_options[si]


                if(this.selectedParam.isSeasonal){
                    if (cur_date.val == this.selectedParam.selectedDate.val && cur_date.dtstr > this.selectedSeason.startDate) {

                        break;
    
                    }

                }else{
                    if (cur_date.val == this.selectedParam.selectedDate.val ) {

                        break;
    
                    }
                }
              
            }

            if (si > 0) {
                si--;
                this.selectedParam.selectedDate = this.selectedParam.avl_date_options[si];
                this.updateMapsandCharts();
            }

        },

        changeSelectedParameter() {
            if (this.selectedParam.rainfall_source) {
                this.update_rainfall_source()
            }
            else {


                this.updateMapsandCharts()
            }

        },
        // update_rainfall_param(){

        //     let seleted_param = this.selectedParam;
        //     for(var [key, param_value] of Object.entries(this.params)){
        //        if(param_value.name == seleted_param.name && !param_value.is_not_show){
        //         param_value.is_not_show = true;
        //        } 
        //        if(param_value.name == seleted_param.name && param_value.is_not_show){
        //         param_value.is_not_show = true;
        //        } 
        //     }

        //     this.updateMapsandCharts();
        // },
        updateMapsandChartsHelper(resetZoom) {
            showParameterChart(this.selectedState, this.selectedParam, this.selectedAggLevel);
            showParamOnMap(this.selectedState, this.selectedParam, this.selectedAggLevel, resetZoom);
        },
        update_season() {

            if (this.selectedParam.onlyMonsoon && this.selectedSeason.seasonName != 'monsoon') {
                console.log("Only monsoon parameter selected", "slectedSeason", this.selectedSeason.seasonName);
                this.selectedParam = paramsDict['50065'];
            }

            console.log('Selected Param in update season',this.selectedParam,this.selectedParam.avl_date_options,app.selectedSeason.startDate,app.selectedSeason.endDate);
            

            var filteredDates = this.selectedParam.avl_date_options.filter(function (dtf) {
                return parseInt(app.selectedSeason.startDate) <= parseInt(dtf.dtstr) && parseInt(app.selectedSeason.endDate) >= parseInt(dtf.dtstr)
            });

            console.log('Season list',app.seasonList);

            if (filteredDates.length > 0) {
                this.selectedParam.selectedDate = filteredDates[filteredDates.length - 1];
                console.log("Season end date", app.selectedSeason.endDate, filteredDates);
                this.updateMapsandCharts();
            }
        },
        update_rainfall_source() {
            let selectedParam = this.selectedParam;

            for (let [key, param_value] of Object.entries(this.params)) {
                console.log("Inspecting param ", selectedParam.name, param_value.name, this.selected_rainfall_options)
                if (param_value.name == selectedParam.name) {

                    param_value.is_not_show = (param_value.rainfall_source != this.selected_rainfall_options)
                    console.log("Inspecting param due to name matched.", "name matched", "is now show", param_value.is_not_show);
                    if (!param_value.is_not_show) {
                        this.selectedParam = this.params[key];
                    }

                }

                // console.log('Testing vue component');
            }

            /*
            for(let [key,param_value] of Object.entries(this.params)){
                if(param_value.name == selectedParam.name && !param_value.is_not_show){
                    this.selectedParam = this.params[key]
                    
                    
                    if(this.selectedParam.avl_date_options.filter(x=>x.lbl==selectedParam.selectedDate.lbl).length>0){
                        this.selectedParam.selectedDate = this.selectedParam.avl_date_options.filter(x=>x.lbl==selectedParam.selectedDate.lbl)[0]
                    } 

                }
            } */

            this.updateMapsandCharts(true);




        }
    }
});



