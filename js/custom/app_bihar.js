// global varialbles
import { buildGSLayer, buildGsLabelLayer } from "./gs-ol-0.3.js";
import app_config from "./app_config.js";
import {
    get_geoentity_param_values,
    get_geoentity_otf_param_values,
    get_chart_series,
    get_geoentities,
} from "./gs-client-0.3.js";
import {
    paramsDict,
    getAvlDates,
    get_color_ramp,
    get_color_map,
    rainfallOptions,
} from "./params.js";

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
    const year = currentDate.getFullYear();
    const lastYear = year - 1;

    // console.log("Called Get season");

    // // Define season start dates
    // const seasonStartDates = {
    //   postMonsoon: new Date(year, 9, 1), // Oct of past year
    //   winter: new Date(year, 0, 1), // Jan
    //   preMonsoon: new Date(year, 2, 1), // Mar
    //   monsoon: new Date(year, 5, 1), // Jun
    // };

    // const seasonEndDates = {
    //   postMonsoon: new Date(year + 1, 0, 1), // Oct of past year
    //   winter: new Date(year, 3, 1), // Jan
    //   preMonsoon: new Date(year + 1, 4, 31), // Mar
    //   monsoon: new Date(year, 9, 2), // Jun
    // };

    const seasonStartDates = {
        monsoon: new Date(currentDate.getFullYear(), 5, 1), // Jun
        postMonsoon: new Date(currentDate.getFullYear(), 9, 1), // Oct of past year
        winter: new Date(currentDate.getFullYear(), 0, 1), // Jan
        preMonsoon: new Date(currentDate.getFullYear(), 2, 0), // Mar
    };

    const seasonEndDates = {
        monsoon: new Date(currentDate.getFullYear(), 8, 30), // Jun
        postMonsoon: new Date(currentDate.getFullYear(), 11, 31), // Oct of past year
        winter: new Date(currentDate.getFullYear(), 1, 28), // Jan
        preMonsoon: new Date(currentDate.getFullYear(), 4, 31), // Mar
    };

    console.log(
        "Season start dates:-",
        seasonStartDates,
        seasonEndDates,
        seasonEndDates
    );
    // Generate the list of objects
    const seasonList = [];

    // Push the current season
    const currentSeason = getCurrentSeason(
        seasonStartDates,
        seasonEndDates,
        currentDate
    );
    console.log("\n Current season", currentSeason, seasonStartDates);
    seasonList.push({
        seasonName: currentSeason,
        label: getSeasonLabel(currentSeason, currentDate),
        startDate: formatDate(seasonStartDates[currentSeason]),
        endDate: formatDate(seasonEndDates[currentSeason]), // Add endDate for the current season
    });

    // Push the preceding seasons dynamically
    for (let i = 1; i <= numPastSeasons; i++) {
        const pastSeason = getPastSeason(currentSeason, i);

        const year =
            pastSeason === "postMonsoon" && i > 1 ?
                currentDate.getFullYear() - 1 :
                currentDate.getFullYear();

        const startDate = new Date(
            year,
            seasonStartDates[pastSeason].getMonth(),
            seasonStartDates[pastSeason].getDate()
        );
        const endDate = new Date(
            year,
            seasonEndDates[pastSeason].getMonth(),
            seasonEndDates[pastSeason].getDate()
        );

        console.log("Season pushing", seasonEndDates[pastSeason]);

        seasonList.push({
            seasonName: pastSeason,
            label: getSeasonLabel(pastSeason, startDate),
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });

        console.log(
            "season pushing",
            pastSeason,
            getSeasonLabel(pastSeason, startDate),
            formatDate(startDate),
            formatDate(endDate)
        );

        if (pastSeason === "postMonsoon" && i > 1) {
            currentDate.setFullYear(currentDate.getFullYear() - 1);
        }
    }

    return seasonList;
}

function getSecondLastMarch31() {
    const now = new Date();
    const currentYear = now.getFullYear();

    // Calculate second last March 31
    const secondLastMarch31 =
        now.getMonth() > 2 || (now.getMonth() === 2 && now.getDate() > 31) ?
            new Date(currentYear - 1, 2, 31) // If past March, use last year

            :
            new Date(currentYear - 2, 2, 31); // If before or on March, use two years back

    return secondLastMarch31;
}
// Helper function to get the current season
function getCurrentSeason(seasonStartDates, seasonEndDates, currentDate) {
    console.log(
        "Cuurent date :::::",
        currentDate,
        seasonStartDates,
        seasonEndDates
    );
    for (const season in seasonStartDates) {
        //Comment on 29/02/2024
        console.log(
            "Season start date and end date",
            seasonStartDates[season],
            typeof seasonStartDates[season],
            seasonEndDates[season]
        );
        if (
            currentDate > seasonStartDates[season] &&
            currentDate <= seasonEndDates[season]
        ) {
            console.log("Entered in season ", season);
            // if (currentDate >= seasonStartDates[season])
            return season;
        }
    }
}

// Helper function to get a past season dynamically
function getPastSeason(currentSeason, pastSeasons) {
    console.log("Entered in Getpastsesaon");
    const seasons = ["postMonsoon", "winter", "preMonsoon", "monsoon"];
    const currentIndex = seasons.indexOf(currentSeason);
    // console.log("Current season index", currentSeason, currentIndex);
    const pastIndex =
        (currentIndex - pastSeasons + seasons.length * 10) % seasons.length; // Handle circular indexing
    // console.log("Past season index", pastIndex);
    return seasons[pastIndex];
}

// Helper function to get the label for a season
function getSeasonLabel(season, startDate) {
    switch (season) {
        case "postMonsoon":
            return `Oct-Dec (${startDate.getFullYear()}-${startDate.getFullYear() + 1
                })`;
        case "winter":
            return `Jan-Feb (${startDate.getFullYear() - 1
                }-${startDate.getFullYear()})`;
        case "preMonsoon":
            return `Mar-May (${startDate.getFullYear() - 1
                }-${startDate.getFullYear()})`;
        case "monsoon":
            return `Jun-Sep (${startDate.getFullYear()}-${startDate.getFullYear() + 1
                })`;
        default:
            return "";
    }
}

// Helper function to format date as yyyymmdd
function formatDate(date) {
    console.log("Date into Format date:::", date);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`;
}

// Example usage with 5 past seasons
const seasonList = getSeasonList(8);
seasonList.reverse();

// console.log("Seasonlist", seasonList);

var current_param_layer = null;
var highlight_layer = null;
var map = null;
var clippingLayer = true;
var overlay = null;
var tehsil_label_layer,
    tehsil_layer = null;

var rightChart = null;
var leftchart = null;
const NUM_HISTOGRAM_BINS = 24;

var app = null;
var country_code = "C91";

const { jsPDF } = window.jspdf;

var aggLevels = [{
    lbl: "Panchayat",
    val: "Panchayat",
    id: 31,
}
];



const geojsonUrl = "https://vedas.sac.gov.in/vstatic/bihar_flood_alert_system/assets/geojson/STATE_BIHAR.geojson"




var mode_option = [

    {
        lbl: "Zonal - Percent Area Inundated",
        val: "PanZonalchayat",
    },
    {
        lbl: "SAR High Resolution Imagery",
        val: "SAR",
    },
    {
        lbl: "Inundation Map",
        val: "Inundation",
    }

];

var property_path_dict = {
    61: "value",
    110: "value",
    102: "value.rsi_percentage",
    42: "value.mean",
    52: "value.mean",
    38: "value.mean",
    20: "value.mean",
    21: "value.mean",
    47: "value.mean",
    62: "value.mean",
    74: "value.mean",
    76: "value.mean",
    78: "value.mean",
    50000: "slope",
    50054: "ratio",
    94: "value",
    95: "value",
    50063: "mean",
    50064: "mean",
    50065: "value.mean_m",
    50066: "mean",
    600301: "value.mean",
    600302: "value.mean",
    600304: "value.mean",
    600305: "value.max",
    147: "value.PWL",
    145: "value.RAINFALL",
    146: "value.Rainfall",
    98: "value.mean",
    906: "value.mean",
    907: "value.mean"

    // 307: "value.max_category",
};

var property_path_display_name_rsi = {
    avg_10year: "Avg 10 Year Storage (BCM)",
    current_year: "Current Year Storage",
    last_year: "Last Year Storage",
    rsi_percentage: "RSI Percentage(%)",
};

var property_path_display_name_raifall = {
    // mean_m:"Cumulative Rainfall",
    // mean: "Cumulative Rainfall Deviation",
    Actual: "Cumulative Rainfall Actual(mm)",
    Average: "Cumulative Rainfall Average(mm)",

};

// map and chart display functions

async function showParameterChart(state, param, selectedAggLevel) {
    var returned_data = null;
    if (param.param_id != "94" && param.param_id != "95") {
        returned_data = await getParameterValuesAsync(
            state,
            param,
            selectedAggLevel
        );
    } else {
        returned_data = await getParameterValuesAsync(state, param, { id: 18 });
    }

    // console.log("Returnd data from Showwwwwww", returned_data);
    var percent_series = getCategoryPercentageSeriesForParam(
        param,
        selectedAggLevel,
        returned_data
    );
    console.log("Percent series", percent_series);
    showPieChartForSeries(param.chart.title, "Precentage", percent_series);
    var hitogram_series = getHistogramSeriesForParam(
        param,
        selectedAggLevel,
        returned_data
    );


    console.log("Histogramm series", hitogram_series);

    showBarChartForSeries(param.chart.title, "Histogram", hitogram_series);
    app.dataPending = false;
    app.$forceUpdate();
}

// getting data from url and converting response to uniform format of an array with a mandatory val property because calling methods of this function expect a val property
// in future if there is new source of data which does not have mean property we will create condition base on param
async function getParameterValuesAsync(state, param, selectedAggLevel) {
    var prefix = state.val == "ALLD" ? country_code : state.val + "D";
    // prefix = state.val == '3' ? prefix+'D' : prefix+'T';
    var data = [];
    console.log("01Jan Param", param);
    var from_time = parseInt(param.selectedDate.val) - 20000;
    var to_time = parseInt(param.selectedDate.val) + 20000;
    let response = "";
    var property_path = property_path_dict[param.param_id] ?
        property_path_dict[param.param_id] :
        "";
    let source_id = selectedAggLevel.id;
    let aux = "";
    let args,
        timestamp,
        mean,
        param_id_arr = "";

    let geoentity_aux_filter = "";

    //Set different parameters attributes
    // if (param.param_id === "600301" || param.param_id === "600302"){
    //   var from_time = param.selectedDate.val - 86400;

    // }
    var local_param_id = param.param_id;
    if (!param.is_derived_param) {
        if (param.param_id == "61") {
            aux = 1;
            from_time = "";
            to_time = "";
        } else if (param.param_id == "102" || param.param_id == "110") {
            source_id = param.source_id;
            aux = 1;
            if (state.val != "ALLD") {
                geoentity_aux_filter = "st_codes_2025:ct:" + prefix.split("D")[0];
                // geoentity_aux_filter = state.val + "D";
            }

            prefix = param.prefix;
        } else if (param.param_id == '147') {
            source_id = param.source_id;
            aux = 1;
            prefix = param.prefix;
        } else if (param.param_id == '145') {
            source_id = param.source_id;
            aux = 1;
            prefix = param.prefix;
        }
        else if (param.param_id == '146') {
            source_id = param.source_id;
            aux = 1;
            prefix = param.prefix;
        }
        else if (param.param_id == '906') {
            source_id = param.source_id;
            aux = 1;
            prefix = param.prefix;
        }
        else if (param.param_id == '907') {
            source_id = param.source_id;
            aux = 1;
            prefix = param.prefix;
        }

        response = await get_geoentity_param_values({
            geoentity_source_id: source_id,
            prefix: prefix,
            params: param.param_id,
            aux: aux,
            from_time: from_time,
            to_time: to_time,
            geoentity_aux_filter: geoentity_aux_filter,
        });

        // console.log(`Response is`,response);
    }


    else {
        // console.log("1:- Local param id", local_param_id);
        if (param.is_slope) {
            (args =
                param.selectedDate.val + ";" + param.show_years.selected_year + ";yes"),
                (timestamp = param.selectedDate.val);
        } else {
            if (local_param_id.includes(":")) {
                param_id_arr = param.param_id.split(":");
                local_param_id = param_id_arr[0];
                let dt = param.selectedDate.lbl.split("-").join("");
                if (param.trigger_no == 1) {
                    args =
                        (param.is_rfdev ? "rf;" : "spi;") +
                        dt +
                        ";" +
                        param_id_arr[1] +
                        ";" +
                        dt +
                        ";" +
                        param.rainfall_source +
                        ";";
                    // args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt +';'+ param.rainfall_source + ';' +app.selectedSeason.startDate;
                } else {
                    if (param_id_arr[1] == "Irr")
                        args =
                            (param.is_rfdev ? "rf;" : "spi;") +
                            dt +
                            ";" +
                            "3W;" +
                            dt +
                            ";true;crop;" +
                            dt +
                            ";ndvi_lswi_vci;" +
                            dt +
                            ";smi;" +
                            dt +
                            ";" +
                            param.rainfall_source;
                    else
                        args =
                            (param.is_rfdev ? "rf;" : "spi;") +
                            dt +
                            ";" +
                            "3W;" +
                            dt +
                            ";false;crop;" +
                            dt +
                            ";ndvi_lswi_vci;" +
                            dt +
                            ";smi;" +
                            dt +
                            ";" +
                            param.rainfall_source;
                }
            } else if (param.rainfall_source && param.rainfall_source_send_in_args) {
                // console.log("Inside cur:-", param.rainfall_source);
                args =
                    param.selectedDate.lbl.split("-").join("") +
                    ";" +
                    param.rainfall_source;
            } else {
                args = param.args ?
                    param.args :
                    param.selectedDate.lbl.split("-").join("");
            }

            if (param.isSeasonal) {
                // console.log("Seasonal param so appending season start date");
                if (!args.endsWith(";" + app.selectedSeason.startDate)) {
                    args = args + ";" + app.selectedSeason.startDate;
                }
            }
            // if(param.param_id === "600301" || param.param_id === "600302"){
            //   if (!args.endsWith(";" + app.selectedSeason.startDate)) {
            //     args = args + ";" + app.selectedSeason.startDate;
            //   }
            // }

            timestamp = "";
        }

        // if (local_param_id == '50054') {
        //     args = args + ';' + 'onlycurrent';
        // }

        response = await get_geoentity_otf_param_values({
            geoentity_source_id: selectedAggLevel.id,
            prefix: prefix,
            params: local_param_id,
            args: args,
            timestamp: param.selectedDate.val,
        });
    }

    let parent_name = "";
    console.log("response is 13/07",);


    for (var geoentity_id in response) {
        let tableVal = {};
        console.log("Response is", response[geoentity_id]);
        mean = response[geoentity_id]["param_values"][local_param_id];
        parent_name = response[geoentity_id]["parent_name"];
        // const data = response[geoentity_id]["param_values"][local_param_id];

        // // Access the mean value
        // const meanValue = data[param.selectedDate.val].value.mean;

        // console.log("Mean Value Will be:::",meanValue);
        // console.log("Property path", property_path);
        if (property_path === "value.mean") {
            mean = mean[param.selectedDate.val]["value"]["mean"];
        }
        // else if (property_path == "value.max_category" && param.param_id == "307") {
        //   mean = mean[param.selectedDate.val].value.max_category;
        // }
        else if (property_path == "") {
            mean = mean ? Object.values(mean)[0] : mean;


        } else {
            var paths = property_path.split(".");
            // console.log('GSMAP param.selectedDate.val',param.selectedDate.val,parseInt(param.selectedDate.val)+55800);

            if (
                (param.param_id == "50054" ||
                    param.param_id == "50064" ||
                    param.param_id == "50066") &&
                param.rainfall_source == "GSMAP"
            ) {
                let dateKey = Object.keys(mean)[0];

                param["newDate"] = dateKey;
                mean = mean[dateKey][paths[0]];
            } else {
                // console.log('Mean is',mean,param.selectedDate.val);
                mean = mean[param.selectedDate.val][paths[0]];
            }

            //Code for adding extra cols in table
            if (mean != null || mean != undefined && param.param_id == 102) {
                console.log("mean is", mean);
                let paramValKeys = Object.keys(mean);
                console.log("Hello from undefined", paramValKeys.length);

                if (paramValKeys.length > 0) {
                    paramValKeys.forEach((x) => {
                        for (var pi = 1; pi < paths.length; pi++) {
                            if (x !== paths[pi])
                                tableVal[property_path_display_name_rsi[x]] = mean[x];
                        }
                    });
                }
            }
            if (mean != null || mean != undefined && param.param_id == 50065) {


                let paramValKeys = Object.keys(mean);

                if (paramValKeys.length > 0) {

                    paramValKeys.forEach((x) => {
                        for (var pi = 1; pi < paths.length; pi++) {
                            if (x !== paths[pi])
                                console.log("im in if loopppp 5555");
                            tableVal[property_path_display_name_raifall[x]] = (mean[x] ?? 0).toFixed(2);
                            delete tableVal[undefined];
                        }
                    });
                }
            }



            for (var pi = 1; pi < paths.length; pi++) {
                mean = mean[paths[pi]];
            }
        }
        let auxdata = {};
        if (response[geoentity_id].auxdata) {
            auxdata = response[geoentity_id].auxdata;
        }
        let objectToPush = {
            date: param.selectedDate.val,
            id: geoentity_id,
            mean: mean,
            name: capitalizeFirstLetterOfEachWord(response[geoentity_id]["name"]),
            param_id: param.param_id,
            param_name: param.name,
            val: mean,
            parent_name: parent_name,
            auxdata: auxdata,
        };
        if (Object.keys(tableVal).length > 0) {
            objectToPush["tableValFromResponse"] = tableVal;
        }

        data.push(objectToPush);
    }

    if (param.valueConvertor) {
        data = data.map(function (x) {
            x.val = param.valueConvertor(x.val);

            return x;
        });
    }
    console.log("12Sep:Data is", data);
    return data;
}

// get category for value based on parameter category
function getCategoryForValue(param, val) {
    // default matcher is max_val_matcher
    var matcher = (vl, ctval) => vl <= ctval;

    // if categorical_string then use equal for comparison otherwise use default matcher
    matcher =
        param.param_type == "categorical_string" ?
            (vl, ctvl) => vl == ctvl :
            matcher;

    for (var i = 0; i < param.categories.length; i++) {
        if (matcher(val, param.categories[i].val)) {
            return param.categories[i];
        }
    }
    return param.categories[param.categories.length - 1];
}

// construct highcharts series required for pie chart and counter data for counter tiles
function getCategoryPercentageSeriesForParam(
    param,
    selectedAggLevel,
    returned_data
) {
    let stateNames = "";
    // create an empty series object which will be used to create pie chart
    var series = {
        name: param.chart.series_name,
        colorByPoint: true,
        data: [],
    };
    for (let i = returned_data.length - 1; i >= 0; i--) {
        if (returned_data[i].name === 'Disputed') {
            returned_data.splice(i, 1);
        }
    }
    console.log("returned data is 07-07", returned_data);




    var invalid_data = [];

    // filter out invalid data if invalid value is specified keep it in array for later use when creating counter tiles data at the end of this method
    if (param.invalidVal) {
        invalid_data = returned_data.filter((o) => o.val == param.invalidVal);
        returned_data = returned_data.filter((o) => o.val != param.invalidVal);
    }









    // filter out invalid data based on range if defined
    if (param.valid_range) {
        invalid_data = invalid_data.concat(
            returned_data.filter(
                (o) =>
                    o.val < param.valid_range[0] ||
                    o.val > param.valid_range[1] ||
                    o.val === null
            )
        );
        returned_data = returned_data.filter(
            (o) => o.val >= param.valid_range[0] && o.val <= param.valid_range[1]
        );
    }
    // console.log('12Sep:-Returned  data:chart',returned_data);
    // console.log("invalid data 2", invalid_data);

    // push zero count value (y) for each category of the parameter

    if (Array.isArray(param?.categories)) {
        for (var i = 0; i < param.categories.length; i++) {
            series.data.push({
                tooltip: " (" + param.categories[i].range_text + ")",
                name: param.categories[i].name,
                category: param.categories[i],
                y: 0,
                color: param.categories[i].color,
                tableData: [],
                hide_histogram: param.categories[i].hide_histogram
            });
        }
    } else {
        console.warn("param.categories is not defined or not an array:", param);
    }

    // loop over data and increment count for first category that matches
    for (var j = 0; j < returned_data.length; j++) {
        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val =
            param.param_type == "categorical_string" ?
                returned_data[j].val :
                parseFloat(returned_data[j].val);

        if (param.auxDataFormatterStCode) {
            stateNames = param.auxDataFormatterStCode(returned_data[j].auxdata);
            // console.log("Stateeeeeeeeeeeeee names are", stateNames);
        }

        // console.log('State names are',stateNames);
        // if value is not a number and param is not categorical_string then skip this data item
        if (isNaN(val) && param.param_type != "categorical_string") {
            continue;
        }

        //loop over categories and increment count for first category that matches
        for (var i = 0; i < param.categories.length; i++) {
            // default matcher is max_val_matcher
            var matcher = (vl, ctval) => vl <= ctval;

            // if categorical_string then use equal for comparison otherwise use default matcher
            matcher =
                param.param_type == "categorical_string" ?
                    (vl, ctvl) => vl == ctvl :
                    matcher;

            // increment count for first category that matches then break because categoreis are defined by max value

            if (matcher(val, param.categories[i].val)) {
                series.data[i].y = series.data[i].y + 1;

                var tableval = val;

                if (param.tableValueFormatter) {
                    tableval = param.tableValueFormatter(val);
                }

                // console.log("Returned data name is", returned_data[j]);
                if (param.param_id == '147' || param.param_id == '145' || param.param_id == '146') {
                    series.data[i].tableData.push({
                        statecode: returned_data[j].id,
                        state: stateNames ?
                            stateNames : stateNameByStateCode(returned_data[j].id.split("D")[0]),
                        parent_name: returned_data[j].parent_name,
                        name: returned_data[j].name,
                        val: tableval,
                        // tableValFromResponse: returned_data[j].tableValFromResponse,
                    });

                } else {
                    series.data[i].tableData.push({
                        statecode: returned_data[j].id,
                        state: stateNames ?
                            stateNames : stateNameByStateCode(returned_data[j].id.split("D")[0]),
                        parent_name: returned_data[j].parent_name,
                        name: returned_data[j].name,
                        val: tableval,
                        tableValFromResponse: returned_data[j].tableValFromResponse,
                        hide_histogram: param.categories[i].hide_histogram
                    });
                }
                break;
            }
        }
    }

    // copy data to counterData for counter tiles as vue data variable for binding
    console.log("datrdata is ", series.data);

    series.data.forEach(entry => {
        entry.tableData.forEach(item => {
            if (item.parent_name === null) {
                item.district = item.state
                item.state = "Bihar";
            }
        });
    });

    console.log("Updated data:", series.data);


    app.counterData = JSON.parse(JSON.stringify(series.data));

    var invalidCounterData = null;

    // add invalid data count to counterData if there is invalid count
    if (invalid_data.length > 0) {
        invalidCounterData = {
            tooltip: " (" + param.invalidVal + ")",
            name: param.nodata_label ? param.nodata_label : "No Data",
            y: 0,
            color: "#ffffff",
            tableData: [],
            category: { name: "No Data", range_text: "" },
        };
        app.counterData.push(invalidCounterData);
    }

    // loop over invalid data and increment count
    for (var j = 0; j < invalid_data.length; j++) {
        invalidCounterData.y++;

        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val =
            param.param_type == "categorical_string" ?
                invalid_data[j].val :
                parseFloat(invalid_data[j].val);

        var tableval = val;

        if (param.tableValueFormatter) {
            tableval = param.tableValueFormatter(val);
        }

        invalidCounterData.tableData.push({
            statecode: invalid_data[j].id,
            // state: stateNameByStateCode(invalid_data[j].id.split("D")[0]),
            state: stateNames,
            name: invalid_data[j].name,
            val: "no data",
        });
    }

    var total_count = 0;
    var mergedTableData = [];
    app.counterData.forEach((item) => {
        // item.y++;
        total_count += item.y;
        mergedTableData = mergedTableData.concat(item.tableData);
    });
    var totalCounterData = null;

    totalCounterData = {
        tooltip: "ALL",
        name: "All",
        y: total_count,
        color: "#808080",
        tableData: mergedTableData,
        category: { name: "All", range_text: "ALL" },
    };
    app.counterData.push(totalCounterData);

    console.log('12Sep:DSeries is', series);
    return series;
}

//construct highcharts series required for bar chart with histogram
function getHistogramSeriesForParam(param, selectedAggLevel, returned_data) {
    var invalid_data = [];
    // filter out invalid data if invalid value is specified keep it in array for later use when creating counter tiles data at the end of this method
    if (param.invalidVal) {
        invalid_data = returned_data.filter((o) => o.val == param.invalidVal);
        returned_data = returned_data.filter((o) => o.val != param.invalidVal);
    }

    var binValues = [];

    // if histogram_from_category is true generate bins based on categories

    if (
        param.histogram_from_category ||
        param.param_type == "categorical_string"
    ) {
        // push binValues based on categories
        for (var i = 0; i < param.categories.length; i++) {


            binValues.push(param.categories[i].val);

        }
    } else {
        var min = 9999;
        var max = -9999;

        if (param.valid_range) {
            invalid_data = invalid_data.concat(
                returned_data.filter(
                    (o) => o.val < param.valid_range[0] || o.val > param.valid_range[1]
                )
            );
            returned_data = returned_data.filter(
                (o) => o.val >= param.valid_range[0] && o.val <= param.valid_range[1]
            );
            min = param.valid_range[0];
            max = param.valid_range[1];
        } else {
            // get min and max value of data
            min = Math.min.apply(
                Math,
                returned_data.map(function (o) {
                    return o.val;
                })
            );
            max = Math.max.apply(
                Math,
                returned_data.map(function (o) {
                    return o.val;
                })
            );
        }

        if (param.histogram_range) {
            min = param.histogram_range[0];
            max = param.histogram_range[1];
        }

        // generate NUM_HISTOGRAM_BINS between min and max
        for (
            var i = min; i < max - (max - min) / (NUM_HISTOGRAM_BINS * 2); i += (max - min) / NUM_HISTOGRAM_BINS
        ) {
            binValues.push(i + (max - min) / NUM_HISTOGRAM_BINS);
        }
    }

    // create an empty series object which will be used to create bar chart
    var series = {
        name: param.chart.series_name,
        colorByPoint: true,
        data: [],
    };

    // push zero count value (y) for each bin
    for (var i = 0; i < binValues.length; i++) {
        var binName = null;
        var tooltip = null;

        if (
            param.histogram_from_category ||
            param.param_type == "categorical_string"
        ) {
            binName = param.categories[i].range_text;
            tooltip = " (" + param.categories[i].range_text + ")";
        } else {
            if (param.tableValueFormatter) {
                binName =
                    param.tableValueFormatter(
                        binValues[i] - (max - min) / NUM_HISTOGRAM_BINS
                    ) +
                    " - " +
                    param.tableValueFormatter(binValues[i]);
                tooltip =
                    " (" +
                    param.tableValueFormatter(
                        binValues[i] - (max - min) / NUM_HISTOGRAM_BINS
                    ) +
                    " - " +
                    param.tableValueFormatter(binValues[i]) +
                    ")";
            } else {
                binName =
                    (binValues[i] - (max - min) / NUM_HISTOGRAM_BINS).toFixed(2) +
                    " - " +
                    binValues[i].toFixed(2);
                tooltip =
                    " (" +
                    (binValues[i] - (max - min) / NUM_HISTOGRAM_BINS).toFixed(2) +
                    " - " +
                    binValues[i].toFixed(2) +
                    ")";
            }
        }

        series.data.push({
            name: binName,
            tooltip: tooltip,
            y: 0,
            color: getCategoryForValue(param, binValues[i]).color,
            borderColor: "black",
            borderWidth: 0.5,
            hide_histogram: param.categories[i].hide_histogram
        });
    }

    // loop over returned_data and increment value for each bin that matches
    for (var j = 0; j < returned_data.length; j++) {
        var val = parseFloat(returned_data[j].val);

        // get value of data item
        var val = Number.NaN;

        // if param is not categorical_string then convert value to float
        val =
            param.param_type == "categorical_string" ?
                returned_data[j].val :
                parseFloat(returned_data[j].val);

        // if value is not a number and param is not categorical_string then skip this data item

        if (isNaN(val) && param.param_type != "categorical_string") {
            continue;
        }

        //loop over categories and increment count for first category that matches
        for (var i = 0; i < binValues.length; i++) {
            // if param is categorical then we need to check if val is equal to category val and then icrement count
            if (param.param_type == "categorical_string") {
                if (val == binValues[i] || i == binValues.length - 1) {
                    series.data[i].y = series.data[i].y + 1;
                    break;
                }
            } else {
                // incremente count for first category that matches then break because categoreis are defined by max value
                if (
                    val <= binValues[i] ||
                    (!param.histogram_exclude_out_of_range && i == binValues.length - 1)
                ) {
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
    console.log(`07Feb series data`, series);
    series = JSON.parse(JSON.stringify(series));
    series.data = series.data.filter(x => !x.hide_histogram);
    rightChart = Highcharts.chart("rightchart", {
        chart: {
            type: "column",
        },
        title: {
            text: title,
            align: "left",
        },
        subtitle: {
            text: subtitle,
            align: "left",
        },
        xAxis: {
            type: "category",
        },
        yAxis: {
            title: {
                text: "Count",
            },
        },
        legend: {
            enabled: false,
        },
        plotOptions: {
            series: {
                borderWidth: 0,
                dataLabels: {
                    enabled: false,
                    //format: '{point.y}'
                },
            },
        },

        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y}</b> of total<br/>',
        },

        series: [{
            name: series.name,
            colorByPoint: true,
            data: series.data,
        },],
    });
}

// show pie chart for series
function showPieChartForSeries(title, subtitle, series) {
    series = JSON.parse(JSON.stringify(series));
    series.data = series.data.filter(x => !x.hide_histogram);
    leftchart = Highcharts.chart("leftchart", {
        chart: {
            plotBackgroundColor: null,
            plotBorderWidth: null,
            type: "pie",
        },
        title: {
            text: title,
            align: "left",
        },
        subtitle: {
            text: subtitle,
            align: "left",
        },
        tooltip: {
            pointFormat: "{series.name} {point.tooltip}: <b>{point.percentage:.1f}%</b>",
        },
        accessibility: {
            point: {
                valueSuffix: "%",
            },
        },
        legend: {
            enabled: false,
            labelFormatter: function () {
                return this.name + " " + this.tooltip + ": " + this.y;
            },
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: "pointer",
                dataLabels: {
                    enabled: !app.isDesktop,
                    formatter: function () {
                        return (
                            this.point.name + " [" + this.point.percentage.toFixed(1) + "%]"
                        );
                    },
                },

                showInLegend: true,
                innerSize: 50,
                depth: 70,
            },
        },
        series: [series],
    });
}

function get_yearwise_ndvi_for_slope(feature) {
    const yearwise_ndvi = feature
        .get("param_value")["yearwise_ndvi"].map((x) => [x[0] * 1000, x[1]]);
    // sort yearwise_ndvi by year
    yearwise_ndvi.sort((a, b) => a[0] - b[0]);
    // round off ndvi values to 2 decimal places
    yearwise_ndvi.forEach((x) => (x[1] = Math.round(x[1] * 100) / 100));
    // console.log('Yearwise NDVi ',yearwise_ndvi);
    return yearwise_ndvi;
}

function get_predicted_yearwise_ndvi_for_slope(yearwise_ndvi) {
    // calculate slope and intercept from yearwise_ndvi using regression without using any library
    const x = yearwise_ndvi.map((x) => new Date(x[0]).getFullYear());
    const y = yearwise_ndvi.map((x) => x[1]);
    const n = x.length;
    const x_mean = x.reduce((a, b) => a + b) / n;
    const y_mean = y.reduce((a, b) => a + b) / n;
    const x_sum = x.reduce((a, b) => a + b * b, 0);
    const y_sum = y.reduce((a, b) => a + b * b, 0);
    const xy_sum = x.reduce((a, b, i) => a + b * y[i], 0);
    const slope = (xy_sum - n * x_mean * y_mean) / (x_sum - n * x_mean * x_mean);
    const intercept = y_mean - slope * x_mean;

    // calculate predicted yearwise_ndvi from slope and intercept
    const predicted_yearwise_ndvi = yearwise_ndvi.map((x) => [
        x[0],
        parseFloat(slope * new Date(x[0]).getFullYear() + intercept),
    ]);
    // console.log('Predicted NDVI',predicted_yearwise_ndvi);
    return predicted_yearwise_ndvi;
}



function get_predicted_yearwise_slope(yearwise_ndvi) {
    // calculate slope and intercept from yearwise_ndvi using regression without using any library
    const x = yearwise_ndvi.map((x) => new Date(x[0]).getFullYear());
    const y = yearwise_ndvi.map((x) => x[1]);
    const n = x.length;
    const x_mean = x.reduce((a, b) => a + b) / n;
    const y_mean = y.reduce((a, b) => a + b) / n;
    const x_sum = x.reduce((a, b) => a + b * b, 0);
    const y_sum = y.reduce((a, b) => a + b * b, 0);
    const xy_sum = x.reduce((a, b, i) => a + b * y[i], 0);
    const slope = (xy_sum - n * x_mean * y_mean) / (x_sum - n * x_mean * x_mean);
    const intercept = y_mean - slope * x_mean;

    // calculate predicted yearwise_ndvi from slope and intercept
    const predicted_yearwise_ndvi = yearwise_ndvi.map((x) => [
        x[0],
        parseFloat(slope * new Date(x[0]).getFullYear() + intercept),
    ]);
    // console.log('Predicted NDVI',predicted_yearwise_ndvi);
    return slope;
}

function show_chart_for_SPI(spi_series_data, titleString) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;

    Highcharts.chart("slope-chart-container", {
        chart: {
            type: "line",
        },
        title: {
            text: "SPI: " + titleString,
        },
        xAxis: {
            type: "datetime",
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: "Date",
            },
        },
        yAxis: {
            title: {
                text: "SPI",
            },
        },
        tooltip: {
            pointFormat: " {point.y:.2f}",
        },
        series: [{
            name: "SPI",
            data: spi_series_data,
            color: "green",
            lineWidth: 5,
        },],
    });
}

function show_chart_for_NDVI_slope(
    yearwise_ndvi,
    predicted_yearwise_ndvi,
    titleString,
    slope
) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;
    console.log("Predicted_ yearwise ndvi", predicted_yearwise_ndvi);
    Highcharts.chart("slope-chart-container", {
        chart: {
            type: "line",
        },
        title: {
            text: titleString,
        },
        xAxis: {
            //       labels: {
            //         format: "{value:%d-%b-%Y}",
            type: "datetime",
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: "Year",
            },
        },
        yAxis: {
            title: {
                text: "NDVI",
            },
        },
        tooltip: {
            // pointFormat: " {point.y:.2f}",
            shared: true,
            useHTML: true,
            formatter: function () {
                console.log("Tool tip is ", this);
                let date = new Date(this.x);

                // return `<b>${date.toUTCString()}</b><br>value:${this.y.toFixed(2)}`;
                return `<b>${date.getDate()} ${date.toLocaleString("en-GB", {
                    month: "short",
                })} ${date.getFullYear()}</b><br>value:${this.y.toFixed(2)}`;
            },
        },
        series: [{
            name: "NDVI (" +
                new Date(app.selectedParam.selectedDate.lbl)
                    .toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
                    .replace(/ /g, "-") +
                ")",
            data: yearwise_ndvi,
            color: "green",
            lineWidth: 5,
        },
        {
            name: "Trend (" + slope.toFixed(4) + ")",
            data: predicted_yearwise_ndvi,
        },
        ],
    });
}

function show_chart_for_RF(
    normal_rf_arr,
    cuur_rf_arr,
    cum_normal_rf_arr,
    cum_cur_rf_arr,
    titleString,
    oldStyle,
    isWeekly
) {
    // show the chart of yearwise_ndvi and predicted_yearwise_ndvi with year on x-axis and ndvi on y-axis format year as yyyy
    app.is_show_slope_chart = true;
    var chartType = "column";

    var yAxis = [{
        title: {
            text: "Rainfall (mm)",
        },
    },
    {
        title: {
            text: "Cumulative Rainfall (mm)",
        },
        opposite: true,
    },
    ];

    var series = [cuur_rf_arr, normal_rf_arr, cum_normal_rf_arr, cum_cur_rf_arr];

    var tickPositions = [];

    if (oldStyle) {
        series = [{
            color: "#7CB5EC",
            type: "column",
            name: "Weekly Current RF",
            legendIndex: 0,
            data: cuur_rf_arr ?
                cuur_rf_arr.map((x) => {
                    x[0] = x[0] + 11 * 30 * 60 * 1000;
                    console.log("xxxxxxxxxxxxxxx:::", x);
                    return x;
                }) : null,
        },
        {
            color: "#888",
            //  color:'#7CB5EC',
            type: "column",
            name: "Weekly Normal RF",
            legendIndex: 1,
            data: normal_rf_arr ?
                normal_rf_arr.map((x) => {
                    x[0] = x[0] + 11 * 30 * 60 * 1000;
                    return x;
                }) : null,
        },
        {
            color: "#888",
            type: "line",
            name: "Cumumulative Normal Rainfall",
            legendIndex: 3,
            data: cum_normal_rf_arr ?
                cum_normal_rf_arr.map((x) => {
                    x[0] = x[0] + 11 * 30 * 60 * 1000;
                    return x;
                }) : null,
            yAxis: 1,
        },
        {
            type: "line",
            color: "#7CB5EC",
            name: "Cumulative Current Rainfall",
            legendIndex: 2,
            data: cum_cur_rf_arr ?
                cum_cur_rf_arr.map((x) => {
                    x[0] = x[0] + 11 * 30 * 60 * 1000;
                    return x;
                }) : null,
            lineWidth: 5,
            yAxis: 1,
        },
        ];
    } else {
        if (normal_rf_arr && cuur_rf_arr && !cum_normal_rf_arr && !cum_cur_rf_arr) {
            yAxis = yAxis[0];
            series[0].legendIndex = 1;
            series[1].legendIndex = 1;
            series = [series[0], series[1]];
            tickPositions = cuur_rf_arr.data.map((x) => x[0]);
        }

        if (!normal_rf_arr && !cuur_rf_arr && cum_normal_rf_arr && cum_cur_rf_arr) {
            yAxis = yAxis[0];
            chartType = "line";
            series[2].legendIndex = 1;
            series[3].legendIndex = 1;
            series = [series[2], series[3]];
            tickPositions = cum_cur_rf_arr.data.map((x) => x[0]);
        }
    }

    if (tickPositions.length > 12) {
        tickPositions = null;
    }

    console.log("cumchart", series);

    Highcharts.chart("slope-chart-container", {
        chart: {
            type: chartType,
        },
        title: {
            useHTML: true,
            text: titleString,
        },
        xAxis: {
            type: "datetime",
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: "Date",
            },
            tickPositions: tickPositions,
        },
        yAxis: yAxis,
        plotOptions: {
            line: {
                marker: {
                    radius: 3,
                    // lineColor:'red',
                    lineWidth: 1,
                },
            },
        },
        tooltip: {
            pointFormat: " {point.y:.2f}",
        },
        series: series,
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

async function showParamOnMap(state, param, selectedAggLevel, resetZoom, mode) {
    // ✅ Create the clipping layer first
    const clippingLayer = new ol.layer.Vector({
        source: new ol.source.Vector({
            // url: '/vapps/bodhi/assets/feature/ladakh_boundary.geojson',
            url: 'assets/geojson/STATE_BIHAR.geojson',
            format: new ol.format.GeoJSON(),
        }),
        style: new ol.style.Style({
            fill: new ol.style.Fill({ color: 'rgba(230, 4, 4, 0)' }), // fully transparent fill
            stroke: new ol.style.Stroke({
                color: 'black',
                width: 2 // adjust line width as needed
            })
        }),
    });


    // ✅ Remove all reference layers
    Object.values(refLayers).forEach(layer => map.removeLayer(layer));
    if (current_param_layer) map.removeLayer(current_param_layer);

    // ✅ Optional: remove old clipping layer if needed (search by name or other tag if used globally)
    map.getLayers().forEach(layer => {
        console.log("Layer object:", layer);
        if (layer && typeof layer.get === 'function' && layer.get('name') === 'clipping') {
            map.removeLayer(layer);
        }
    });


    clippingLayer.set('name', 'clipping'); // Tag for easier future removal
    map.addLayer(clippingLayer);

    // ✅ Add and clip required reference layer(s)
    let layersToClip = [];
    if (selectedAggLevel.id === "19") {
        layersToClip.push(refLayers.district_layer);
    } else {
        layersToClip.push(refLayers.district_layer, refLayers.district_taluka_layer);
    }

    layersToClip.forEach(layer => {
        clipLayerIfRequired(layer, clippingLayer);
        map.addLayer(layer);
    });

    // ✅ Add and clip data layer
    const updated_layer = getLayerForParamCommon(param, selectedAggLevel, state, mode);
    console.log("update layer isssss", updated_layer);

    clipLayerIfRequired(updated_layer, clippingLayer);
    map.addLayer(updated_layer);
    current_param_layer = updated_layer;

    // ✅ Adjust view
    const extent = [
        state_extents[state.val].left - 1,
        state_extents[state.val].bottom - 1,
        state_extents[state.val].right + 1,
        state_extents[state.val].top + 1,
    ];
    if (resetZoom === true) {
        map.getView().fit(extent, map.getSize());
    }

    // ✅ Optional filtering logic
    let filterstring = state.capname.split("(")[0].split(" ")[0];
    if (state.filterprefix) {
        filterstring = state.filterprefix;
    }
}




var circle_style_cache = {};

function getLayerForParamCommon(param, selectedAggLevel, selectedState, selectedMode) {
    // const yyyymmdd_date = param.selectedDate.lbl.split("-").join("");
    let yyyymmdd_date = "";

    if (param.selectedDate.lbl.toLowerCase().includes("worst")) {
        yyyymmdd_date = "20241231"; // or whatever fallback date you want
    }
    else {
        yyyymmdd_date = param.selectedDate.lbl.split("-").join("").substring(0, 8);
    }

    // console.log('Called get Layer',param,param.selectedDate);
    let color_map,
        color_ramp,
        aux,
        args,
        otf,
        zIndex,
        timestamp = "";
    let local_param_id = param.param_id;
    let source_id = param.source_id;
    let param_id_arr = "";
    ///setting attributes depends on different parameter to call layer

    if (param.is_slope) {
        // color_map = get_color_map(param);
        color_ramp = get_color_ramp(param);
        otf = true;
        timestamp = param.selectedDate.val;
        args = timestamp + ";" + param.show_years.selected_year + ";yes";
    } else if (
        param.is_derived_param &&
        param.param_type == "categorical_string"
    ) {
        color_map = get_color_map(param);

        args = yyyymmdd_date;
        otf = true;

        //For trigger 1 which includes : in param id

        if (local_param_id.includes(":")) {
            param_id_arr = param.param_id.split(":");
            local_param_id = param_id_arr[0];
            let dt = param.selectedDate.lbl.split("-").join("");
            if (param.trigger_no == 1) {
                args =
                    (param.is_rfdev ? "rf;" : "spi;") +
                    dt +
                    ";" +
                    param_id_arr[1] +
                    ";" +
                    dt +
                    ";" +
                    param.rainfall_source +
                    ";";
                // args = (param.is_rfdev ? ('rf;') : ('spi;')) + dt + ';' + param_id_arr[1] + ';' + dt + ';' + param.rainfall_source + ';' +app.selectedSeason.startDate;
            } else {
                if (param_id_arr[1] == "Irr")
                    args =
                        (param.is_rfdev ? "rf;" : "spi;") +
                        dt +
                        ";" +
                        "3W;" +
                        dt +
                        ";true;crop;" +
                        dt +
                        ";ndvi_lswi_vci;" +
                        dt +
                        ";smi;" +
                        dt +
                        ";" +
                        param.rainfall_source;
                else
                    args =
                        (param.is_rfdev ? "rf;" : "spi;") +
                        dt +
                        ";" +
                        "3W;" +
                        dt +
                        ";false;crop;" +
                        dt +
                        ";ndvi_lswi_vci;" +
                        dt +
                        ";smi;" +
                        dt +
                        ";" +
                        param.rainfall_source;
            }
        } else if (param.rainfall_source && param.rainfall_source_send_in_args) {
            args = param.args ?
                param.args :
                param.selectedDate.lbl.split("-").join("") +
                ";" +
                param.rainfall_source;
        } else {
            args = param.args ?
                param.args :
                param.selectedDate.lbl.split("-").join("");
        }

        if (param.isSeasonal) {
            // console.log("Seasonal param so appending season start date");
            if (!args.endsWith(";" + app.selectedSeason.startDate)) {
                args = args + ";" + app.selectedSeason.startDate;
            }
        }
    } else if (
        param.is_derived_param &&
        param.param_type != "categorical_string"
    ) {
        color_ramp = get_color_ramp(param);
        otf = true;
        if (param.rainfall_source && param.rainfall_source_send_in_args) {
            args =
                param.selectedDate.lbl.split("-").join("") +
                ";" +
                param.rainfall_source;
        } else {
            args = yyyymmdd_date;
        }

        if (param.isSeasonal) {
            // console.log("Seasonal param so appending season start date");
            if (!args.endsWith(";" + app.selectedSeason.startDate)) {
                args = args + ";" + app.selectedSeason.startDate;
            }
        }
    } else if (!param.is_derived_param &&
        param.param_type == "categorical_string"
    ) {
        color_map = get_color_map(param);
        aux = param.param_id == "61" ? 1 : "";
    } else {
        color_ramp = get_color_ramp(param);
        timestamp = param.param_id == "102" ? param.selectedDate.val : "";

        if (param.param_id == "102" || param.param_id == "110" || param.param_id == "147" || param.param_id == "146" || param.param_id == "145") {
            aux = 1;

            var highLightLayer;

            var pointStyleFunction = function (feature, resolution) {
                const value = feature.get("mapvalue");
                var color = "#cccccc";

                zIndex = 999;
                //Code to hide and display state on selection

                for (var i = 0; i < color_ramp.length; i++) {
                    if (color_ramp[i].val >= value) {
                        color = color_ramp[i].color;

                        break;
                    }
                }

                if (color in circle_style_cache) {
                    return circle_style_cache[color];
                }

                var style_to_return = new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: param.pointRadius,
                        fill: new ol.style.Fill({
                            color: color,
                        }),
                        stroke: new ol.style.Stroke({
                            color: "transparent",
                            width: 1,
                        }),
                    }),
                });

                circle_style_cache[color] = style_to_return;
                return style_to_return;
            };
        }
    }

    let geoentity_aux_filter = "";
    let prefix = "C91";
    if (local_param_id == "102") {
        source_id = "10";
        prefix = "R";
        aux = 1;
        if (selectedState.val != "ALLD") {
            geoentity_aux_filter = "st_codes_2025:ct:" + selectedState.val;
        }
    } else if (local_param_id == "147") {
        source_id = "30";
        prefix = "R";
        aux = 1;

    } else if (local_param_id == "145") {
        source_id = "25";
        prefix = "C91S2AWS";
        aux = 1;

    } else if (local_param_id == "146") {
        source_id = param.source_id;
        prefix = param.prefix;
        timestamp = param.selectedDate.val;
        aux = 1;

    }
    else if (local_param_id == "906") {
        source_id = param.source_id;
        prefix = "BHRS2P";
        // timestamp = param.selectedDate.val;
        aux = 1;

    }
    else if (local_param_id == "907") {
        source_id = param.source_id;
        prefix = "BHRS2P";
        // timestamp = param.selectedDate.val;
        aux = 1;

    }


    else if (local_param_id == "94" || local_param_id == "95") {
        source_id = "18";
    } else {
        source_id = selectedAggLevel.id;
    }

    // if (local_param_id == '50054') {
    //     args = args + ';' + 'onlycurrent';
    // }

    if (param.param_id == "74" || param.param_id == "76") {
        timestamp = param.selectedDate.val;
        // console.log('timestamp is',timestamp);
    }

    if (
        (param.param_id == "50054" ||
            param.param_id == "50064" ||
            param.param_id == "50066") &&
        param.rainfall_source == "GSMAP"
    ) {
        timestamp = param["newDate"];
    }

    let all_entities = 0;
    if (param.param_id == "110") {
        source_id = param.source_id;
        prefix = param.prefix;
        timestamp = param.selectedDate.val;
        all_entities = 1;
        console.log("Inside 110", timestamp);
    }

    let layer = null;
    let layerURL = null;

    console.log("date is 30/07", yyyymmdd_date);






    // console.log("selected Mode iss", selectedMode);

    if (selectedMode.val === 'Inundation') {

                var dataset_id = param.param_id=='906'?'T1S2P8':'T1S2P9';

                // ✅ Create layer only after formattedDate is available
                layer = new ol.layer.Tile({
                    source: new ol.source.TileWMS({
                        url: "https://vedas.sac.gov.in/ridam_server3/wms/",
                        params: {
                            SERVICE: "WMS",
                            VERSION: "1.3.0",
                            type:"tile",
                            REQUEST: "GetMap",
                            FORMAT: "image/png",
                            name: "RDSGrdient",
                            layers: "T0S0M0",
                            PROJECTION: "EPSG:4326",
                            ARGS: `merge_method:max;dataset_id:${dataset_id};from_time:${yyyymmdd_date};to_time:${yyyymmdd_date}`,
                            STYLES: "[0:FFFFFFFF:0.25:ffc801ff:0.5:b6fe8eff:0.75:33c1ffff:1:0000feff];nodata:FFFFFF00"
                        },
                        crossOrigin: "anonymous",
                        ratio: 1,
                        serverType: "geoserver",
                        projection: "EPSG:4326"
                    }),
                    visible: true
                });
          
    }

    else if (selectedMode.val === 'SAR') {
        layer = new ol.layer.Tile({
            source: new ol.source.TileWMS({
                url: "https://vedas.sac.gov.in/ridam_server3/wms/",
                params: {
                    SERVICE: "WMS",
                    type:"tile",
                    VERSION: "1.3.0",
                    REQUEST: "GetMap",
                    FORMAT: "image/png",
                    TRANSPARENT: true,
                    name: "RDSGrdient",
                    layers: "T0S0M0",
                    PROJECTION: "EPSG:4326",
                    ARGS: `merge_method:max;dataset_id:T0S2P1;from_time:${yyyymmdd_date};to_time:${yyyymmdd_date};indexes:1;nodata:255`,
                    STYLES: "[0:00000000:63:000000FF:245:FFFFFFFF:248:00000000:250:00000000];nodata:00000000",
                    // LEGEND_OPTIONS: "columnHeight:400;height:100"
                },
                crossOrigin: "anonymous",
                ratio: 1,
                serverType: "geoserver",
                projection: "EPSG:4326"
            }),
            // extent: [19.540119760479044,81.40000000000002,31.65988023952096,97.57724550898205],
            visible: true
        });


    }

    else {
        layer = buildGSLayer({
            source_id: source_id,
            param_id: local_param_id,
            prefix: prefix,

            //highlight_prefix: (local_param_id == "102" || local_param_id == "147" || local_param_id == "145" || local_param_id == "146") ?
            //    null : selectedState.val == "ALLD" ?
            //        "C91" : (selectedState.val.length === 5 || selectedState.val.length === 4) ?

            //            selectedState.val + "D" : selectedState.val,
            // highlight_prefix: selectedState.val == "ALLD" ? "C91" : selectedState.val,
            yyyymmdd_date: yyyymmdd_date,
            timestamp: timestamp,
            args: args,
            zIndex: zIndex,
            property_path: property_path_dict[local_param_id] ?
                property_path_dict[local_param_id] : "",
            color_map: color_map,
            color_ramp: color_ramp,
            otf: otf,
            aux: aux,
            all_entities: all_entities,
            styleFunction: pointStyleFunction,
            geoentity_aux_filter: geoentity_aux_filter,
        });

    }





    console.log("layer issssss:::::::   19/05", layer);
    return layer;
}


function clipLayerIfRequired(layerToClip, clippingLayer) {
    if (!clippingLayer) return;

    const transparentStyle = new ol.style.Style({
        fill: new ol.style.Fill({ color: 'rgb(20, 0, 0)' }), // fully opaque fill used for masking, not visible
    });

    const postrenderHandler = function (event) {
        const vectorContext = ol.render.getVectorContext(event);
        const ctx = event.context;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';

        clippingLayer.getSource().forEachFeature((feature) => {
            vectorContext.drawFeature(feature, transparentStyle);
        });

        ctx.restore();
    };

    // Remove any previous clipping handlers
    if (layerToClip) {
    layerToClip.on('postrender', postrenderHandler);
    layerToClip.__clippingHandler = postrenderHandler;
    layerToClip.changed();
}


    // Attach the new clipping handler
    layerToClip.on('postrender', postrenderHandler);
    layerToClip.__clippingHandler = postrenderHandler;

    layerToClip.changed();
}



function initMap() {
    map = new ol.Map({
        target: "map",

        layers: [],
        view: new ol.View({
            projection: "EPSG:4326",
            center: [78.9629, 22.5937],
            zoom: 10,
            padding: [0, window.innerWidth < 1024 ? 0 : 700, 0, 0],
        }),
    });

    map.addControl(new ol.control.ScaleLine());

    if (isAppIDConfigEnabled) {
        clippingLayer = new ol.layer.Vector({
            style: null,
            source: new ol.source.Vector({
                url: app_config[configAppID].clippingBoundary,
                format: new ol.format.GeoJSON(),
            }),
        });

        map.addLayer(clippingLayer);
    }

    map.addLayer(refLayers.state_layer);
    if (isAppIDConfigEnabled) {
        clipLayerIfRequired(refLayers.state_layer, clippingLayer);
    }

    map.addLayer(refLayers.WRP_layer);
    if (isAppIDConfigEnabled) {
        clipLayerIfRequired(refLayers.WRP_layer, clippingLayer);
    }

    setInterval(function () {
        map.updateSize();
        if (leftchart) {
            leftchart.reflow();
        }
        if (rightChart) {
            rightChart.reflow();
        }
    }, 500);

    function constructAdminFeatureDisplayString(
        feature,
        selectedParam,
        selectedAggLevel
    ) {
        var geoentity_id = feature.get("geoentity_id");
        var geoentity_name = feature.get("name");

        if (selectedParam.id == "94" || selectedParam.id == "95") {
            return geoentity_name;
        }

        var state_code = geoentity_id.substring(0, 6);
        state_code = state_code.replace("D", "");
        var state_name = stateNameByStateCode(state_code);

        state_name = state_name.includes("Invalid Code") ?
            "" :
            state_name.toUpperCase();
        var geoentity_parent_name = feature.get("parent_name");

        //If zone level district then parent is state else foe tehsil parent name is distric name
        geoentity_parent_name =
            app.selectedAggLevel.id == "19" ? "" : geoentity_parent_name;

        var mean = feature.get("mapvalue");
        var mean_formatted = mean;

        if (selectedParam.tableValueFormatter) {
            mean_formatted = selectedParam.tableValueFormatter(mean);
        }

        mean_formatted =
            mean_formatted +
            (selectedParam.param_unit ? selectedParam.param_unit : "");

        if (selectedParam.valueConvertor) {
            mean_formatted = selectedParam.valueConvertor(mean_formatted);
        }

        var forret =
            '<div class="popover-content">' +
            state_name +
            geoentity_parent_name +
            '<span style="font-style:italic">' +
            geoentity_name +
            "</span><div></div><div><strong>" +
            app.selectedParam.chart.title +
            "</strong>" +
            ": " +
            mean_formatted +
            "</div></div>";

        if (selectedAggLevel.val == "Block") {
            forret =
                '<span style="font-style:italic">' +
                geoentity_name +
                "</span>" +
                ", " +
                geoentity_parent_name +
                ", " +
                state_name;
        } else {
            forret = geoentity_name + ", " + state_name;
        }

        return forret;
    }

    async function getAddress(lon, lat) {
        let response = await fetch(
            "https://apis.mapmyindia.com/advancedmaps/v1/nwsgvbqbbw5ejwj112vvisgoggiq4ov3/rev_geocode?lat=" +
            lat +
            "&lng=" +
            lon
        );
        let result = await response.json();
        result = result["results"];
        result = result[0];
        let locInfo = result["formatted_address"];
        if (locInfo.startsWith("Unnamed Road")) {
            locInfo = locInfo.substring(14, 200);
            console.log("LOCATION OF UNANAMED ROAD", locInfo);
        }
        let address =
            " for Lat:" +
            lat.toFixed(5) +
            ", Long: " +
            lon.toFixed(5) +
            "<br> Location: " +
            locInfo;
        console.log("Address is", address);
        return address;
    }

    async function newServerData(data, param_id) {
        for (var [key, val] of Object.entries(data)) {
            let paramVal = val.param_values[param_id];

            for (var [time, meanValue] of Object.entries(paramVal)) {
                let valueToMinus = 1735065000;
                let valueAfterMinus = time - valueToMinus;
                let valueAfterModulo = valueAfterMinus % 7;

                if (
                    (param_id == "76" ||
                        param_id == "77" ||
                        param_id.includes("50054") ||
                        param_id.includes("50059")) &&
                    valueAfterModulo == 0
                ) {
                    delete paramVal[time];
                }
            }
        }
        return data;
    }
    map.on("click", async function (evt) {
        console.log("Evt is", evt, evt.coordinate[0], evt.coordinate[1]);
        let lon = evt.coordinate[0];
        let lat = evt.coordinate[1];
        let feature_array = [];
        var feature = "";
        if (app.selectedParam.is_chart_multipoint) {
            map.forEachFeatureAtPixel(evt.pixel, function (feature) {
                feature_array.push(feature);
            });
        } else {
            feature = map.forEachFeatureAtPixel(evt.pixel, function (feature) {
                return feature;
            });
        }

        if (feature || feature_array.length > 0) {
            if (!app.selectedParam.is_chart_multipoint) {
                var titleString = constructAdminFeatureDisplayString(
                    feature,
                    app.selectedParam,
                    app.selectedAggLevel
                );
            }

            //Block for NDVI Slope
            if (app.selectedParam.param_id == "50000") {
                var yearwise_ndvi = get_yearwise_ndvi_for_slope(feature);
                var predicted_yearwise_ndvi =
                    get_predicted_yearwise_ndvi_for_slope(yearwise_ndvi);
                show_chart_for_NDVI_slope(
                    yearwise_ndvi,
                    predicted_yearwise_ndvi,
                    titleString,
                    get_predicted_yearwise_slope(yearwise_ndvi)
                );
            } else if (app.selectedParam.param_id == "600301") {
                app.is_show_slope_chart = true;
                let today = new Date();
                today.setHours(5, 30, 0, 0);
                let lastDate = null;

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: "301",
                    from_time: Math.floor(today.getTime() / 1000) - 2 * 24 * 60 * 60,
                    to_time: Math.floor(today.getTime() / 1000) + 4 * 24 * 60 * 60,
                });
                console.log("serverrrrrrrr is ", serverdat);
                console.log("featureeee isss", feature);

                const key = Object.keys(serverdat)[0];
                const info = serverdat[key];
                const paramValues = info.param_values;
                const dataSeries = [];

                for (const paramKey in paramValues) {
                    for (const timestamp in paramValues[paramKey]) {
                        dataSeries.push([
                            parseInt(timestamp) * 1000,
                            paramValues[paramKey][timestamp].value.mean,
                        ]);
                    }
                }
                dataSeries.sort((a, b) => a[0] - b[0]);
                const last24data = dataSeries.slice(-25);
                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "line",
                    },
                    title: {
                        text: titleString,
                    },
                    xAxis: {
                        type: "datetime",
                        title: { text: "Date-Time" },
                        labels: {
                            formatter: function () {
                                // return(new Date(this.value)).toLocaleString();
                                const curr_d = new Date(this.value);
                                const formattedDate = curr_d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",

                                    hour12: true,
                                });
                                const [datePart, TimePart] = formattedDate.split(", ");
                                if (lastDate !== datePart) {
                                    lastDate = datePart;
                                    return `${datePart}, ${TimePart}`;
                                }
                                return TimePart;
                            },
                        },
                    },
                    yAxis: { title: { text: "Relative Humadity (%)" } },
                    tooltip: {
                        formatter: function () {
                            return `<b> ${this.series.name}</b><br/>
              ${new Date(this.x).toLocaleString()}  <br/>
              value: ${this.y.toFixed(2)} %`;
                        },
                    },
                    series: [{ name: "3 Day Forecast", data: last24data }],
                });
            } else if (app.selectedParam.param_id == "600302") {
                app.is_show_slope_chart = true;
                let lastDate = null;

                let today = new Date();
                today.setHours(5, 30, 0, 0);

                console.log("CFCF Today", today);

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: "302",
                    from_time: Math.floor(today.getTime() / 1000) - 2 * 24 * 60 * 60,
                    to_time: Math.floor(today.getTime() / 1000) + 4 * 24 * 60 * 60,
                });
                console.log("serverrrrrrrr is ", serverdat);

                const key = Object.keys(serverdat)[0];
                const info = serverdat[key];
                const paramValues = info.param_values;
                const dataSeries = [];

                for (const paramKey in paramValues) {
                    for (const timestamp in paramValues[paramKey]) {
                        console.log(
                            "CFCF Inserting data for",
                            new Date(parseInt(timestamp) * 1000),
                            paramValues[paramKey][timestamp].value.mean
                        );
                        dataSeries.push([
                            parseInt(timestamp) * 1000,
                            paramValues[paramKey][timestamp].value.mean,
                        ]);
                    }
                }
                dataSeries.sort((a, b) => a[0] - b[0]);
                const last24data = dataSeries.slice(-25);
                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "column",
                    },
                    title: {
                        text: titleString,
                    },
                    xAxis: {
                        type: "datetime",
                        title: {
                            text: "Date-Time",
                        },
                        labels: {
                            formatter: function () {
                                // return(new Date(this.value)).toLocaleString();
                                const curr_d = new Date(this.value);
                                const formattedDate = curr_d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",

                                    hour12: true,
                                });
                                const [datePart, TimePart] = formattedDate.split(", ");
                                if (lastDate !== datePart) {
                                    lastDate = datePart;
                                    return `${datePart}, ${TimePart}`;
                                }
                                return TimePart;
                            },
                        },
                    },
                    yAxis: { title: { text: "Rainfall (mm)" } },
                    tooltip: {
                        formatter: function () {
                            return `<b> ${this.series.name}</b><br/>
              ${new Date(this.x).toLocaleString()} <br/>
              value: ${this.y.toFixed(2)} mm`;
                        },
                    },
                    series: [{ name: "3 Day Forecast", data: last24data }],
                });
            } else if (app.selectedParam.param_id == "600304") {
                app.is_show_slope_chart = true;
                var jun1timestamp = 1740767400000;
                var jun1date = new Date(jun1timestamp);

                let today = new Date();
                today.setHours(5, 30, 0, 0);

                console.log("CFCF Today", today);

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: "305",
                    // from_time: Math.floor(today.getTime()/1000) - 2 * 24 * 60 * 60,
                    from_time: jun1date.getTime() / 1000,
                    to_time: Math.floor(today.getTime() / 1000) + 4 * 24 * 60 * 60,
                });
                console.log("serverrrrrrrr is ", serverdat);
                const key = Object.keys(serverdat)[0];
                const info = serverdat[key];
                const paramValues = info.param_values;
                const dataSeries = [];

                for (const paramKey in paramValues) {
                    for (const timestamp in paramValues[paramKey]) {
                        console.log(
                            "CFCF Inserting data for",
                            new Date(parseInt(timestamp) * 1000),
                            paramValues[paramKey][timestamp].value.mean
                        );
                        dataSeries.push([
                            parseInt(timestamp) * 1000,
                            paramValues[paramKey][timestamp].value.mean,
                        ]);
                    }
                }
                dataSeries.sort((a, b) => a[0] - b[0]);
                const last24data = dataSeries.slice(-289);
                console.log("data is ", last24data);
                let lastDate = null;
                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "line",
                    },
                    title: {
                        text: titleString,
                    },
                    xAxis: {
                        type: "datetime",
                        title: {
                            text: "Date-Time",
                        },
                        labels: {
                            formatter: function () {
                                // return(new Date(this.value)).toLocaleString();
                                const curr_d = new Date(this.value);
                                const formattedDate = curr_d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                });
                                const [datePart, TimePart] = formattedDate.split(", ");
                                if (lastDate !== datePart) {
                                    lastDate = datePart;
                                    return `${datePart}, ${TimePart}`;
                                }
                                return TimePart;
                            },
                        },
                    },
                    yAxis: { title: { text: "Temperature (°C)" } },
                    tooltip: {
                        formatter: function () {
                            return `<b> ${this.series.name}</b><br/>
              ${new Date(this.x).toLocaleString()} <br/>
              value: ${this.y.toFixed(2)} (°C)`;
                        },
                    },
                    series: [{ name: "3 Day Forecast", data: last24data }],
                });
            } else if (app.selectedParam.param_id == "600305") {
                app.is_show_slope_chart = true;
                var jun1timestamp = 1740767400000;
                var jun1date = new Date(jun1timestamp);

                let today = new Date();
                today.setHours(5, 30, 0, 0);

                // console.log("CFCF Today", today);

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: "305",
                    // from_time: Math.floor(today.getTime()/1000) - 2 * 24 * 60 * 60,
                    from_time: jun1date.getTime() / 1000,
                    to_time: Math.floor(today.getTime() / 1000) + 4 * 24 * 60 * 60,
                });
                console.log("serverrrrrrrr is ", serverdat);
                const key = Object.keys(serverdat)[0];
                const info = serverdat[key];
                const paramValues = info.param_values;
                const dataSeries = [];

                for (const paramKey in paramValues) {
                    for (const timestamp in paramValues[paramKey]) {
                        console.log(
                            "CFCF Inserting data for",
                            new Date(parseInt(timestamp) * 1000),
                            paramValues[paramKey][timestamp].value.mean
                        );
                        dataSeries.push([
                            parseInt(timestamp) * 1000,
                            paramValues[paramKey][timestamp].value.mean,
                        ]);
                    }
                }
                dataSeries.sort((a, b) => a[0] - b[0]);
                const last24data = dataSeries.slice(-289);
                console.log("data is ", last24data);
                let lastDate = null;
                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "line",
                    },
                    title: {
                        text: titleString,
                    },
                    xAxis: {
                        type: "datetime",
                        title: {
                            text: "Date-Time",
                        },
                        labels: {
                            formatter: function () {
                                // return(new Date(this.value)).toLocaleString();
                                const curr_d = new Date(this.value);
                                const formattedDate = curr_d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                });
                                const [datePart, TimePart] = formattedDate.split(", ");
                                if (lastDate !== datePart) {
                                    lastDate = datePart;
                                    return `${datePart}, ${TimePart}`;
                                }
                                return TimePart;
                            },
                        },
                    },
                    yAxis: { title: { text: "Temperature (°C)" } },
                    tooltip: {
                        formatter: function () {
                            return `<b> ${this.series.name}</b><br/>
              ${new Date(this.x).toLocaleString()} <br/>
              value: ${this.y.toFixed(2)} (°C)`;
                        },
                    },
                    series: [{ name: "3 Day Forecast", data: last24data }],
                });
            } else if (app.selectedParam.param_id == "50058") {
                var jun1date = new Date(0);
                var nextDate = new Date(2099, 12, 12);

                var serverdat = await get_geoentity_otf_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: "50058",
                    args: "from_time:19000101;to_time:20990101",
                });
                var curr_series = get_chart_series({
                    name: "SPI",
                    data: serverdat,
                    property_path: "",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: "50058",
                    cumulative: false,
                });

                curr_series[0].type = "column";
                curr_series[0].color = "blue";
                curr_series[0].lineWidth = 5;

                show_chart_for_SPI(curr_series[0].data, titleString);
            } else if (app.selectedParam.param_id == "50054") {
                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);

                while (nextDate.getTime() / 1000 < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.rainfall_source == "IMD" ? "76" : "74",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(new Date().getTime() / 1000) + 1,
                });

                serverdat = await newServerData(
                    serverdat,
                    app.selectedParam.rainfall_source == "IMD" ? "76" : "74"
                );
                var curr_series = get_chart_series({
                    name: "Current cumulative weekly rainfall (mm)",
                    data: serverdat,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.rainfall_source == "IMD" ? "76" : "74",
                    cumulative: false,
                });
                console.log("cumr chart serverdat::::::", curr_series);

                var lastts =
                    curr_series[0]["data"][curr_series[0]["data"].length - 1][0];

                var serverdat_norm = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.rainfall_source == "IMD" ? "77" : "75",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(lastts / 1000) + 1,
                });

                serverdat_norm = await newServerData(
                    serverdat_norm,
                    app.selectedParam.rainfall_source == "IMD" ? "77" : "75"
                );

                var norm_series = get_chart_series({
                    name: "Normal cumulative weekly rainfall (mm)",
                    data: serverdat_norm,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.rainfall_source == "IMD" ? "77" : "75",
                    cumulative: false,
                });

                curr_series[0].type = "column";
                curr_series[0].color = "blue";
                curr_series[0].lineWidth = 5;

                norm_series[0].color = "gray";
                norm_series[0].type = "column";

                show_chart_for_RF(
                    null,
                    null,
                    norm_series[0],
                    curr_series[0],
                    titleString
                );
            } else if (
                app.selectedParam.param_id == "146"
            ) {
                app.is_show_slope_chart = true;
                console.log("date is", app.selectedParam.selectedDate.val);

                const toTimestamp = app.selectedParam.selectedDate.val;
                const fromTimestamp = toTimestamp - (4 * 24 * 60 * 60);
                const hist_fromTimestamp = toTimestamp - (7 * 24 * 60 * 60);

                const data_146 = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedParam.source_id,
                    prefix: feature.get("geoentity_id"),
                    params: "146",
                    from_time: fromTimestamp,
                    to_time: toTimestamp,
                    aux: 1,
                });

                const data_145 = await get_geoentity_param_values({
                    geoentity_source_id: '25',
                    prefix: feature.get("geoentity_id"),
                    params: "145",
                    from_time: hist_fromTimestamp,
                    to_time: toTimestamp,
                    aux: 1,
                });
                let locInfo = await getAddress(lon, lat);
                console.log(locInfo);

                // Get keys and common aux info
                const key_146 = Object.keys(data_146)[0];
                const key_145 = Object.keys(data_145)[0];

                const station_146 = data_146[key_146];
                const station_145 = data_145[key_145];

                const auxdata = station_146?.auxdata || station_145?.auxdata || { District: "Unknown", State: "Unknown" };
                const chartTitle = `${auxdata.District}, ${auxdata.State} (Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)})`;

                // Process data_146 (Rainfall - 146)
                const seriesData_146 = station_146?.param_values?.["146"]
                    ? Object.keys(station_146.param_values["146"])
                        .map(ts => {
                            const timestamp = +ts * 1000;
                            const rainfall = station_146.param_values["146"][ts].value["Rainfall"];
                            return [timestamp, rainfall];
                        })
                        .sort((a, b) => a[0] - b[0])
                    : [];

                // Process data_145 (Rainfall - 145)
                const seriesData_145 = station_145?.param_values?.["145"]
                    ? Object.keys(station_145.param_values["145"])
                        .map(ts => {
                            const timestamp = +ts * 1000;
                            const rainfall = station_145.param_values["145"][ts].value["RAINFALL"];
                            return [timestamp, rainfall];
                        })
                        .sort((a, b) => a[0] - b[0])
                    : [];

                // Prepare series
                const series = [];
                if (seriesData_146.length > 0) {
                    series.push({
                        name: "Rainfall (Forecast)",
                        data: seriesData_146,
                        color: "#007bff",
                        visible: true,
                        showInLegend: true
                    });
                }
                if (seriesData_145.length > 0) {
                    series.push({
                        name: "Rainfall (Historic)",
                        data: seriesData_145,
                        color: "#28a745",
                        visible: false,
                        showInLegend: true
                    });
                }

                // Handle case: both datasets empty
                if (series.length === 0) {
                    document.getElementById("slope-chart-container").innerHTML = "<p style='text-align:center;color:#888;'>No data available for the selected date range.</p>";
                    return;
                }

                // Draw chart
                let lastDate = "";
                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "column",
                    },
                    title: {
                        text: chartTitle,
                    },
                    xAxis: {
                        type: "datetime",
                        title: {
                            text: "Date & Time",
                        },
                        labels: {
                            formatter: function () {
                                const d = new Date(this.value);
                                return d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false
                                });
                            }
                        }
                    },
                    yAxis: {
                        title: {
                            text: "Rainfall (mm)",
                        },
                    },
                    tooltip: {
                        shared: true,
                        formatter: function () {
                            return `${new Date(this.x).toLocaleString()} <br/>
                    Value: ${this.y.toFixed(2)} mm`;
                        },
                    },
                    plotOptions: {
                        column: {
                            pointPadding: 0.1,
                            borderWidth: 0,
                        },
                    },
                    series: series
                });


            } else if (
                app.selectedParam.param_id == "145"
            ) {

                app.is_show_slope_chart = true;
                var data = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedParam.source_id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id,
                    from_time: 0,
                    to_time: 2000000000,
                    aux: 1,
                });
                console.log("data is", data);


                // === Dynamically get station key and values ===
                const stationKey = Object.keys(data)[0];
                const station = data[stationKey];
                const paramId = "145";
                let locInfo = await getAddress(lon, lat);

                const auxdata = station.auxdata;
                const chartTitle = `${auxdata.name}`;

                // === Prepare Data with Timestamp as Date object ===
                const seriesData = Object.keys(station.param_values[paramId]).map(ts => {
                    const timestamp = +ts * 1000;
                    const rainfall = station.param_values[paramId][ts].value["RAINFALL"];
                    return [timestamp, rainfall];
                }).sort((a, b) => a[0] - b[0]);

                let lastDate = "";

                Highcharts.chart("slope-chart-container", {
                    chart: {
                        type: "column",
                        zoomType: "x", // Enables zoom by dragging on x-axis
                    },
                    title: {
                        text: chartTitle,
                    },
                    xAxis: {
                        type: "datetime",
                        scrollbar: {
                            enabled: true // Enables scrollbar at bottom
                        },
                        labels: {
                            formatter: function () {
                                const curr_d = new Date(this.value);
                                const formattedDate = curr_d.toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                });
                                const [datePart, timePart] = formattedDate.split(", ");
                                if (lastDate !== datePart) {
                                    lastDate = datePart;
                                    return `${datePart}, ${timePart}`;
                                }
                                return timePart;
                            }
                        }
                    },
                    yAxis: {
                        title: {
                            text: "Rainfall (mm)"
                        }
                    },
                    tooltip: {
                        useHTML: true,
                        formatter: function () {
                            const dateStr = new Date(this.x).toLocaleString("en-GB", {
                                year: "numeric",
                                month: "short",
                                day: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                            });
                            return `<b>${this.series.name}</b><br/>
                                    ${dateStr}<br/>
                                    Value: ${this.y.toFixed(2)} mm`;
                        }
                    },
                    plotOptions: {
                        column: {
                            pointPadding: 0.1,
                            borderWidth: 0
                        }
                    },
                    series: [
                        {
                            name: "Rainfall (Param 146)",
                            data: seriesData_146,
                            color: "#007bff"
                        },
                        {
                            name: "Rainfall (Param 145)",
                            data: seriesData_145,
                            color: "#28a745"
                        }
                    ]
                });


            }


            else if (
                app.selectedParam.param_id == "147"
            ) {

                console.log("", app.selectedParam.source_id, geoentity_id, app.selectedParam.param_id);
                app.is_show_slope_chart = true;

                var data = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedParam.source_id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id,
                    from_time: 0,
                    to_time: 2000000000,
                    aux: 1,
                });
                console.log("147 data", data);
                // === Dynamic station & values ===
                const stationKey = Object.keys(data)[0];
                const station = data[stationKey];
                const paramId = "147";
                const auxdata = station.auxdata;
                const name = station.name;
                const chartTitle = `${name} (${auxdata.Taluka}, ${auxdata.District}, ${auxdata.Region})`;

                // === Extract data for both lines ===
                const timestamps = Object.keys(station.param_values[paramId]);
                const seriesPWL = [];
                const seriesPGS = [];

                timestamps.forEach(ts => {
                    const date = new Date(+ts * 1000);
                    const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
                    const v = station.param_values[paramId][ts].value;

                    const PWL = v["PWL"];
                    const gross = v["Present storage - Gross"];
                    const DDS = v["DDS"];
                    const DGS = v["DGS"];
                    const ssd = v["Present storage - Dead"]; // assuming ssd (dead storage) is constant — can also be v["Present storage - Dead"]

                    let pgs_live = gross - DDS;
                    if (pgs_live > DDS) pgs_live = DDS;
                    if (gross === DGS) pgs_live = DGS - ssd;

                    seriesPWL.push([formattedDate, PWL]);
                    seriesPGS.push([formattedDate, parseFloat(pgs_live.toFixed(2))]);
                });

                // === Sort chronologically
                seriesPWL.sort((a, b) => new Date(a[0]) - new Date(b[0]));
                seriesPGS.sort((a, b) => new Date(a[0]) - new Date(b[0]));

                // === Render chart ===
                Highcharts.chart('slope-chart-container', {
                    chart: { type: 'line' },
                    title: { text: chartTitle },
                    xAxis: {
                        categories: seriesPWL.map(d => d[0]),
                        title: { text: 'Date' },
                        labels: { rotation: -45 }
                    },
                    yAxis: [
                        {
                            // Left Y-axis for PWL
                            title: {
                                text: 'PWL (m)',
                                style: { color: '#007bff' } // Blue color
                            },
                            labels: {
                                style: { color: '#007bff' }
                            }
                        },
                        {
                            // Right Y-axis for pgs_live
                            title: {
                                text: 'PGS_Live (MCM)',
                                style: { color: '#28a745' } // Green color
                            },
                            labels: {
                                style: { color: '#28a745' }
                            },
                            opposite: true
                        }
                    ],
                    tooltip: {
                        shared: true,
                        valueSuffix: ' m'
                    },
                    series: [
                        {
                            name: 'PWL (m)',
                            data: seriesPWL.map(d => d[1]),
                            color: '#007bff',
                            yAxis: 0
                        },
                        {
                            name: 'PGS_Live (MCM)',
                            data: seriesPGS.map(d => d[1]),
                            color: '#28a745',
                            yAxis: 1
                        }
                    ]
                });


            } else if (
                app.selectedParam.param_id == "76" ||
                app.selectedParam.param_id == "74"
            ) {
                // console.log("Entering in show chart", app.selectedParam.param_id);
                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);

                while (nextDate.getTime() / 1000 < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id,
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(new Date().getTime() / 1000) + 1,
                });

                serverdat = await newServerData(serverdat, app.selectedParam.param_id);

                var curr_series = get_chart_series({
                    name: "Current weekly rainfall(mm)",
                    data: serverdat,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id,
                });

                // Function to keep only the last timestamp per week
                function filterLastTimestampsPerWeek(data) {
                    const weekMap = new Map();

                    for (let i = 0; i < data.length; i++) {
                        const timestamp = data[i][0];
                        const date = new Date(timestamp);
                        const year = date.getFullYear();

                        // Calculate ISO week number
                        const jan1 = new Date(year, 0, 1);
                        const days = Math.floor((date - jan1) / (24 * 60 * 60 * 1000));
                        const week = Math.ceil((days + jan1.getDay() + 1) / 7);
                        const key = `${year}-W${week}`;

                        // Always store the latest timestamp in the week
                        weekMap.set(key, data[i]);
                    }

                    return Array.from(weekMap.values()).sort((a, b) => a[0] - b[0]); // Keep sorted
                }

                curr_series[0].data = filterLastTimestampsPerWeek(curr_series[0].data);

                var lastts = curr_series[0]["data"][curr_series[0]["data"].length - 1][0];

                var serverdat_norm = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id == "74" ? "75" : "77",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(lastts / 1000) + 1,
                });

                serverdat_norm = await newServerData(
                    serverdat_norm,
                    app.selectedParam.param_id == "74" ? "75" : "77"
                );

                var norm_series = get_chart_series({
                    name: "Normal weekly rainfall(mm)",
                    data: serverdat_norm,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id == "74" ? "75" : "77",
                });

                norm_series[0].data = filterLastTimestampsPerWeek(norm_series[0].data);

                console.log("norm_series issss:", norm_series[0]);

                curr_series[0].color = "blue";
                norm_series[0].color = "gray";

                show_chart_for_RF(
                    norm_series[0],
                    curr_series[0],
                    null,
                    null,
                    titleString
                );
            } else if (
                app.selectedParam.param_id == "50063" ||
                app.selectedParam.param_id == "50064"
            ) {
                var jun1timestamp = 1654021800000;

                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);

                nextDate.setFullYear(nextDate.getFullYear() + 1);

                while (nextDate.getTime() / 1000 < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                jun1date = new Date(yyyymmddToTimestamp(app.selectedSeason.startDate));

                var todateprox = new Date();
                todateprox = new Date(yyyymmddToTimestamp(app.selectedSeason.endDate));

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id == "50063" ? "98" : "99",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(todateprox.getTime() / 1000) + 1,
                });

                var curr_series = get_chart_series({
                    name: "Current daily rainfall (mm)",
                    data: serverdat,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id == "50063" ? "98" : "99",
                });

                var lastts =
                    curr_series[0]["data"][curr_series[0]["data"].length - 1][0];
                console.log("LASTTS", new Date(lastts), app.selectedParam.param_id);

                var serverdat_norm = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id == "50063" ? "101" : "103",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(lastts / 1000) + 1,
                });

                var norm_series = get_chart_series({
                    name: "Normal daily rainfall (mm)",
                    data: serverdat_norm,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id == "50063" ? "101" : "103",
                });

                curr_series[0].type = "column";
                curr_series[0].color = "blue";
                curr_series[0].lineWidth = 5;

                norm_series[0].color = "gray";
                norm_series[0].type = "column";

                show_chart_for_RF(
                    norm_series[0],
                    curr_series[0],
                    null,
                    null,
                    titleString
                );
            } else if (
                app.selectedParam.param_id == "50065" ||
                app.selectedParam.param_id == "50066"
            ) {
                var jun1timestamp = 1654021800000;
                var jun1date = new Date(jun1timestamp);
                var nextDate = new Date(jun1date);
                nextDate.setFullYear(nextDate.getFullYear() + 1);
                console.log("Next date is", nextDate);
                while (nextDate.getTime() / 1000 < app.selectedParam.selectedDate.val) {
                    jun1date = nextDate;
                    nextDate = new Date(jun1date);
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }

                jun1date = new Date(yyyymmddToTimestamp(app.selectedSeason.startDate));

                var todateprox = new Date();
                todateprox = new Date(yyyymmddToTimestamp(app.selectedSeason.endDate));

                var serverdat = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id == "50065" ? "98" : "99",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(todateprox.getTime() / 1000) + 1,
                });
                var curr_series = get_chart_series({
                    name: "Current cumulative daily rainfall (mm)",
                    data: serverdat,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id == "50065" ? "98" : "99",
                    cumulative: true,
                });
                console.log("curr_series issss::::::::::::::", curr_series);

                var lastts =
                    curr_series[0]["data"][curr_series[0]["data"].length - 1][0];
                console.log("LASTTS", new Date(lastts), app.selectedParam.param_id);

                var serverdat_norm = await get_geoentity_param_values({
                    geoentity_source_id: app.selectedAggLevel.id,
                    prefix: feature.get("geoentity_id"),
                    params: app.selectedParam.param_id == "50065" ? "101" : "103",
                    from_time: jun1date.getTime() / 1000,
                    to_time: parseInt(lastts / 1000) + 1,
                });

                var norm_series = get_chart_series({
                    name: "Normal cumulative daily rainfall (mm)",
                    data: serverdat_norm,
                    property_path: "value.mean",
                    geoentity_id: feature.get("geoentity_id"),
                    param_id: app.selectedParam.param_id == "50065" ? "101" : "103",
                    cumulative: true,
                });
                console.log("norm_series issss:", norm_series);

                curr_series[0].type = "line";
                curr_series[0].color = "blue";
                curr_series[0].lineWidth = 5;

                norm_series[0].color = "gray";
                norm_series[0].type = "line";

                show_chart_for_RF(
                    null,
                    null,
                    norm_series[0],
                    curr_series[0],
                    titleString
                );
            } else {
                if (app.selectedParam.param_id == "110") {
                    var color_arr = ["blue", "orange", "red", "yellow", "pink"];
                    app.is_show_slope_chart = true;
                    console.log("HIghcharts", Highcharts.charts);

                    //Below if code is for claering high chart data.
                    if (Highcharts.charts.length > 8) {
                        for (var i = 8; i < Highcharts.charts.length; i++) {
                            if (Highcharts.charts[i]) Highcharts.charts[i].destroy();
                        }
                    }

                    console.log("HIghcharts", Highcharts.charts);
                    app.loading_chart = "Loading Chart data...";
                    console.log("Entered in 110", app.selectedParam.param_id);
                    var series = [];

                    for (var i = 0; i < feature_array.length; i++) {
                        var geoentity_id = feature_array[i].get("geoentity_id");
                        var geoentity_name = feature_array[i].get("name");
                        console.log("Geo id,name", geoentity_id, geoentity_name);

                        var dat = await get_geoentity_param_values({
                            geoentity_source_id: app.selectedParam.source_id,
                            prefix: geoentity_id,
                            params: app.selectedParam.param_id,
                            from_time: 0,
                            to_time: 2000000000,
                            aux: 1,
                        });

                        for (var [key, value] of Object.entries(dat)) {
                            let stateName = value.auxdata.State;
                            dat[key].name = `${dat[key].name} (${stateName})`;
                        }
                        geoentity_name = dat[geoentity_id].name;

                        var ser = get_chart_series({
                            data: dat,
                            param_id: app.selectedParam.param_id,
                            geoentity_id: geoentity_id,
                            property_path: "value",
                            name: geoentity_name,
                        });

                        ser[0].data = ser[0].data.map((xtt) => {
                            xtt[0] = xtt[0] + 1000 * 11 * 30 * 60;
                            return xtt;
                        });

                        ser[0].data = ser[0].data.filter((x) => {
                            return x[1] < 900 && x[1];
                        });

                        ser[0].color = color_arr[i];
                        ser[0].lineWidth = "5";

                        series.push(ser[0]);
                    }

                    console.log("App selected", app.selectedParam);
                    app.is_show_slope_chart = true;
                    app.loading_chart = ""; let locInfo = await getAddress(lon, lat);

                    get_highChart({
                        container: "slope-chart-container",
                        type: "line",
                        yText: "Ground Water Level",
                        series: series,
                        geoentity_name: geoentity_name,
                        unit: app.selectedParam.chart.unit,
                        locInfo: locInfo,
                    });
                } else {
                    var geoentity_id = feature.get("geoentity_id");
                    var geoentity_name = feature.get("name");

                    var state_code = geoentity_id.substring(0, 6);
                    state_code = state_code.replace("D", "");
                    var state_name = stateNameByStateCode(state_code);

                    state_name = state_name.includes("Invalid Code") ?
                        "" :
                        state_name.toUpperCase() + "-";
                    var geoentity_parent_name = feature.get("parent_name");

                    //If zone level district then parent is state else foe tehsil parent name is distric name
                    geoentity_parent_name =
                        app.selectedAggLevel.id == "19" ? "" : geoentity_parent_name + "-";

                    console.log("geoentity_parent_name", geoentity_parent_name);
                    var mean = feature.get("mapvalue");
                    var popover = document.createElement("div");
                    var param_value = feature.get("param_value");
                    var mean_formatted = mean;

                    if (app.selectedParam.tableValueFormatter) {
                        mean_formatted = app.selectedParam.tableValueFormatter(mean);
                    }

                    mean_formatted =
                        mean_formatted +
                        (app.selectedParam.param_unit ? app.selectedParam.param_unit : "");

                    popover.className = "ol-popover";

                    if (app.selectedParam.valueConvertor) {
                        mean_formatted = app.selectedParam.valueConvertor(mean_formatted);
                    }

                    if (app.selectedParam.param_id == "61") {
                        if (mean == "Yes") {
                            var url = param_value.auxdata;
                            console.log(`Url for plan`, param_value, url);
                            popover.innerHTML =
                                '<div class="popover-content" ><span style="font-weight:bold;color:blue">' +
                                geoentity_name +
                                " (" +
                                state_name +
                                ")</span><div></div><div>" +
                                app.selectedParam.chart.title +
                                "" +
                                ": " +
                                mean_formatted +
                                "</div><div>Contingency Plan" +
                                ': <a href="' +
                                url +
                                '" target="_blank"' +
                                ">Download</a></div></div>";
                        } else {
                            popover.innerHTML =
                                '<div class="popover-content">' +
                                state_name +
                                geoentity_parent_name +
                                '<span style="font-style:italic">' +
                                geoentity_name +
                                "</span><div></div><div><strong>" +
                                app.selectedParam.chart.title +
                                "</strong>" +
                                ": " +
                                mean_formatted +
                                "</div></div>";
                        }
                    } else if (
                        app.selectedParam.param_id == "94" ||
                        app.selectedParam.param_id == "95"
                    ) {
                        var geoentity_id = feature.get("geoentity_id");
                        var geoentity_name = feature.get("name");

                        var cropdat = await get_geoentity_param_values({
                            geoentity_source_id: "2",
                            prefix: geoentity_id,
                            params: "100",
                            from_time: 0,
                            to_time: 2000000000,
                        });

                        if (cropdat) {
                            var targetdata = null;
                            try {
                                targetdata =
                                    cropdat[geoentity_id]["param_values"]["100"][
                                        app.selectedParam.selectedDate.val
                                    ].value;
                            } catch { }
                            var categories = Object.keys(targetdata);
                            console.log("Crop categories", categories);

                            categories = categories.filter((x) => x != "Total");
                            categories.push("Total");

                            var series_arr = [{
                                name: "Normal Season",
                                data: [],
                            },
                            {
                                name: "Normal Corr. Week",
                                data: [],
                            },
                            {
                                name: "Current Year",
                                data: [],
                            },
                            {
                                name: "Last Year",
                                data: [],
                            },
                            ];

                            for (var j = 0; j < series_arr.length; j++) {
                                var ser = series_arr[j];
                                for (var i = 0; i < categories.length; i++) {
                                    var catg = categories[i];
                                    if (targetdata[catg]) {
                                        ser.data[i] = targetdata[catg][j];
                                    } else {
                                        ser.data[i] = 0;
                                    }
                                }
                            }
                            let locInfo = await getAddress(lon, lat);
                            get_highChart({
                                container: "slope-chart-container",
                                type: "column",
                                yText: "Area (Lakh hectares)",
                                series: series_arr,
                                geoentity_name: geoentity_name,
                                unit: "",
                                locInfo: locInfo,
                            });

                            app.is_show_slope_chart = true;
                        }

                        popover.innerHTML =
                            '<div class="popover-content">' +
                            state_name +
                            "<div><strong>" +
                            app.selectedParam.chart.title +
                            "</strong>" +
                            ": " +
                            mean_formatted +
                            "</div></div>";
                    } else {
                        popover.innerHTML =
                            '<div class="popover-content">' +
                            state_name +
                            geoentity_parent_name +
                            '<span style="font-style:italic">' +
                            geoentity_name +
                            "</span><div></div><div><strong>" +
                            app.selectedParam.chart.title +
                            "</strong>" +
                            ": " +
                            mean_formatted +
                            "</div></div>";
                    }

                    if (app.selectedParam.param_id == "102") {
                        var dat = await get_geoentity_param_values({
                            geoentity_source_id: app.selectedParam.source_id,
                            prefix: geoentity_id,
                            params: app.selectedParam.param_id,
                            from_time: 0,
                            to_time: 2000000000,
                            aux: 1,
                        });

                        for (var [key, value] of Object.entries(dat)) {
                            let stCodes = value.auxdata.st_codes_2025;
                            let stateName = "";
                            stCodes.forEach((cd) => {
                                stateName = stateName + stateNameByStateCode(cd) + ",";
                            });
                            stateName = stateName.replace(/,\s*$/, "");
                            dat[key].name = `${dat[key].name} (${stateName})`;
                        }
                        geoentity_name = dat[geoentity_id].name;

                        var series = [];

                        var ser = get_chart_series({
                            data: dat,
                            param_id: app.selectedParam.param_id,
                            geoentity_id: geoentity_id,
                            property_path: "value.current_year",
                            name: "Current Year",
                        });

                        ser[0].data = ser[0].data.map((xtt) => {
                            xtt[0] = xtt[0] + 1000 * 11 * 30 * 60;
                            return xtt;
                        });

                        //Filtering data and getting from 1st april 2025
                        ser[0].data = ser[0].data.filter((x) => {
                            console.log("X is", x);
                            return x[0] >= 1743445800000;
                        });

                        ser[0].color = "blue";
                        ser[0].lineWidth = "5";

                        series.push(ser[0]);

                        ser = get_chart_series({
                            data: dat,
                            param_id: 102,
                            geoentity_id: geoentity_id,
                            property_path: "value.current_year",
                            name: "Last Year",
                        });

                        ser[0].data = ser[0].data.map((xtt) => {
                            xtt[0] = xtt[0] + 1000 * 11 * 30 * 60;
                            return xtt;
                        });

                        /// from 1st april 2024 1st april 2025
                        ser[0].data = ser[0].data.filter((x) => {
                            console.log("X is", x);
                            return (
                                x[0] < 1743445800000 && x[0] >= getSecondLastMarch31().getTime()
                            );
                        });

                        ser[0].data = ser[0].data.map((xtt) => {
                            xtt[0] = xtt[0] + 365 * 1000 * 60 * 60 * 24;
                            return xtt;
                        });

                        ser[0].color = "orange";
                        ser[0].lineWidth = "2";

                        series.push(ser[0]);

                        ser = get_chart_series({
                            data: dat,
                            param_id: 102,
                            geoentity_id: geoentity_id,
                            property_path: "value.avg_10year",
                            name: "10 Year Average",
                        });

                        /// from 1st april 2024 1st april 2025
                        ser[0].data = ser[0].data.filter((x) => {
                            console.log("X is", x);
                            return (
                                x[0] < 1743445800000 && x[0] >= getSecondLastMarch31().getTime()
                            );
                        });

                        ser[0].data = ser[0].data.map((xtt) => {
                            xtt[0] = xtt[0] + 365 * 1000 * 60 * 60 * 24;
                            return xtt;
                        });

                        ser[0].color = "gray";
                        ser[0].lineWidth = "2";

                        series.push(ser[0]);

                        console.log(ser);
                        app.is_show_slope_chart = true;

                        let locInfo = await getAddress(lon, lat);
                        get_highChart({
                            container: "slope-chart-container",
                            type: "line",
                            yText: "Live Storage BCM",
                            series: series,
                            geoentity_name: geoentity_name,
                            unit: "",
                            locInfo: locInfo,
                        });
                    }
                }

                clearOverlayAndHighlightIfShown();

                overlay = new ol.Overlay({
                    element: popover,
                    positioning: "center-center",
                    offset: [0, -50],
                    stopEvent: true,
                });

                overlay.setPosition(evt.coordinate);
                map.addOverlay(overlay);

                var vectorSource = new ol.source.Vector({
                    features: [feature],
                });

                highlight_layer = new ol.layer.Vector({
                    source: vectorSource,
                    style: new ol.style.Style({
                        stroke: new ol.style.Stroke({
                            color: "red",
                            width: 2,
                        }),
                    }),
                    zIndex: 99999,
                });

                map.addLayer(highlight_layer);
                if (isAppIDConfigEnabled) {
                    clipLayerIfRequired(highlight_layer, clippingLayer);
                }
            }
        }
    });
}

var chart = "";

function get_highChart(obj) {
    Highcharts.chart(obj.container, {
        chart: {
            type: obj.type,
        },
        title: {
            text: obj.geoentity_name +
                '<br><span style="font-size:13px">' +
                obj.locInfo +
                "</span>",
        },
        xAxis: {
            maxPadding: 0.1,

            type: "datetime",
            labels: {
                format: "{value:%d-%b-%Y}",
            },
            title: {
                text: "Date",
            },
        },
        yAxis: {
            title: {
                text: obj.yText,
            },
        },
        tooltip: {
            formatter: function () {
                return (
                    "<b>Date :</b>" +
                    Highcharts.dateFormat("%e-%b-%Y", new Date(this.x)) +
                    "<br><b>Value : </b>" +
                    this.y +
                    obj.unit
                );
            },
        },
        plotOptions: { series: { marker: { enabled: false } } },
        series: obj.series,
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
        if (
            param_value.rainfall_source &&
            param_value.rainfall_source == rainfall_source
        ) {
            param_value.is_not_show = false;
        } else if (
            param_value.rainfall_source &&
            param_value.rainfall_source != rainfall_source
        ) {
            param_value.is_not_show = true;
        }
    }
}
var isAppIDConfigEnabled = false;
var configAppID = null;
// main Vue app
app = new Vue({
    el: "#app",
    data: {
        isAppConfigFlag: false,
        isShowPresentationsDownloadModal: false,
        selectedPresentationdate: "Select Date",
        selectedPresentationSource: "ICAR-CRIDA-CWWG",
        selectedPresentationSourceDates: "",
        presentationFileConfig: "",
        sortKey: "name",
        reverse: true,
        lang: "en",
        params: paramsDict,
        sortedParams: sortedParams,
        states: states,
        mapsandchartsupdatedonce: false,
        dataPending: false,
        searchText: "",
        aggLevels: aggLevels,
        clickedCounter: { y: -1 },
        selectedParam: paramsDict["906"],
        selectedAggLevel: aggLevels[0],
        selectedState: states[5],
        counterData: [],
        seasonList: seasonList,
        selectedSeason: seasonList[8],
        loading_chart: "",
        dataTableShown: false,
        mode_option: mode_option,
        selectedMode: mode_option[2],
        showTable: true, 


        selectedDistrict: 'BIHAR',
        selectedBlock: '',
        blockList: [],

        districtList: [],
        featureObjects: [],
        BIHAR_EXTENT: ol.proj.transformExtent([83.0, 24.0, 89.0, 27.5], 'EPSG:4326', 'EPSG:3857'),


        isDesktop: window.innerWidth >= 1024,
        mobileUI: {
            showControls: false,
            showBarChart: false,
            showPieChart: false,
            showCounters: false,
            showParamDescription: false,
        },
        is_show_slope_chart: false,
        rainfallOptions: rainfallOptions,
        selected_rainfall_options: rainfallOptions[0],
        loading: false,
    },

    // this is the first function that is called after framework loads, program starts here
    async mounted() {
        this.initConfig();
        initMap();
        set_show_param(this.params, this.selected_rainfall_options, this);
        await getAvlDates(this.selectedAggLevel);
        this.updateMapsandCharts(true);
        await this.loadPresenttaionFiles();

        // Load GeoJSON & populate district dropdown
        const response = await fetch("https://vedas.sac.gov.in/vstatic/bihar_flood_alert_system/assets/geojson/bihar_district_simplified.geojson"); // or your path
        const data = await response.json();

        const format = new ol.format.GeoJSON();
        this.featureObjects = format.readFeatures(data, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:4326'
        });

        this.districtList = this.featureObjects.map(f => {
            return { name: f.get('DIST_NAME') };
        });
        console.log("dist names", this.districtList);


        // Optionally sort alphabetically
        this.districtList.sort((a, b) => a.name.localeCompare(b.name));
        this.blockList = Array.from(new Set(this.featureObjects.map(f => f.get('BLK_NAME'))))
            .filter(name => name && name.trim() !== '')
            .map(name => ({ name }));
        this.blockList.sort((a, b) => a.name.localeCompare(b.name));
    },


    methods: {

        initConfig() {
            //Check URL parameter(appID=) and if exist in app_config.js
            const url = window.location.href;

            // Create a URL object
            const urlParams = new URLSearchParams(window.location.search);
            configAppID = urlParams.get("appID");
            if (configAppID in app_config) {
                isAppIDConfigEnabled = true;
                this.isAppConfigFlag = true;
                console.log("Flag:::", isAppIDConfigEnabled);
                states = app_config[configAppID].states_filter;
                this.states = states;
                this.selectedState = states[0];
            }
        },

        onDistrictChange() {
            if (this.selectedDistrict === 'BIHAR') {
                map.getView().fit(this.BIHAR_EXTENT, { duration: 1000, padding: [50, 50, 50, 50] });
                return;
            }

            const feature = this.featureObjects.find(f => f.get('DIST_NAME') === this.selectedDistrict);
            if (feature) {
                const extent = feature.getGeometry().getExtent();
                map.getView().fit(extent, { duration: 1000, padding: [50, 50, 50, 50] });
            }
        },
        onBlockChange() {
            const feature = this.featureObjects.find(f => f.get('BLK_NAME') === this.selectedBlock);
            if (feature) {
                const extent = feature.getGeometry().getExtent();
                map.getView().fit(extent, { duration: 1000, padding: [50, 50, 50, 50] });
            }
        },
        async loadPresenttaionFiles() {
            this.presentationFileConfig = await (
                await fetch("presentations/config1.json")
            ).json();

            this.selectedPresentationSource = Object.keys(
                this.presentationFileConfig
            )[0];

            this.selectedPresentationSourceDates =
                this.presentationFileConfig[
                    this.selectedPresentationSource
                ].datesOfFile;
        },
        updatePresentationDates() {
            this.selectedPresentationSourceDates =
                this.presentationFileConfig[
                    this.selectedPresentationSource
                ].datesOfFile;
        },
        downloadPresentationFile(fileName) {
            let fileUrl = `presentations/${fileName}.pdf`;

            // Create a link element
            const link = document.createElement("a");
            link.href = fileUrl;

            // Set the download attribute to suggest a filename
            link.setAttribute("download", fileName + ".pdf");

            // Append the link to the body
            document.body.appendChild(link);

            // Programmatically click the link to trigger the download
            link.click();

            // Remove the link from the document
            document.body.removeChild(link);

            window.open(encodeURIComponent(fileToShowPath), "_blank");
        },
        // exportTableToPdf function for exporting table to pdf
        exportTableToPdf() {
            var doc = new jsPDF("p", "pt");
            doc.autoTable({ html: "#tabledata" });
            doc.save("table.pdf");
        },
        translate(key) {
            if (translation[key] && translation[key][this.lang]) {
                return translation[key][this.lang];
            } else if (translation[key] && translation[key]["en"]) {
                translation[key]["en"];
            } else {
                "Invalid key:" + key;
            }
        },

        filteredOptions() {
            return this.selectedParam.avl_date_options || [];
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
            })();

            var table = document.getElementById("tabledata");
            var wb = XLSX.utils.table_to_book(table, { sheet: "Sheet JS" });
            var wbout = XLSX.write(wb, {
                bookType: "xlsx",
                bookSST: true,
                type: "binary",
            });

            function s2ab(s) {
                var buf = new ArrayBuffer(s.length);
                var view = new Uint8Array(buf);
                for (var i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xff;
                return buf;
            }
            saveAs(
                new Blob([s2ab(wbout)], { type: "application/octet-stream" }),
                "table.xlsx"
            );
        },
        // show dataTable as tableData in modal
        showDataTable(counter) {
            console.log("couter is", counter);


            if (counter.y < 0) {
                for (
                    var counterIndex = 0; counterIndex < this.counterData.length; counterIndex++
                ) {
                    if (this.counterData[counterIndex].y > counter.y) {
                        counter = this.counterData[counterIndex];
                    }
                }
            }
            this.reverse = true;
            this.dataTableShown = true;
            this.clickedCounter = counter;
            this.clickedCounter.filteredData = JSON.parse(
                JSON.stringify(counter.tableData)
            );
            // counter.filteredData.forEach(item => {
            //     item.district = item.state; // copy value to new key
            //     delete item.state;          // remove old key
            // });

            console.log("Filtered data", this.clickedCounter.filteredData);
            this.searchText = "";
            this.sortBy("district");
            console.log("Selected Param", this.selectedParam);
        },
        //searchTable function for searching table
        searchTable() {
            if (this.searchText == "") {
                this.clickedCounter.filteredData = this.clickedCounter.tableData;
                this.$forceUpdate();
                return;
            }

            this.clickedCounter.filteredData = this.clickedCounter.tableData.filter(
                function (row) {
                    return Object.keys(row).some(function (key) {
                        return (
                            String(row[key])
                                .toLowerCase()
                                .indexOf(app.searchText.toLowerCase()) > -1
                        );
                    });
                }
            );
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

                var akey = a[key];
                var bkey = b[key];

                if (key == "Reservoir") {
                    akey = a["name"];
                    bkey = b["name"];
                } else {
                    akey = a[key];
                    bkey = b[key];
                }

                if (key == "name") {
                    return akey.localeCompare(bkey);
                } else if (key == "Reservoir") {
                    return bkey.localeCompare(akey);
                } else if (key == "parent_name") {
                    return (a["state"] + a["parent_name"]).localeCompare(
                        b["state"] + b["parent_name"]
                    );
                } else if (key == "state") {
                    return (a["state"] + a["parent_name"] + a["name"]).localeCompare(
                        b["state"] + b["parent_name"] + b["name"]
                    );
                } else {
                    return parseFloat(akey) - parseFloat(bkey);
                }
            });
            this.$forceUpdate();
        },
        // this function is called when user selects a parameter from dropdown this updates charts and maps
        async updateMapsandCharts(resetZoom) {
            console.log("9-Jul:-Calling updatecharts", this.loading);

            this.loading = true;
            console.log("9-Jul:-Calling updatecharts", this.loading);
            this.mapsandchartsupdatedonce = true;
            this.is_show_slope_chart = false;
            if (this.selectedParam.not_zonal) {
                this.selectedState = states[0];
            }

            clearOverlayAndHighlightIfShown();
            this.clickedCounter = { y: -1 };
            this.dataPending = true;

            await this.updateMapsandChartsHelper(resetZoom);
            this.loading = false;
        },

        nextParamDate() {
            let si = 0;
            for (; si < this.selectedParam.avl_date_options.length; si++) {
                var cur_date = this.selectedParam.avl_date_options[si];
                if (this.selectedParam.isSeasonal) {
                    if (
                        cur_date.val == this.selectedParam.selectedDate.val &&
                        cur_date.dtstr < this.selectedSeason.endDate
                    ) {
                        break;
                    }
                } else {
                    if (cur_date.val == this.selectedParam.selectedDate.val) {
                        break;
                    }
                }
            }

            if (si < this.selectedParam.avl_date_options.length - 1) {
                si++;
                this.selectedParam.selectedDate =
                    this.selectedParam.avl_date_options[si];
                this.updateMapsandCharts();
            }
        },
        prevParamDate() {
            let si = 0;
            for (; si < this.selectedParam.avl_date_options.length; si++) {
                var cur_date = this.selectedParam.avl_date_options[si];

                if (this.selectedParam.isSeasonal) {
                    if (
                        cur_date.val == this.selectedParam.selectedDate.val &&
                        cur_date.dtstr > this.selectedSeason.startDate
                    ) {
                        break;
                    }
                } else {
                    if (cur_date.val == this.selectedParam.selectedDate.val) {
                        break;
                    }
                }
            }

            if (si > 0) {
                si--;
                if (
                    this.selectedParam.param_id == 600305 ||
                    this.selectedParam.param_id == 600304 ||
                    this.selectedParam.param_id == 600301 ||
                    this.selectedParam.param_id == 600302
                ) {
                    if (this.selectedParam.avl_date_options.length - si > 2) {
                        si = this.selectedParam.avl_date_options.length - 3;
                    }
                }
                this.selectedParam.selectedDate =
                    this.selectedParam.avl_date_options[si];
                this.updateMapsandCharts();
            }
        },

        changeSelectedParameter() {
            if (this.selectedParam.param_id == "61") {
                this.selectedAggLevel = aggLevels[0]; //Assigning district as contigency data is availbale for district only.
            }
            if (this.selectedParam.rainfall_source) {
                this.update_rainfall_source();
            } else {
                this.updateMapsandCharts();
            }
        },

        async updateMapsandChartsHelper(resetZoom) {
            await showParameterChart(
                this.selectedState,
                this.selectedParam,
                this.selectedAggLevel
            );
            await showParamOnMap(
                this.selectedState,
                this.selectedParam,
                this.selectedAggLevel,
                resetZoom,
                this.selectedMode
            );

        },
        update_season() {
            if (
                this.selectedParam.onlyMonsoon &&
                this.selectedSeason.seasonName != "monsoon"
            ) {
                this.selectedParam = paramsDict["50065"];
            }

            var filteredDates = this.selectedParam.avl_date_options.filter(function (
                dtf
            ) {
                return (
                    parseInt(app.selectedSeason.startDate) <= parseInt(dtf.dtstr) &&
                    parseInt(app.selectedSeason.endDate) >= parseInt(dtf.dtstr)
                );
            });

            if (filteredDates.length > 0) {
                this.selectedParam.selectedDate =
                    filteredDates[filteredDates.length - 1];

                this.updateMapsandCharts();
            } else {
                app.selectedSeason = app.seasonList[2];
            }
        },
        update_rainfall_source() {
            let selectedParam = this.selectedParam;

            for (let [key, param_value] of Object.entries(this.params)) {
                if (param_value.name == selectedParam.name) {
                    param_value.is_not_show =
                        param_value.rainfall_source != this.selected_rainfall_options;

                    if (!param_value.is_not_show) {
                        this.selectedParam = this.params[key];
                    }
                }
            }
        },
    },
})  